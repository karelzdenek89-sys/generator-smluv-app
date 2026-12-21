'use client';

import type { ReactNode } from 'react';

/**
 * Native disclosure navigation, closed after selecting a destination.
 * Elements marked `data-menu-close` (backdrop, close button) close it too.
 * `shellDrawer` marks the mobile sheet so globals.css can lock page scroll.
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
  return (
    <details
      className={className}
      data-shell-drawer={shellDrawer ? '' : undefined}
      onClick={(event) => {
        if (event.target instanceof Element && event.target.closest('a[href], [data-menu-close]')) {
          event.currentTarget.open = false;
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && event.currentTarget.open) {
          event.currentTarget.open = false;
          event.currentTarget.querySelector('summary')?.focus();
        }
      }}
    >
      {children}
    </details>
  );
}
