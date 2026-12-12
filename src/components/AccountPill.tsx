import { useLogto } from "@logto/react";
import { LogOut, UserRound } from "lucide-react";
import useSWR from "swr";
import { db } from "@/lib/db";

export function AccountPill() {
  const { isAuthenticated, getIdTokenClaims, signOut } = useLogto();
  const { data: claims } = useSWR(isAuthenticated ? "logto:id-token-claims" : null, () =>
    getIdTokenClaims(),
  );

  // The local database belongs to the signed-in account, so it must not be left for the next one.
  const signOutAndClear = async () => {
    await (await db()).remove();
    await signOut(window.location.origin);
  };

  return (
    <div className="flex h-9 w-full items-center gap-2 lg:w-fit rounded-full bg-secondary p-1 text-secondary-foreground shadow-xs">
      <button
        type="button"
        aria-label="Sign out"
        title="Sign out"
        onClick={() => void signOutAndClear()}
        className="grid size-7 place-items-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white"
      >
        <LogOut className="size-4" />
      </button>
      <div className="min-w-0 flex-1 text-left">
        <p className="truncate text-xs font-semibold leading-4">
          {claims?.name ?? claims?.username ?? "Account"}
        </p>
        {claims && <p className="truncate text-[10px] leading-3 opacity-80">UID {claims.sub}</p>}
      </div>
      <a
        href="https://account.mikandev.com/"
        target="_blank"
        rel="noreferrer"
        aria-label="Open account center"
        title="Account center"
        className="grid size-7 place-items-center overflow-hidden rounded-full bg-white/15 ring-2 ring-white/30 transition-shadow hover:ring-white focus-visible:outline-2 focus-visible:outline-white"
      >
        {claims?.picture ? (
          <img src={claims.picture} alt="" className="size-full object-cover" />
        ) : (
          <UserRound className="size-4" />
        )}
      </a>
    </div>
  );
}
