import { useSyncExternalStore } from "react";

// React Router v7 wraps navigations in `startTransition` by default. That is
// good for perceived smoothness — React keeps the current page on screen
// rather than blanking it — but it also means a suspending lazy route never
// renders its <Suspense> fallback. So the route chunk fetch is tracked
// directly here, giving a signal the app can render a loader from regardless
// of how React schedules the update.
//
// React.lazy only ever invokes its factory once per component, so a route
// whose chunk is already in memory never registers as pending and navigates
// with no loader at all.

let pending = 0;
const listeners = new Set();

const emit = () => {
  for (const listener of listeners) listener();
};

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getSnapshot = () => pending > 0;

// Server snapshot: nothing is ever mid-fetch during a static render.
const getServerSnapshot = () => false;

export function trackRouteImport(load) {
  pending += 1;
  emit();
  return load().finally(() => {
    pending -= 1;
    emit();
  });
}

export function useRouteLoading() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
