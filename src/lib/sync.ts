import { useLogto } from "@logto/react";
import { useEffect, useState } from "react";
import { replicateRxCollection, type RxReplicationState } from "rxdb/plugins/replication";
import { filter, map, Subject } from "rxjs";
import { db } from "@/lib/db";

const COLLECTIONS = ["senders", "books", "recipients", "printers"] as const;
const RECONNECT_DELAY = 5_000;

type Collection = (typeof COLLECTIONS)[number];
type Checkpoint = { seq: number };

/** local: signed out, data stays on this device. needsConsent: signed in, waiting for the user to allow syncing. */
export type SyncStatus = "local" | "checking" | "needsConsent" | "syncing";

type GetToken = (resource: string) => Promise<string | undefined>;

async function syncFetch(getAccessToken: GetToken, path: string, init?: RequestInit) {
  const token = await getAccessToken(import.meta.env.VITE_LOGTO_API_RESOURCE);
  const res = await fetch(`/api/sync/${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
  if (!res.ok) throw new Error(`Sync request failed: ${res.status}`);
  return res;
}

/** Syncs the local database once the signed-in user has allowed it. */
export function useSync() {
  const { isAuthenticated, getAccessToken, getIdTokenClaims, signOut } = useLogto();
  const [consent, setConsent] = useState<Exclude<SyncStatus, "local">>("checking");
  const status: SyncStatus = isAuthenticated ? consent : "local";

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    void syncFetch(getAccessToken, "consent")
      .then((res) => res.json() as Promise<{ accepted: boolean }>)
      .then(({ accepted }) => !cancelled && setConsent(accepted ? "syncing" : "needsConsent"))
      .catch((error) => console.error("Could not check sync consent", error));
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, getAccessToken]);

  useEffect(() => {
    if (status !== "syncing") return;
    return startReplication(getAccessToken, getIdTokenClaims);
  }, [status, getAccessToken, getIdTokenClaims]);

  return {
    status,
    allow: async () => {
      await syncFetch(getAccessToken, "consent", { method: "POST" });
      setConsent("syncing");
    },
    signOutKeepingLocalData: () => signOut(window.location.origin),
  };
}

function startReplication(
  getAccessToken: GetToken,
  getIdTokenClaims: () => Promise<{ sub: string } | undefined>,
) {
  const abort = new AbortController();
  // "all" means the stream (re)connected and may have missed changes to any collection.
  const changed$ = new Subject<Collection | "all">();
  let replications: RxReplicationState<unknown, Checkpoint>[] = [];

  const api = async (path: string, init?: RequestInit) =>
    (await syncFetch(getAccessToken, path, { ...init, signal: abort.signal })).json();

  // fetch instead of EventSource, because EventSource cannot send the Authorization header.
  const listen = async () => {
    while (!abort.signal.aborted) {
      try {
        const res = await syncFetch(getAccessToken, "events", { signal: abort.signal });
        changed$.next("all");
        const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
        let buffer = "";
        for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
          buffer += chunk.value;
          const messages = buffer.split("\n\n");
          buffer = messages.pop()!;
          for (const message of messages) {
            const data = message.match(/^data: (.*)$/m)?.[1];
            if (COLLECTIONS.some((c) => c === data)) changed$.next(data as Collection);
          }
        }
      } catch (error) {
        if (!abort.signal.aborted) console.error("Sync event stream failed", error);
      }
      await new Promise((resolve) => setTimeout(resolve, RECONNECT_DELAY));
    }
  };

  void (async () => {
    const [database, claims] = await Promise.all([db(), getIdTokenClaims()]);
    if (abort.signal.aborted || !claims) return;
    replications = COLLECTIONS.map((name) =>
      replicateRxCollection<unknown, Checkpoint>({
        collection: database.collections[name] as never,
        // Per user, so a different account on this device starts from a fresh checkpoint.
        replicationIdentifier: `atena-${name}-${claims.sub}`,
        live: true,
        pull: {
          handler: (checkpoint, batchSize) =>
            api(`${name}/pull?seq=${checkpoint?.seq ?? 0}&limit=${batchSize}`),
          stream$: changed$.pipe(
            filter((c) => c === name || c === "all"),
            map(() => "RESYNC" as const),
          ),
        },
        push: {
          handler: (rows) => api(`${name}/push`, { method: "POST", body: JSON.stringify(rows) }),
        },
      }),
    );
    for (const r of replications)
      r.error$.subscribe((error) => console.error(`Sync error (${r.collection.name})`, error));
    void listen();
  })();

  return () => {
    abort.abort();
    replications.forEach((r) => void r.cancel());
  };
}
