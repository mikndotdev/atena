import { defineHandler } from "nitro";
import { requireUserId } from "../../../../lib/auth";
import { requireCollection } from "../../../../lib/collection";
import { pullDocs } from "../../../../lib/docs";

export default defineHandler(async (event) => {
  const userId = await requireUserId(event);
  const collection = requireCollection(event);
  const after = Number(event.url.searchParams.get("seq")) || 0;
  const limit = Math.min(Number(event.url.searchParams.get("limit")) || 100, 1000);
  return pullDocs(userId, collection, after, limit);
});
