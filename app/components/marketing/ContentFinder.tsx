'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import { Search, X } from 'lucide-react';
import TrackedLink from '@/app/components/analytics/TrackedLink';
import styles from './homepage.module.css';

export type FinderItem = { title: string; href: string; kind: 'Návod' | 'Nástroj zdarma' | 'Dokument'; keywords: string };
const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
// Do hydratace je pole jen ke \u010dten\u00ed: psan\u00ed p\u0159ed p\u0159ipojen\u00edm Reactu by se ztratilo.
const subscribeNoop = () => () => {};
const useHydrated = () => useSyncExternalStore(subscribeNoop, () => true, () => false);

function formatResultCount(n: number): string {
  if (n === 1) return 'Nalezen 1 výsledek.';
  if (n >= 2 && n <= 4) return `Nalezeny ${n} výsledky.`;
  return `Nalezeno ${n} výsledků.`;
}

export default function ContentFinder({ items }: { items: FinderItem[] }) {
  const [query, setQuery] = useState('');
  const id = 'homepage-content-finder';
  const hydrated = useHydrated();
  const inputRef = useRef<HTMLInputElement>(null);
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const results = words.length ? items.filter(item => words.every(word => normalize(`${item.title} ${item.keywords}`).includes(word))).slice(0, 6) : [];
  return (
    <div className={styles.finder}>
      <label htmlFor={id}>Hledat dokument, návod nebo nástroj</label>
      <div className={styles.finderInput}>
        <Search size={19} aria-hidden="true" />
        <input ref={inputRef} id={id} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Např. nájem, vícepráce, prodej auta" autoComplete="off" disabled={!hydrated} data-hydrated={hydrated ? "true" : "false"} aria-controls={words.length ? `${id}-results` : undefined} />
        {query ? <button type="button" onClick={() => { setQuery(''); inputRef.current?.focus(); }} aria-label="Vymazat hledání"><X size={18} /></button> : null}
      </div>
      <div role="status" className="sr-only">{words.length ? (results.length ? formatResultCount(results.length) : 'Žádný výsledek. Zkuste obecnější výraz.') : ''}</div>
      {words.length ? (
        <div id={`${id}-results`} className={styles.finderResults}>
          {results.length ? results.map(item => (
            <TrackedLink key={item.href} href={item.href} eventName="situation_started" eventParams={{ surface: 'homepage_search', cta_type: 'search_result' }}>
              <span>{item.title}</span><small>{item.kind}</small>
            </TrackedLink>
          )) : <p>Nenašli jsme přesnou shodu. Zkuste kratší výraz nebo vyberte situaci níže.</p>}
        </div>
      ) : null}
    </div>
  );
}
