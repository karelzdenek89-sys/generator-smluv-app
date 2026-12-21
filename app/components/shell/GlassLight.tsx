'use client';

import { useEffect } from 'react';

/**
 * „Světlo na skle“ (DESIGN.md › Pohyb): jeden delegovaný posluchač pro celý
 * web nastaví na skleněné ploše pod ukazatelem proměnné --mx/--my, ze kterých
 * CSS vykreslí jemný odlesk. Jen pro přesné ukazatele a bez omezeného pohybu;
 * zápis do stylu se děje nejvýš jednou za snímek.
 */
export default function GlassLight() {
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || reduced.matches) return;

    let frame = 0;
    let lastEvent: PointerEvent | null = null;

    function paint() {
      frame = 0;
      const event = lastEvent;
      if (!event || !(event.target instanceof Element)) return;
      const surface = event.target.closest<HTMLElement>('.lg-interactive, .lg-light');
      if (!surface) return;
      const rect = surface.getBoundingClientRect();
      surface.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      surface.style.setProperty('--my', `${event.clientY - rect.top}px`);
    }

    function onMove(event: PointerEvent) {
      lastEvent = event;
      if (!frame) frame = requestAnimationFrame(paint);
    }

    document.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      document.removeEventListener('pointermove', onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
