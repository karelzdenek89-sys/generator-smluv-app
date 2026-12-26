'use client';

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';

/**
 * Native disclosure navigation, closed after selecting a destination.
 * Elements marked `data-menu-close` (backdrop, close button) close it too.
 * `shellDrawer` marks the mobile sheet: globals.css locks page scroll and Tab stays inside.
 */
export default function NavigationMenu({
  children,
  className,
  shellDrawer = false,
}: {
  children: ReactNode;
  className?: string;
  shellDrawer?: boolean;
}) {
  const ref = useRef<HTMLDetailsElement>(null);

  // Hlavička přežívá přechod mezi stránkami, takže menu musí zavřít i krok zpět v prohlížeči.
  useEffect(() => {
    const close = () => {
      if (ref.current?.open) ref.current.open = false;
    };
    const onEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape' || !ref.current?.open) return;
      close();
      ref.current.querySelector('summary')?.focus();
    };
    window.addEventListener('popstate', close);
    document.addEventListener('keydown', onEscape);
    return () => {
      window.removeEventListener('popstate', close);
      document.removeEventListener('keydown', onEscape);
    };
  }, []);

  const keepFocusInside = (event: KeyboardEvent<HTMLDetailsElement>) => {
    if (!shellDrawer || event.key !== 'Tab' || !event.currentTarget.open) return;
    const stops = [...event.currentTarget.querySelectorAll<HTMLElement>('a[href], button')].filter((stop) => stop.offsetParent !== null || stop.getClientRects().length > 0);
    if (stops.length === 0) return;
    // Safari při Tab přeskakuje odkazy, proto se po zastávkách chodí výslovně.
    const current = stops.indexOf(document.activeElement as HTMLElement);
    const next = event.shiftKey ? (current <= 0 ? stops.length : current) - 1 : (current + 1) % stops.length;
    event.preventDefault();
    stops[next].focus();
  };

  return (
    <details
      ref={ref}
      className={className}
      data-shell-drawer={shellDrawer ? '' : undefined}
      onClick={(event) => {
        if (!(event.target instanceof Element)) return;
        const closeControl = event.target.closest('[data-menu-close]');
        if (!closeControl && !event.target.closest('a[href]')) return;
        event.currentTarget.open = false;
        if (closeControl) event.currentTarget.querySelector('summary')?.focus();
      }}
      onKeyDown={keepFocusInside}
    >
      {children}
    </details>
  );
}
