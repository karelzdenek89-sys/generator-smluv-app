'use client';

import { useCallback, useRef, useState, useSyncExternalStore } from 'react';
import { RotateCcw } from 'lucide-react';
import styles from './homepage.module.css';

const SEEN_KEY = 'sh-folio-seen';
const BASE = '/hero/folio';

type Intent = 'pending' | 'play' | 'still';

// Rozhodnutí platí pro celé načtení stránky; návrat na homepage animaci neopakuje.
let cachedIntent: Exclude<Intent, 'pending'> | null = null;

function readIntent(): Exclude<Intent, 'pending'> {
  if (cachedIntent) return cachedIntent;
  let seen = false;
  try {
    seen = window.sessionStorage.getItem(SEEN_KEY) === '1';
  } catch {
    // Úložiště může být zakázané; animace se pak přehraje při každém načtení.
  }
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  cachedIntent = seen || saveData || reduced ? 'still' : 'play';
  return cachedIntent;
}

const subscribeNoop = () => () => {};

function videoSource(): string {
  const size = window.matchMedia('(max-width: 767px)').matches ? 'mobile' : 'desktop';
  const webm = document.createElement('video').canPlayType('video/webm; codecs="av01.0.08M.08"');
  return `${BASE}-${size}.${webm === 'probably' ? 'webm' : 'mp4'}`;
}

/**
 * Úvodní scéna: kožené desky se otevřou a smlouva se podepíše. Přehraje se
 * jednou za návštěvu, nikdy neblokuje obsah a jde přeskočit. Bez pohybu,
 * při šetření dat nebo při selhání videa zůstane závěrečný snímek.
 */
export default function HeroFolio() {
  const intent = useSyncExternalStore<Intent>(subscribeNoop, readIntent, () => 'pending');
  const [override, setOverride] = useState<'play' | 'still' | null>(null);
  const [visible, setVisible] = useState(false);
  const [finished, setFinished] = useState(false);
  const video = useRef<HTMLVideoElement | null>(null);
  const mode = override ?? intent;

  const showStill = useCallback(() => {
    cachedIntent = 'still';
    setOverride('still');
    setVisible(false);
    setFinished(true);
  }, []);

  const attach = useCallback((node: HTMLVideoElement | null) => {
    video.current = node;
    if (!node) return;
    node.muted = true;
    node.src = videoSource();
    // Pomalé připojení: raději hotový snímek než dlouhé čekání na zavřené desky.
    const giveUp = window.setTimeout(() => { if (node.currentTime === 0) showStill(); }, 6000);
    node.play().catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === 'AbortError')) showStill();
    });
    return () => {
      window.clearTimeout(giveUp);
      video.current = null;
    };
  }, [showStill]);

  function onPlaying() {
    cachedIntent = 'still';
    setOverride('play');
    setVisible(true);
    setFinished(false);
    try {
      window.sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      // Viz výše: bez úložiště se jen nezapamatuje zhlédnutí.
    }
  }

  function replay() {
    setFinished(false);
    if (video.current) {
      video.current.currentTime = 0;
      void video.current.play().catch(showStill);
    } else {
      setOverride('play');
    }
  }

  const still = mode === 'still';

  return (
    <div className={styles.stage}>
      <div className={styles.stageFrame}>
        <picture>
          <source media="(prefers-reduced-motion: reduce) and (max-width: 767px)" srcSet={`${BASE}-open-mobile.avif`} type="image/avif" />
          <source media="(prefers-reduced-motion: reduce)" srcSet={`${BASE}-open-desktop.avif`} type="image/avif" />
          <source media="(max-width: 767px)" srcSet={`${BASE}-closed-mobile.avif`} type="image/avif" />
          <source srcSet={`${BASE}-closed-desktop.avif`} type="image/avif" />
          <img src={`${BASE}-open-desktop.webp`} alt="Kožené desky s podepsanou smlouvou o dílo a plnicím perem" width={1600} height={900} fetchPriority="high" decoding="async" />
        </picture>
        {mode === 'play' ? (
          <video
            ref={attach}
            className={styles.stageVideo}
            data-visible={visible ? 'true' : undefined}
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            tabIndex={-1}
            onPlaying={onPlaying}
            onEnded={() => setFinished(true)}
            onError={showStill}
          />
        ) : null}
        {still ? (
          <picture className={styles.stageFinal}>
            <source media="(max-width: 767px)" srcSet={`${BASE}-open-mobile.avif`} type="image/avif" />
            <source srcSet={`${BASE}-open-desktop.avif`} type="image/avif" />
            <img src={`${BASE}-open-desktop.webp`} alt="" width={1600} height={900} />
          </picture>
        ) : null}
      </div>
      {/* Po stisku „Přehrát znovu“ tlačítko zůstává, aby se neztratil fokus klávesnice. */}
      {still || visible || override === 'play' ? (
        <button type="button" className={styles.stageControl} onClick={still || finished ? replay : showStill} aria-label={still || finished ? 'Přehrát animaci znovu' : undefined} title={still || finished ? 'Přehrát animaci znovu' : undefined}>
          {still || finished ? <RotateCcw size={17} aria-hidden="true" /> : 'Přeskočit animaci'}
        </button>
      ) : null}
    </div>
  );
}
