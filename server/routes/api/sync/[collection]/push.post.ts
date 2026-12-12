import { defineHandler, HTTPError } from "nitro";
import { requireUserId } from "../../../../lib/auth";
import { requireCollection } from "../../../../lib/collection";
import { hasConsent, pushDocs, type PushRow } from "../../../../lib/docs";
import { notifyUserChange } from "../../../../lib/events";

function isPushRows(body: unknown): body is PushRow[] {
  return (
    Array.isArray(body) &&
    body.every(
      (row) =>
        typeof row?.newDocumentState?.id === "string" &&
        typeof row.newDocumentState._deleted === "boolean",
    )
  );
}

export default defineHandler(async (event) => {
  const userId = await requireUserId(event);
  const collection = requireCollection(event);
  if (!hasConsent(userId)) throw new HTTPError("Sync has not been allowed", { status: 403 });
  const body: unknown = await event.req.json().catch(() => undefined);
  if (!isPushRows(body)) throw new HTTPError("Invalid push rows", { status: 400 });
  const conflicts = pushDocs(userId, collection, body);
  if (conflicts.length < body.length) notifyUserChange(userId, collection);
  return conflicts;
});
