'use client';

import { useEffect } from 'react';

function reveal(hash: string) {
  let id = '';
  try {
    id = decodeURIComponent(hash.replace(/^#/, ''));
  } catch {
    return; // Poškozená kotva (např. „#100%“) nesmí shodit stránku.
  }
  const target = id ? document.getElementById(id) : null;
  if (!target) return;
  let opened = false;
  for (let node = target.closest('details'); node; node = node.parentElement?.closest('details') ?? null) {
    if (!node.open) {
      node.open = true;
      opened = true;
    }
  }
  if (opened) target.scrollIntoView({ block: 'start' });
}

/** Odkaz na kotvu uvnitř sbaleného řádku řádek nejdřív otevře. */
export default function HashDisclosure() {
  useEffect(() => {
    const onHash = () => reveal(window.location.hash);
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href*="#"]') : null;
      if (link && link.pathname === window.location.pathname) window.setTimeout(() => reveal(link.hash), 0);
    };
    onHash();
    window.addEventListener('hashchange', onHash);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('hashchange', onHash);
      document.removeEventListener('click', onClick);
    };
  }, []);
  return null;
}
