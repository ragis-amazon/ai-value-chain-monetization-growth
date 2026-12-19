'use client';

import { useSyncExternalStore } from 'react';
import { useNebiusStore } from '@/lib/nebius/store';

function subscribe(onStoreChange: () => void) {
  return useNebiusStore.persist.onFinishHydration(onStoreChange);
}

function getClientSnapshot() {
  return useNebiusStore.persist.hasHydrated();
}

function getServerSnapshot() {
  return false;
}

/** True after zustand persist rehydrates, so SSR markup matches the first client paint. */
export function useNebiusHydrated(): boolean {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
