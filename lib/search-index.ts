import { DOCUMENT_CATALOG } from '@/lib/document-catalog';
import { HOMEPAGE_SITUATIONS } from '@/lib/portal/situations';
import { PORTAL_TOOLS } from '@/lib/portal/tools';
import { ANSWER_FIRST_ARTICLES, articleHref } from '@/lib/portal/articles';
import { SITE_NAV_CUSTOMER_ITEMS, SITE_NAV_ITEMS } from '@/lib/site-nav';

export type SearchItemKind = 'Stránka' | 'Dokument' | 'Nástroj zdarma' | 'Návod';
export type SearchItem = { title: string; href: string; kind: SearchItemKind; keywords: string };

/**
 * Index příkazové palety (⌘K). Staví se na serveru v root layoutu a do
 * klienta jde jen titulek, cíl, druh a krátká klíčová slova — žádný obsah
 * článků. Hledání probíhá v prohlížeči, dotaz nikam neodchází.
 */
export function buildSearchIndex(): SearchItem[] {
  const pages: SearchItem[] = [...SITE_NAV_ITEMS, ...SITE_NAV_CUSTOMER_ITEMS].map((item) => ({
    title: item.label,
    href: item.href,
    kind: 'Stránka',
    keywords: '',
  }));
  // Základ je úplný katalog dokumentů (nic z nabídky nesmí chybět); situace,
  // ve kterých se dokument objevuje, jen doplní klíčová slova („auto“ najde
  // kupní smlouvu na vozidlo, „byt“ nájemní smlouvu).
  const documentMap = new Map<string, SearchItem>();
  for (const entry of DOCUMENT_CATALOG) {
    documentMap.set(entry.href, {
      title: entry.title,
      href: entry.href,
      kind: 'Dokument',
      keywords: `smlouva vzor pdf ${entry.subtitle}`,
    });
  }
  for (const situation of HOMEPAGE_SITUATIONS) {
    for (const document of situation.documents) {
      const context = `${situation.area} ${situation.label} ${situation.searchPhrase} ${situation.title}`;
      const existing = documentMap.get(document.href);
      documentMap.set(document.href, existing
        ? { ...existing, keywords: `${existing.keywords} ${context}` }
        : { title: document.label, href: document.href, kind: 'Dokument', keywords: `smlouva vzor pdf ${context}` });
    }
  }
  const documents = Array.from(documentMap.values());
  const tools: SearchItem[] = PORTAL_TOOLS.map((tool) => ({
    title: tool.title,
    href: `/nastroje/${tool.slug}`,
    kind: 'Nástroj zdarma',
    keywords: tool.description.slice(0, 140),
  }));
  const guides: SearchItem[] = ANSWER_FIRST_ARTICLES.map((article) => ({
    title: article.title,
    href: articleHref(article),
    kind: 'Návod',
    keywords: article.question.slice(0, 140),
  }));
  return [...pages, ...documents, ...tools, ...guides];
}
