# SmlouvaHned — design direction „Liquid Glass“ (2026-12)

Každá nová obrazovka se kontroluje proti tomuto dokumentu.

## Koncept
**Dokument pod sklem.** Smlouva je pevný papír; všechno, co ji obklopuje (navigace,
nástroje, náhledy, ceny), jsou vrstvy čirého skla nad tichým tmavým stolem. Sklo
nikdy nekonkuruje textu: zvýrazňuje hierarchii, ne dekoraci.

## Struktura
- **Ovládací panel vlevo** (≥ 1024 px): plovoucí skleněný panel 256 px s odsazením
  12 px. Skupiny *Začít* (Situace, Dokumenty), *Pomoc zdarma* (Nástroje, Změny 2027,
  Blog, FAQ), *Moje* (Můj účet, Moje případy, Moje dokumenty). Nahoře hledání ⌘K,
  dole hlavní akce, jazyk a sbalení na ikonový pruh (72 px).
- **Mobil / tablet** (< 1024 px): skleněná horní lišta 56 px, menu jako list
  zleva (nativní `<details>`, funguje bez JS), hledání ⌘K jako dialog.
- Obsah se odsazuje proměnnou `--shell-offset`; pevné prvky (cookie lišta) ji respektují.

## Paleta (role)
| Role | Hodnota |
|---|---|
| Stůl (pozadí) | `#070b14` + tři tlumená světla (teplé zlato vlevo nahoře, studená modř vpravo, tyrkys dole) a 3 % zrno |
| Sklo — výplň | bílá 7 % → 2 %, panel/chrome navíc `blur(24px) saturate(170%)` |
| Sklo — hrana | vnitřní horní odlesk bílá 14 %, obrys bílá 8 % |
| Text | nadpisy `#f4ecd6`, tělo `#c9d1e1`, sekundární `#94a3b8` (AA na skle) |
| Akcent (jediný) | zlato `#c9a852` → světlé `#e8d092`; ≤ 10 % plochy, jen akce a aktivní stav |
| Sémantika | emerald = platné/hotovo, sky = schválené, amber = návrh/upozornění |

## Typografie
Newsreader (nadpisy, vzpřímený), Inter (text, UI). Tělo 15–17 px, `text-wrap: balance`
u nadpisů, `pretty` u odstavců, `tabular-nums` u cen.

## Pohyb
- Podpis: **tekutý indikátor** aktivní položky panelu — jedna pilulka, která se
  po změně stránky nebo sekce přelije na novou položku (pružina 420 ms).
- **Světlo na skle**: odlesk na interaktivních skleněných plochách sleduje ukazatel
  (jen jemný radiální gradient, jen `pointer: fine`).
- Vstupy: `cubic-bezier(0.16,1,0.3,1)`, 150–300 ms pro UI, 400–600 ms pro panely.
- `prefers-reduced-motion` vypíná pohyb, `prefers-reduced-transparency` nahrazuje
  sklo plnou výplní.

## Pravidla skla (výkon a bezpečnost)
- `backdrop-filter` jen na chrome a plovoucích vrstvách (panel, lišta, dialogy,
  popovery, hero dlaždice). **Nikdy na obecných kartách** — vytváří containing
  block pro `position: fixed` potomky (platební modal uvnitř karty by se uvěznil)
  a na mobilu stojí výkon.
- Karty (`.lg-card`) jsou průsvitná výplň + odlesk hrany přes `box-shadow`; žádné
  `position` ani pseudo-elementy, aby se nerozbily absolutně pozicované potomky.
- Komponentní třídy žijí v `@layer components`, takže Tailwind utility je vždy přebijí.

## Reference
- Apple Liquid Glass (macOS Tahoe sidebar, iOS 26 tab bar): plovoucí panel, odlesk hrany.
- Linear: hustota a klávesové ovládání (⌘K), tiché neutrální plochy.
- Vercel dashboard: levý panel se skupinami a jasný aktivní stav.
- Raycast: příkazová paleta seskupená podle typu.
