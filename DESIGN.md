# SmlouvaHned — design direction „Kožené desky“ (2026-12-22)

Nahrazuje směr „Liquid Glass“. Každá nová obrazovka se kontroluje proti tomuto dokumentu.

## Koncept
**Desky na stole v kanceláři, které důvěřujete.** Na tmavém námořnickém stole leží
kožené desky se zlatou ražbou. Web je jejich obsah: srovnaný, čitelný, bez hluku.
Tři slova, kterými měříme každé rozhodnutí: **profesionalita, opora, jistota**.

Námořnická modř se zlatem je u právních webů běžná. Odlišuje nás provedení:
skutečná 3D scéna místo ikon, lapidární písmo s důvodem, řádky místo karet a jedna
myšlenka na obrazovku.

## Pravidla od majitele (neměnná)
1. Za nadpisy se nepíše tečka.
2. Text má jednu barvu — zlatou — ve třech jasech. Žádné barevné akcenty v textu.
3. Hlavní nadpisy vypadají jako rytina do kovu; ostatní text je plochý.
4. Pozadí je tmavá námořnická modř.
5. Ovládací panel je vlevo, tichý a tenký.
6. Patička je minimalistická.
7. Méně informací na homepage; zbytek v rozbalovacích řádcích, panelu nebo na podstránce.

## Paleta (role → token)
| Role | Token | Hodnota | Kontrast na pozadí |
|---|---|---|---|
| Pozadí | `navy` | `#0b1a30` | — |
| Zapuštěná plocha (pole) | `navy-deep` | `#081425` | — |
| Plocha | `navy-raised` | `#10233f` | — |
| Zvýrazněná plocha | `navy-high` | `#16304f` | — |
| Silný text | `cream` | `#f3e6c6` | 14 : 1 |
| Běžný text | `sand` | `#dfcfa8` | 11 : 1 |
| Vedlejší text | `sand-dim` | `#b8a57c` | 7 : 1 |
| Nadpisy, akce | `gold` / `gold-light` | `#d9b36c` / `#ecd29a` | 9 : 1 / 12 : 1 |
| Text na zlaté | `navy-ink` | `#0a1424` | — |
| Chyba (jediná jiná barva) | `red-*` | `#f2a493` | 8 : 1 |

Stav (platí, schváleno, návrh, hotovo) nese **slovo a tvar značky**, ne barva.
Papír (náhled smlouvy) je krémový s tmavým inkoustem; na něm zlatý text nikdy není.

## Typografie
- **Marcellus** — nadpisy `h1`, `h2` a jméno webu. Důvod: tvary vycházejí z písma tesaného
  do kamene, takže rytina je u nich přirozená. Jediný řez (400); tučnost se nesimuluje.
  Azbuku doplňuje **Forum** ze stejné tradice.
- **Inter** — vše ostatní. Tělo 16 px / 1.6, nejmenší text 12 px.
- H1 40–60 px, H2 28–38 px. Klid dělá prázdný prostor, ne velikost. Výjimka: H1 na homepage
  („Smlouvy online“, 44–88 px, na desktopu dva řádky).
- Věty, ne verzálky. Žádné prostrkané štítky nad nadpisy.
- Měřítko řádku 45–75 znaků, čísla `tabular-nums`.

## Rytina
`h1` a `h2`: tónový přechod jedné zlaté po řádcích (nahoře stín, dole světlo), tmavá hrana
shora a světlá zdola. Od 26 px výš. Nikdy na tlačítkách, cenách, v panelu ani v běžném textu.
Kreslí ji SVG filtr `#engrave` (`EngraveFilter.tsx`); Safari má náhradní přechod. `forced-colors`
rytinu vypíná.

## Rozvržení
- **Panel vlevo** (≥ 1024 px): 248 px, od okraje k okraji, stejná modř jako stránka, oddělený
  vlasovou linkou. Aktivní položka = světlejší text a tenká zlatá linka. Sbalí se na 72 px.
- **Mobil / tablet**: horní lišta 56 px a menu jako list zleva (nativní `<details>`).
- **Řádky místo karet.** Výběr (situace, dokumenty, nástroje) je seznam s vlasovými linkami.
  Karta jen pro formulář, souhrn a dialog. Karta v kartě nikdy.
- **Jedna svislice.** Obsah i patička jsou v obalu `.site-frame` (max 1200 px). Užší text se
  omezuje uvnitř obalu, nikdy se nestředí zvlášť.
- Hotové třídy: `.rows` (seznam s linkami), `.fold` (rozbalovací řádek nad `<details>`),
  `PortalShell` (portálové stránky), `landing/LandingBlocks` (vstupní stránky dokumentů).
- Rádiusy 8–12 px. Stín jen u plovoucích vrstev (menu, dialog). Žádné záře a žádné sklo na plochách.
- Rozestupy 4/8 px, mezi sekcemi 96–128 px na desktopu, 64–80 px na mobilu.

## Homepage — co zůstává a co se schovává
| Obsah | Rozhodnutí |
|---|---|
| Nápis „Smlouvy online“, jeden údaj o ceně a postupu, hlavní akce | hero |
| Situace + hledání | viditelné, seznam |
| Dokumenty + balíčky | viditelné, seznam s cenou; zbytek pod „Zobrazit všechny smlouvy“ |
| Jak to funguje (kroky a srovnání se vzorem), překlad EN/UA, termíny po nákupu, checklisty a návody, změny zákonů, FAQ | rozbalovací řádky bez podtitulků |
| Rozsah služby | patička a FAQ, ne podruhé na stránce |
| Dlaždice s počty, závěrečná výzva, štítek „aktualizováno“ | odstraněno |

## Texty
- Nadpis je název, ne slogan. Sekce se jmenují stejně jako položky v panelu.
- Každý údaj je na obrazovce jednou. Popis řádku říká, co dokument obsahuje, ne proč je skvělý.
- Tlačítko pojmenuje výsledek („Vytvořit smlouvu o dílo“), ne pocit („Vyřešit zaměstnávání“).
- Bez řečnických otázek, bez pomlčky před pointou, bez „celý průběh“, „na jednom místě“, „pod kontrolou“.

## Podpisový moment
Po příchodu na homepage se rozevřou kožené desky a plnicí pero podepíše smlouvu (4,9 s, jednou
za relaci). Scéna je vlastní render (Blender Cycles, zdroj v `design/hero-scene`), podpis je smyšlený tah.
- Nikdy neblokuje: nadpis a tlačítko jsou HTML a fungují od prvního vykreslení.
- Tlačítko „Přeskočit animaci“; po skončení jen tichá ikona s názvem „Přehrát animaci znovu“.
- `prefers-reduced-motion`, úsporný režim, odmítnuté přehrávání: rovnou poslední snímek.
- Rozpočet: video ≤ 2 MB desktop, ≤ 1 MB mobil, poster ≤ 90 kB.

Jinde se hýbe jen odezva na akci (100–250 ms, bez odskoku). Žádné naskakování sekcí při scrollu.

## Čemu se vyhýbáme (rešerše „AI slop“, 2026-12-22)
Barevné přechody v nadpisech · záře a skleněné karty · štítek nad H1 · verzálkové prostrkané
popisky · mřížky stejných karet s ikonou · pás se statistikami · barevná hrana karty · šipka na
každém tlačítku · falešné stavové tečky · fade-up na každé sekci · „nejde o X, ale o Y“ ·
vymyšlená čísla a reference · kladívka, sloupy a podání rukou.

## Technická pravidla
- Barvy jen přes tokeny z `app/globals.css`. Palety Tailwindu `slate`, `amber`, `sky`, `emerald`…
  jsou tam přemapované na zlatou řadu, takže starší třídy zůstávají v systému.
- `backdrop-filter` jen na mobilní liště a dialozích.
- Při změně `globals.css` zvednout `--sh-css-revision`.

## Reference (co přebíráme)
- Slaughter and May: patička s hrstkou odkazů, serifový nadpis bez dekorace.
- A. Lange & Söhne, Patek Philippe: jedna věc na obrazovku, minimum ovládacích prvků.
- Pictet: klid soukromé banky, hierarchie pomocí prostoru.
- Apple: odezva na stisk, pohyb s důvodem, respekt k systémovým nastavením.
