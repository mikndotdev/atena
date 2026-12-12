import type { SyncedCollection } from "./docs";

type Listener = (collection: SyncedCollection) => void;

const listeners = new Map<string, Set<Listener>>();

export function onUserChange(userId: string, listener: Listener) {
  const set = listeners.get(userId) ?? new Set();
  listeners.set(userId, set.add(listener));
  return () => {
    set.delete(listener);
    if (set.size === 0) listeners.delete(userId);
  };
}

export function notifyUserChange(userId: string, collection: SyncedCollection) {
  listeners.get(userId)?.forEach((listener) => listener(collection));
}
