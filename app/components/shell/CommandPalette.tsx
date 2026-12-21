'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, CornerDownLeft, Search, X } from 'lucide-react';
import type { SearchItem, SearchItemKind } from '@/lib/search-index';

const normalize = (value: string) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const KIND_ORDER: readonly SearchItemKind[] = ['Stránka', 'Dokument', 'Nástroj zdarma', 'Návod'];
const DEFAULT_VISIBLE: Record<SearchItemKind, number> = { 'Stránka': 6, 'Dokument': 6, 'Nástroj zdarma': 3, 'Návod': 3 };

// Čeština skloňuje: „služby“ musí najít „služeb“, „smlouvy“ „smlouva“.
// Delší slovo se proto porovnává i bez posledních dvou písmen (min. 4 znaky).
function stem(word: string): string {
  return word.length >= 5 ? word.slice(0, Math.max(4, word.length - 2)) : word;
}

function rank(item: SearchItem, words: string[]): number {
  const title = normalize(item.title);
  const haystack = `${title} ${normalize(item.keywords)}`;
  const tokens = words.map((word) => (haystack.includes(word) ? word : stem(word)));
  if (!tokens.every((token) => haystack.includes(token))) return -1;
  let score = 0;
  for (const word of tokens) {
    if (title.startsWith(word)) score += 3;
    else if (title.includes(` ${word}`)) score += 2;
    else if (title.includes(word)) score += 1;
  }
  return score;
}

/**
 * Příkazová paleta (⌘K / Ctrl+K / „/“). Nativní <dialog> dává zachycení
 * fokusu, Escape a vrstvu nad vším ostatním; hledání běží jen v prohlížeči.
 */
export default function CommandPalette({
  items,
  open,
  onOpenChange,
}: {
  items: readonly SearchItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const baseId = useId();

  // Globální klávesové zkratky.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing = !!target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      if ((event.key === 'k' || event.key === 'K') && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        onOpenChange(!open);
      } else if (event.key === '/' && !typing && !open) {
        event.preventDefault();
        onOpenChange(true);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  // Dialog je v DOM jen při otevření (zavřená paleta nesmí stránce přidávat
  // dialog ani pole formuláře). Po zavření se fokus vrátí tam, odkud přišel.
  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) dialog.showModal();
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [open]);

  const words = useMemo(() => normalize(query).split(/\s+/).filter(Boolean), [query]);

  const groups = useMemo(() => {
    const scored = items
      .map((item) => ({ item, score: words.length ? rank(item, words) : 0 }))
      .filter((entry) => entry.score >= 0);
    return KIND_ORDER.map((kind) => {
      const entries = scored
        .filter((entry) => entry.item.kind === kind)
        .sort((a, b) => b.score - a.score);
      return { kind, entries: entries.slice(0, words.length ? 6 : DEFAULT_VISIBLE[kind]).map((entry) => entry.item) };
    }).filter((group) => group.entries.length > 0);
  }, [items, words]);

  const flat = useMemo(() => groups.flatMap((group) => group.entries), [groups]);
  // Index každé skupiny v plochém seznamu (pro aria-activedescendant a šipky).
  const groupOffsets = useMemo(() => {
    const offsets: number[] = [];
    let offset = 0;
    for (const group of groups) {
      offsets.push(offset);
      offset += group.entries.length;
    }
    return offsets;
  }, [groups]);
  const safeIndex = Math.min(activeIndex, Math.max(flat.length - 1, 0));

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${safeIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [safeIndex]);

  function go(item: SearchItem | undefined) {
    if (!item) return;
    onOpenChange(false);
    setQuery('');
    router.push(item.href);
  }

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => (flat.length ? (Math.min(index, flat.length - 1) + 1) % flat.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => (flat.length ? (Math.min(index, flat.length - 1) - 1 + flat.length) % flat.length : 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      go(flat[safeIndex]);
    } else if (event.key === 'Escape') {
      // Vyhledávací pole by jinak prvním Escapem jen smazalo text a paleta by zůstala otevřená.
      event.preventDefault();
      onOpenChange(false);
    }
  }

  const optionId = (index: number) => `${baseId}-option-${index}`;

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      className="command-palette"
      aria-label="Hledat na webu"
      onClose={() => onOpenChange(false)}
      onClick={(event) => {
        if (event.target === dialogRef.current) onOpenChange(false);
      }}
    >
      <div className="command-palette__panel lg-panel">
        <div className="command-palette__search">
          <Search size={18} aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-label="Hledat na webu"
            aria-expanded="true"
            aria-controls={`${baseId}-list`}
            aria-activedescendant={flat.length ? optionId(safeIndex) : undefined}
            aria-autocomplete="list"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onInputKeyDown}
            placeholder="Hledat dokument, nástroj nebo návod…"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" className="command-palette__close" onClick={() => onOpenChange(false)} aria-label="Zavřít hledání">
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <ul ref={listRef} id={`${baseId}-list`} role="listbox" aria-label="Výsledky" className="command-palette__list">
          {groups.map((group, groupIndex) => (
            <li key={group.kind} role="presentation">
              <p className="command-palette__group" aria-hidden="true">{group.kind}</p>
              <ul role="presentation">
                {group.entries.map((item, itemIndex) => {
                  const index = groupOffsets[groupIndex] + itemIndex;
                  const active = index === safeIndex;
                  return (
                    <li
                      key={`${item.kind}-${item.href}`}
                      id={optionId(index)}
                      role="option"
                      aria-selected={active}
                      data-index={index}
                      data-active={active ? 'true' : undefined}
                      className="command-palette__option"
                      onMouseMove={() => setActiveIndex(index)}
                      onClick={() => go(item)}
                    >
                      <span className="command-palette__title">{item.title}</span>
                      {active ? <CornerDownLeft size={15} aria-hidden="true" /> : <ArrowRight size={15} aria-hidden="true" />}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
          {!flat.length ? (
            <li className="command-palette__empty" role="presentation">
              Nic jsme nenašli. Zkuste obecnější výraz, například „nájem“ nebo „auto“.
            </li>
          ) : null}
        </ul>

        <div className="command-palette__foot" aria-hidden="true">
          <span><kbd>↑</kbd><kbd>↓</kbd> výběr</span>
          <span><kbd>Enter</kbd> otevřít</span>
          <span><kbd>Esc</kbd> zavřít</span>
          <span className="command-palette__privacy">Hledá se jen v prohlížeči.</span>
        </div>
      </div>
      <p role="status" className="sr-only">
        {words.length ? `${flat.length} výsledků` : ''}
      </p>
    </dialog>
  );
}
