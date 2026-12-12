import { HTTPError, type H3Event } from "nitro";
import { getRouterParam } from "nitro/h3";
import { SYNCED_COLLECTIONS, type SyncedCollection } from "./docs";

export function requireCollection(event: H3Event): SyncedCollection {
  const name = getRouterParam(event, "collection");
  const collection = SYNCED_COLLECTIONS.find((c) => c === name);
  if (!collection) throw new HTTPError("Unknown collection", { status: 404 });
  return collection;
}
