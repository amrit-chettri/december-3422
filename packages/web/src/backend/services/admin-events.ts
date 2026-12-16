export type AdminChange = "orders" | "tables";

type Listener = (change: AdminChange) => void;

const listeners = new Map<number, Set<Listener>>();

export function subscribeAdminChanges(restaurantId: number, listener: Listener) {
  const subscribers = listeners.get(restaurantId) ?? new Set<Listener>();
  subscribers.add(listener);
  listeners.set(restaurantId, subscribers);

  return () => {
    subscribers.delete(listener);
    if (subscribers.size === 0) listeners.delete(restaurantId);
  };
}

export function publishAdminChanges(restaurantId: number, ...changes: AdminChange[]) {
  for (const listener of listeners.get(restaurantId) ?? []) {
    for (const change of changes) listener(change);
  }
}
