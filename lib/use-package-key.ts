'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** Balíček z adresy (`?package=`). Server ho nezná, proto je při prvním vykreslení prázdný. */
export function usePackageKeyFromUrl(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get('package'),
    () => null,
  );
}
