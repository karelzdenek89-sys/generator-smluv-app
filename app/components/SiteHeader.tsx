'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  ArrowRight,
  BookOpen,
  CircleHelp,
  Compass,
  FileText,
  Files,
  FolderKanban,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Radar,
  Search,
  UserRound,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react';
import LanguageSwitcher from '@/app/components/LanguageSwitcher';
import NavigationMenu from '@/app/components/NavigationMenu';
import CommandPalette from '@/app/components/shell/CommandPalette';
import type { SearchItem } from '@/lib/search-index';
import { SIDEBAR_STORAGE_KEY } from '@/lib/sidebar-bootstrap';
import {
  SITE_NAV_GROUPS,
  SITE_NAV_ITEMS,
  SITE_NAV_PRIMARY_CTA,
  isSiteNavItemActive,
  siteNavHref,
  type SiteNavItem,
} from '@/lib/site-nav';

const ICONS: Record<string, LucideIcon> = {
  '/#situace': Compass,
  '/#smlouvy': FileText,
  '/nastroje': Wrench,
  '/zmeny-2027': Radar,
  '/blog': BookOpen,
  '/faq': CircleHelp,
  '/moje': UserRound,
  '/moje-pripady': FolderKanban,
  '/zakaznicka-zona': Files,
};

/* ─── Sbalený panel: stav žije na <html data-sidebar>, viz sidebar-bootstrap ─ */
const SIDEBAR_EVENT = 'sh-sidebar-change';
function subscribeSidebar(callback: () => void) {
  window.addEventListener(SIDEBAR_EVENT, callback);
  return () => window.removeEventListener(SIDEBAR_EVENT, callback);
}
const getSidebarCollapsed = () => document.documentElement.dataset.sidebar === 'collapsed';
function setSidebarCollapsed(collapsed: boolean) {
  document.documentElement.dataset.sidebar = collapsed ? 'collapsed' : 'expanded';
  try {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? 'collapsed' : 'expanded');
  } catch {
    // Soukromý režim bez úložiště: stav platí jen do obnovení stránky.
  }
  window.dispatchEvent(new Event(SIDEBAR_EVENT));
}

/** Scroll-spy pro kotvy homepage (#situace, #smlouvy). */
function useHomepageSection(enabled: boolean): string | null {
  const [section, setSection] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const ids = SITE_NAV_ITEMS.flatMap((item) => (item.homeHref ? [item.homeHref.slice(1)] : []));
    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        let best: string | null = null;
        let bestRatio = 0;
        for (const [id, ratio] of visible) {
          if (ratio > bestRatio) {
            best = id;
            bestRatio = ratio;
          }
        }
        setSection(best);
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: [0, 0.01, 0.25, 0.5] },
    );
    for (const id of ids) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [enabled]);
  return enabled ? section : null;
}

function NavLink({
  item,
  onHomepage,
  active,
  collapsed,
}: {
  item: SiteNavItem;
  onHomepage: boolean;
  active: boolean;
  collapsed: boolean;
}) {
  const Icon = ICONS[item.href] ?? FileText;
  return (
    <Link
      href={siteNavHref(item, onHomepage)}
      prefetch={item.homeHref ? false : undefined}
      aria-current={active ? 'page' : undefined}
      data-active={active ? 'true' : undefined}
      title={collapsed ? item.label : undefined}
      className="site-shell__link"
    >
      <Icon size={18} strokeWidth={1.7} aria-hidden="true" className="site-shell__icon" />
      <span className="site-shell__label">{item.label}</span>
    </Link>
  );
}

/**
 * Globální ovládací panel (DESIGN.md › Struktura).
 * ≥ 1024 px: plovoucí skleněný panel vlevo se skupinami, hledáním a sbalením.
 * < 1024 px: skleněná horní lišta a menu jako list zleva (nativní <details>).
 */
export default function SiteHeader({ searchItems = [] }: { searchItems?: readonly SearchItem[] }) {
  const pathname = usePathname() ?? '/';
  const onHomepage = pathname === '/';
  const collapsed = useSyncExternalStore(subscribeSidebar, getSidebarCollapsed, () => false);
  const homepageSection = useHomepageSection(onHomepage);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  const isActive = useCallback(
    (item: SiteNavItem) =>
      item.homeHref ? onHomepage && homepageSection === item.homeHref.slice(1) : isSiteNavItemActive(item, pathname),
    [homepageSection, onHomepage, pathname],
  );

  // Tekutý indikátor: jedna pilulka, která se přelije na aktivní položku.
  useLayoutEffect(() => {
    const nav = navRef.current;
    const indicator = indicatorRef.current;
    if (!nav || !indicator) return;
    const place = () => {
      const active = nav.querySelector<HTMLElement>('[data-active="true"]');
      if (!active) {
        indicator.style.opacity = '0';
        return;
      }
      // Ze skrytého stavu se pilulka objeví rovnou na místě; přelévá se jen mezi položkami.
      const wasHidden = indicator.style.opacity !== '1';
      if (wasHidden) indicator.style.transition = 'none';
      indicator.style.opacity = '1';
      indicator.style.transform = `translate3d(0, ${active.offsetTop}px, 0)`;
      indicator.style.height = `${active.offsetHeight}px`;
      if (wasHidden) {
        void indicator.offsetHeight;
        indicator.style.transition = '';
      }
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [pathname, homepageSection, collapsed]);

  return (
    <header data-site-header="global" className="site-shell">
      <div className="site-shell__frame">
        <Link href="/" prefetch={false} className="site-shell__brand" aria-label="SmlouvaHned — úvod">
          <span className="site-shell__mark" aria-hidden="true">SH</span>
          <span className="site-shell__brand-text">
            <span className="site-shell__brand-name">SmlouvaHned</span>
            <span className="site-shell__brand-sub">Smlouvy online</span>
          </span>
        </Link>

        <button
          type="button"
          className="site-shell__search"
          onClick={() => setPaletteOpen(true)}
          aria-label="Hledat na webu"
          aria-keyshortcuts="Control+K Meta+K /"
          title={collapsed ? 'Hledat (⌘K)' : undefined}
        >
          <Search size={17} strokeWidth={1.8} aria-hidden="true" />
          <span className="site-shell__search-label">Hledat…</span>
          <kbd className="site-shell__kbd" aria-hidden="true">⌘K</kbd>
        </button>

        <nav ref={navRef} aria-label="Hlavní navigace" className="site-shell__nav">
          <span ref={indicatorRef} className="site-shell__indicator" aria-hidden="true" />
          {SITE_NAV_GROUPS.map((group) => (
            <div key={group.label} className="site-shell__group">
              <p className="site-shell__group-label">{group.label}</p>
              {group.items.map((item) => (
                <NavLink key={item.href} item={item} onHomepage={onHomepage} active={isActive(item)} collapsed={collapsed} />
              ))}
            </div>
          ))}
        </nav>

        <div className="site-shell__foot">
          <Link href={SITE_NAV_PRIMARY_CTA.href} prefetch={false} className="site-shell__cta" title={collapsed ? SITE_NAV_PRIMARY_CTA.label : undefined}>
            <FileText size={17} strokeWidth={1.9} aria-hidden="true" className="site-shell__cta-icon" />
            <span className="site-shell__label">{SITE_NAV_PRIMARY_CTA.label}</span>
            <ArrowRight size={16} aria-hidden="true" className="site-shell__cta-arrow" />
          </Link>
          <div className="site-shell__foot-row">
            <LanguageSwitcher current="cs" variant="desktop" placement="up" />
            <button
              type="button"
              className="site-shell__collapse"
              onClick={() => setSidebarCollapsed(!collapsed)}
              aria-label={collapsed ? 'Rozbalit panel' : 'Sbalit panel'}
              aria-pressed={collapsed}
              title={collapsed ? 'Rozbalit panel' : 'Sbalit panel'}
            >
              {collapsed ? <PanelLeftOpen size={17} aria-hidden="true" /> : <PanelLeftClose size={17} aria-hidden="true" />}
            </button>
          </div>
          <p className="site-shell__scope">Standardizované dokumenty, ne právní rada.</p>
        </div>

        {/* Kompaktní ovládání (< 1024 px). Menu je nativní <details>, takže
            funguje i bez JavaScriptu; odkaz nebo pozadí ho zavře. */}
        <div className="site-shell__compact">
          <LanguageSwitcher current="cs" variant="desktop" />
          <button type="button" className="site-shell__icon-button" onClick={() => setPaletteOpen(true)} aria-label="Hledat na webu">
            <Search size={18} aria-hidden="true" />
          </button>
          <NavigationMenu className="group site-shell__drawer" shellDrawer>
            <summary aria-label="Otevřít menu" className="site-shell__menu-button">
              <Menu size={18} aria-hidden="true" />
              <span>Menu</span>
            </summary>
            <div className="site-shell__backdrop" data-menu-close aria-hidden="true" />
            <div className="site-shell__sheet lg-panel">
              <div className="site-shell__sheet-head">
                <span className="site-shell__brand-name">SmlouvaHned</span>
                <button type="button" className="site-shell__icon-button" data-menu-close aria-label="Zavřít menu">
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <nav aria-label="Hlavní navigace" className="site-shell__sheet-nav">
                {SITE_NAV_GROUPS.map((group) => (
                  <div key={group.label} className="site-shell__group">
                    <p className="site-shell__group-label">{group.label}</p>
                    {group.items.map((item) => (
                      <NavLink key={item.href} item={item} onHomepage={onHomepage} active={isActive(item)} collapsed={false} />
                    ))}
                  </div>
                ))}
              </nav>
              <Link href={SITE_NAV_PRIMARY_CTA.href} prefetch={false} className="site-shell__cta">
                <FileText size={17} strokeWidth={1.9} aria-hidden="true" className="site-shell__cta-icon" />
                <span className="site-shell__label">{SITE_NAV_PRIMARY_CTA.label}</span>
                <ArrowRight size={16} aria-hidden="true" className="site-shell__cta-arrow" />
              </Link>
              <LanguageSwitcher current="cs" variant="mobile" />
            </div>
          </NavigationMenu>
        </div>
      </div>

      <CommandPalette items={searchItems} open={paletteOpen} onOpenChange={setPaletteOpen} />
    </header>
  );
}
