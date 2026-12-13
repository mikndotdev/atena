import { mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { deepEqual } from "rxdb/plugins/utils";

export const SYNCED_COLLECTIONS = ["senders", "books", "recipients", "printers"] as const;
export type SyncedCollection = (typeof SYNCED_COLLECTIONS)[number];

export type SyncDoc = { id: string; _deleted: boolean } & Record<string, unknown>;
export type PushRow = { assumedMasterState?: SyncDoc; newDocumentState: SyncDoc };
export type Checkpoint = { seq: number };

let database: DatabaseSync | undefined;

function sqlite() {
  if (database) return database;
  mkdirSync("./data", { recursive: true });
  database = new DatabaseSync("./data/atena.sqlite");
  database.exec(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS docs (
            user_id TEXT NOT NULL,
            collection TEXT NOT NULL,
            id TEXT NOT NULL,
            seq INTEGER NOT NULL,
            data TEXT NOT NULL,
            PRIMARY KEY (user_id, collection, id)
        );
        CREATE INDEX IF NOT EXISTS docs_by_seq ON docs (user_id, collection, seq);
        CREATE TABLE IF NOT EXISTS consents (
            user_id TEXT PRIMARY KEY,
            accepted_at INTEGER NOT NULL
        );
    `);
  return database;
}

/** True once the user agreed to sync, or already has cloud data from before consent was recorded. */
export function hasConsent(userId: string) {
  return Boolean(
    sqlite()
      .prepare(
        "SELECT 1 FROM consents WHERE user_id = ? UNION ALL SELECT 1 FROM docs WHERE user_id = ? LIMIT 1",
      )
      .get(userId, userId),
  );
}

export function recordConsent(userId: string) {
  sqlite()
    .prepare("INSERT OR IGNORE INTO consents (user_id, accepted_at) VALUES (?, ?)")
    .run(userId, Date.now());
}

export function pullDocs(
  userId: string,
  collection: SyncedCollection,
  after: number,
  limit: number,
) {
  const rows = sqlite()
    .prepare(
      "SELECT data, seq FROM docs WHERE user_id = ? AND collection = ? AND seq > ? ORDER BY seq LIMIT ?",
    )
    .all(userId, collection, after, limit) as { data: string; seq: number }[];
  const last = rows.at(-1);
  return {
    documents: rows.map((row) => JSON.parse(row.data) as SyncDoc),
    checkpoint: last ? { seq: last.seq } : after > 0 ? { seq: after } : null,
  };
}

/** Writes non-conflicting rows and returns the server's copy of every conflicting one. */
export function pushDocs(userId: string, collection: SyncedCollection, rows: PushRow[]) {
  const db = sqlite();
  const select = db.prepare(
    "SELECT data FROM docs WHERE user_id = ? AND collection = ? AND id = ?",
  );
  const upsert = db.prepare(`
        INSERT INTO docs (user_id, collection, id, seq, data)
        VALUES (?, ?, ?, (SELECT COALESCE(MAX(seq), 0) + 1 FROM docs), ?)
        ON CONFLICT (user_id, collection, id) DO UPDATE SET seq = excluded.seq, data = excluded.data
    `);
  const conflicts: SyncDoc[] = [];
  db.exec("BEGIN IMMEDIATE");
  try {
    for (const { assumedMasterState, newDocumentState } of rows) {
      const stored = select.get(userId, collection, newDocumentState.id) as
        | { data: string }
        | undefined;
      const master = stored && (JSON.parse(stored.data) as SyncDoc);
      if (master && !deepEqual(master, assumedMasterState)) {
        conflicts.push(master);
        continue;
      }
      upsert.run(userId, collection, newDocumentState.id, JSON.stringify(newDocumentState));
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  return conflicts;
}
