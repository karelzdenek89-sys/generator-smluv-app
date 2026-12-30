import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  Packer,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import {
  buildContractSections,
  resolveTierFeatures,
  getContractMeta,
  type ContractSection,
  type ContractType,
  type StoredContractData,
} from './contracts';
import { usesReviewedLaborTerms } from './legal/labor-rates';
import { normalizeMoneyFields } from './money';
import { withContractDate } from './order-date';
import { buildLoanSchedule, loanScheduleSummary, loanScheduleNote, LOAN_SCHEDULE_SUBTITLE } from './loan-schedule';

const PAGE_MARGIN_TWIPS = 1440;
const BODY_SIZE = 22;
const MUTED = '666666';
const INK = '1F2937';

function textRun(text: string, options: Record<string, unknown> = {}): TextRun {
  return new TextRun({
    font: 'Aptos',
    color: INK,
    size: BODY_SIZE,
    ...options,
    text,
  });
}

function paragraph(
  text: string,
  options: Record<string, unknown> = {},
): Paragraph {
  return new Paragraph({
    spacing: { after: 140, line: 300 },
    children: [textRun(text)],
    ...options,
  } as ConstructorParameters<typeof Paragraph>[0]);
}

function mutedParagraph(text: string): Paragraph {
  return new Paragraph({
    spacing: { after: 160, line: 280 },
    children: [textRun(text, { color: MUTED, italics: true, size: 19 })],
  });
}

function titleParagraph(text: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 260 },
    children: [
      textRun(text.toUpperCase(), {
        bold: true,
        size: 34,
        characterSpacing: 20,
      }),
    ],
  });
}

function sectionHeading(text: string, pageBreakBefore = false): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    keepNext: true,
    pageBreakBefore,
    spacing: { before: 260, after: 120 },
    children: [
      textRun(text, {
        bold: true,
        size: 26,
      }),
    ],
  });
}

/** Odstavce jednoho bodu; řádky, které zákazník oddělil Enterem, zůstávají oddělené jako v PDF. */
function textLines(value: unknown): string[] {
  return String(value ?? '').split(/\r?\n/).map((line) => line.replace(/\s+/g, ' ').trim()).filter(Boolean);
}

function isLoanSchedule(title: string): boolean {
  return title.toUpperCase().includes('SPLÁTKOVÝ KALENDÁŘ');
}

function isSignatureSection(title: string): boolean {
  return title.toUpperCase().includes('PODPISY') || title.toUpperCase().includes('SIGNATURES');
}

function isAppendixSection(title: string): boolean {
  const upper = title.toUpperCase();
  return upper.includes('PŘÍLOHA') || upper.includes('PREDAVACI') || upper.includes('PŘEDÁVACÍ') || upper.includes('PROTOKOL');
}

function signatureLabels(contractType: ContractType): [string, string] {
  switch (contractType) {
    case 'lease': return ['Pronajímatel', 'Nájemce'];
    case 'car_sale':
    case 'general_sale': return ['Prodávající', 'Kupující'];
    case 'gift': return ['Dárce', 'Obdarovaný'];
    case 'work_contract': return ['Zhotovitel', 'Objednatel'];
    case 'loan': return ['Věřitel', 'Vydlužitel'];
    case 'debt_acknowledgment': return ['Věřitel', 'Dlužník'];
    case 'nda': return ['Poskytující strana', 'Přijímající strana'];
    case 'employment':
    case 'dpp': return ['Zaměstnavatel', 'Zaměstnanec'];
    case 'service': return ['Poskytovatel', 'Objednatel'];
    case 'sublease': return ['Podnajímatel', 'Podnájemce'];
    case 'power_of_attorney': return ['Zmocnitel', 'Zmocněnec'];
    case 'cooperation': return ['Strana A', 'Strana B'];
  }
}

function cell(children: Paragraph[], widthPercent: number): TableCell {
  return new TableCell({
    width: { size: widthPercent, type: WidthType.PERCENTAGE },
    margins: { top: 140, bottom: 140, left: 80, right: 80 },
    borders: {
      top: { style: BorderStyle.NIL },
      bottom: { style: BorderStyle.NIL },
      left: { style: BorderStyle.NIL },
      right: { style: BorderStyle.NIL },
    },
    children,
  });
}

/** Ručitel podepisuje spolu se stranami, stejně jako v PDF. */
function guarantorName(data: StoredContractData): string | null {
  return data.contractType === 'loan' && (data.legalTemplateVersion === 1 || resolveTierFeatures(data).hasPremiumClauses) && data.securityType === 'guarantee' && data.guarantorName ? String(data.guarantorName) : null;
}

function signatureBlock(data: StoredContractData): Table {
  const guarantor = guarantorName(data);
  const [left, right] = signatureLabels(data.contractType);
  const line = '________________________________';
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          cell([paragraph('V __________________ dne ________________')], 50),
          cell([paragraph('V __________________ dne ________________')], 50),
        ],
      }),
      new TableRow({
        children: [
          cell([paragraph(line), paragraph(left)], 50),
          cell([paragraph(line), paragraph(right)], 50),
        ],
      }),
      ...(guarantor ? [
        new TableRow({ children: [cell([paragraph('V __________________ dne ________________')], 50), cell([paragraph('')], 50)] }),
        new TableRow({ children: [cell([paragraph(line), paragraph(`Ručitel: ${guarantor}`)], 50), cell([paragraph('')], 50)] }),
      ] : []),
    ],
  });
}

function loanScheduleBlock(data: StoredContractData): Array<Paragraph | Table> {
  const schedule = buildLoanSchedule(data);
  const widths = [8, 22, 16, 18, 18, 18];
  const amount = (value: number) => value.toLocaleString('cs-CZ');
  const row = (values: string[], bold = false, tableHeader = false) => new TableRow({
    tableHeader,
    cantSplit: true,
    children: values.map((value, index) => new TableCell({
      width: { size: widths[index], type: WidthType.PERCENTAGE },
      margins: { top: 40, bottom: 40, left: 80, right: 80 },
      children: [new Paragraph({
        alignment: index < 2 ? AlignmentType.LEFT : AlignmentType.RIGHT,
        children: [textRun(value, { bold, size: 18 })],
      })],
    })),
  });
  return [
    mutedParagraph(LOAN_SCHEDULE_SUBTITLE),
    paragraph(loanScheduleSummary(schedule).join(' · ')),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        row(['č.', 'Datum', 'Úrok (Kč)', 'Jistina (Kč)', 'Splátka (Kč)', 'Zůstatek (Kč)'], true, true),
        ...schedule.rows.map((item) => row([String(item.n), item.date, amount(item.interest), amount(item.principalPart), amount(item.payment), amount(item.balance)])),
        row(['', 'Celkem', amount(schedule.totalInterest), amount(schedule.principal), amount(schedule.totalPaid), ''], true),
      ],
    }),
    mutedParagraph(loanScheduleNote(data)),
  ];
}

function dppDeliveryProtocol(data: StoredContractData): Paragraph[] {
  const field = (value: unknown) => textLines(value).join(' ') || '________________';
  return [
    paragraph(`Zaměstnavatel: ${field(data.employerName)}`),
    paragraph(`Zaměstnanec: ${field(data.employeeName)}`),
    paragraph(`Pracovní úkol: ${field(data.taskDescription)}`),
    paragraph('Popis předávaných výstupů: ________________________________________'),
    paragraph('Datum a místo předání: __________________________________________'),
    paragraph('Počet odpracovaných hodin: _______________________________________'),
    paragraph('Souhrn odpracovaných hodin v aktuálním kalendářním měsíci: ___________'),
    paragraph('Připomínky zaměstnavatele: _______________________________________'),
    paragraph('Převzato bez výhrad / s těmito výhradami: ____________________________'),
    paragraph('Strany potvrzují předání a převzetí výstupů v uvedeném rozsahu. Protokol slouží jako podklad pro zúčtování odměny podle čl. IV dohody.'),
    paragraph('Podpis zaměstnavatele: __________________________________________'),
    paragraph('Podpis zaměstnance: ____________________________________________'),
  ];
}

/** Editovatelná příloha k nájmu zachovává údaje předvyplněné v PDF. */
function leaseHandoverBlock(data: StoredContractData): Array<Paragraph | Table> {
  const field = (value: unknown) => textLines(value).join(' ') || '________________';
  const date = field(data.handoverDate).replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$3. $2. $1');
  const meters = [
    ['Elektroměr', 'electricityMeter', 'kWh'],
    ['Plynoměr', 'gasMeter', 'm³'],
    ['Vodoměr studené vody', 'waterMeter', 'm³'],
    ['Vodoměr teplé vody', 'hotWaterMeter', 'm³'],
  ];
  return [
    mutedParagraph('Údaje ověřte a doplňte při skutečném předání bytu.'),
    paragraph(`Adresa bytu: ${field(data.propertyAddress || data.flatAddress)}`),
    paragraph(`Pronajímatel: ${field(data.landlordName)}`),
    paragraph(`Nájemce: ${field(data.tenantName)}`),
    paragraph(`Datum předání a převzetí: ${date}    Čas: __________`),
    paragraph(`Předané klíče: ${field(data.keysCount)}    Rozpis klíčů a karet: __________________`),
    ...meters.map(([label, key, unit]) => paragraph(
      `${label} č. ${field(data[key + 'Serial'])}, stav: ${field(data[key])} ${unit}`,
    )),
    paragraph('Předávané vybavení a zařízení:'),
    ...textLines(data.equipmentList || '________________________________').map((line) => paragraph(line)),
    paragraph('Stav jednotlivých místností: ____________________________________'),
    paragraph('Vady a závady:'),
    ...textLines(data.knownDefects || '________________________________').map((line) => paragraph(line)),
    paragraph('Fotodokumentace a další přílohy: ________________________________'),
    paragraph('Smluvní strany podpisem potvrzují předání a převzetí bytu v rozsahu uvedeném v tomto protokolu.'),
    signatureBlock(data),
  ];
}

function appendixPlaceholder(section: ContractSection): Paragraph[] {
  const title = section.title.toUpperCase();
  const protocolText = title.includes('PROTOKOL')
    ? 'Tato příloha je určena k vyplnění při předání. Doplňte skutečný stav, datum, místo, předané věci, případné vady a podpisy stran.'
    : 'Tato příloha je součástí dokumentu a je připravena k doplnění podle konkrétní situace.';

  return [
    mutedParagraph(protocolText),
    paragraph('Datum: ______________________________'),
    paragraph('Místo: ______________________________'),
    paragraph('Poznámky: ______________________________________________________________________'),
    paragraph('Podpis strany 1: ____________________________'),
    paragraph('Podpis strany 2: ____________________________'),
  ];
}

function buildSummaryTable(data: StoredContractData, title: string): Table {
  const rows = [
    ['Dokument', title],
    ['Vygenerováno', new Date().toLocaleDateString('cs-CZ')],
  ];

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1, color: 'D1D5DB' },
      bottom: { style: BorderStyle.SINGLE, size: 1, color: 'D1D5DB' },
      left: { style: BorderStyle.SINGLE, size: 1, color: 'D1D5DB' },
      right: { style: BorderStyle.SINGLE, size: 1, color: 'D1D5DB' },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: 'E5E7EB' },
      insideVertical: { style: BorderStyle.SINGLE, size: 1, color: 'E5E7EB' },
    },
    rows: rows.map(([label, value]) =>
      new TableRow({
        children: [
          new TableCell({
            width: { size: 28, type: WidthType.PERCENTAGE },
            shading: { fill: 'F9FAFB' },
            children: [paragraph(label, { children: [textRun(label, { bold: true, size: 20 })] })],
          }),
          new TableCell({
            width: { size: 72, type: WidthType.PERCENTAGE },
            children: [paragraph(value, { children: [textRun(value, { size: 20 })] })],
          }),
        ],
      }),
    ),
  });
}

/** `orderedAt` je datum vzniku objednávky (ISO); platí jako datum uzavření, když ho zákazník nevyplnil. */
export async function renderContractDocx(input: StoredContractData, orderedAt?: string): Promise<Buffer> {
  const data = withContractDate(input.legalTemplateVersion === 1 ? input : normalizeMoneyFields(input), orderedAt);
  const meta = getContractMeta(data.contractType);
  const sections = buildContractSections(data);

  const children: Array<Paragraph | Table> = [
    titleParagraph(meta.title),
    mutedParagraph('Editovatelná verze dokumentu vygenerovaného na SmlouvaHned.cz. Před podpisem zkontrolujte věcné údaje a případně doplňte prázdná místa.'),
    buildSummaryTable(data, meta.title),
  ];

  sections.forEach((section, index) => {
    const forcePageBreak = index > 0 && (isSignatureSection(section.title) || isAppendixSection(section.title));
    children.push(sectionHeading(section.title, forcePageBreak));

    if (isSignatureSection(section.title)) {
      if (data.legalTemplateVersion !== 1) children.push(mutedParagraph(meta.title));
      children.push(signatureBlock(data));
      return;
    }

    if (data.contractType === 'loan' && data.legalTemplateVersion !== 1
      && section.title.includes('POTVRZENÍ O PŘEDÁNÍ PENĚŽNÍCH PROSTŘEDKŮ')) {
      children.push(
        mutedParagraph(`Vydlužitel ${data.borrowerName} potvrzuje, že od věřitele ${data.lenderName} převzal v hotovosti ${Number(data.loanAmount).toLocaleString('cs-CZ')} Kč na základě této smlouvy o zápůjčce.`),
        mutedParagraph('Místo a datum skutečného převzetí ........................................................'),
        signatureBlock({ ...data, securityType: 'none' }),
      );
      return;
    }

    if (isLoanSchedule(section.title)) {
      children.push(...loanScheduleBlock(data));
      return;
    }

    if (data.contractType === 'dpp' && usesReviewedLaborTerms(data.laborTermsVersion)
      && section.title.includes('PŘEDÁVACÍ A AKCEPTAČNÍ PROTOKOL VÝSTUPŮ')) {
      children.push(...dppDeliveryProtocol(data));
      return;
    }

    if (section.body.length === 0) {
      if (data.contractType === 'lease' && data.legalTemplateVersion !== 1 && section.title.includes('PŘEDÁVACÍ PROTOKOL K NÁJEMNÍ SMLOUVĚ')) {
        children.push(...leaseHandoverBlock(data));
      } else if (isAppendixSection(section.title)) {
        children.push(...appendixPlaceholder(section));
      } else {
        children.push(mutedParagraph('Tato část neobsahuje další text k doplnění.'));
      }
      return;
    }

    for (const line of section.body) {
      for (const text of textLines(line)) children.push(paragraph(text));
    }
    if (data.contractType === 'car_sale' && data.legalTemplateVersion !== 1 && section.title.includes('PŘEDÁVACÍ PROTOKOL K VOZIDLU')) {
      children.push(signatureBlock(data));
    }
  });

  const doc = new Document({
    creator: 'SmlouvaHned.cz',
    title: meta.title,
    description: 'Editovatelná verze dokumentu vygenerovaného na SmlouvaHned.cz',
    styles: {
      default: {
        document: {
          run: { font: 'Aptos', size: BODY_SIZE, color: INK },
          paragraph: { spacing: { line: 300, after: 120 } },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: PAGE_MARGIN_TWIPS,
              right: PAGE_MARGIN_TWIPS,
              bottom: PAGE_MARGIN_TWIPS,
              left: PAGE_MARGIN_TWIPS,
            },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  textRun('SmlouvaHned.cz · strana ', { size: 18, color: MUTED }),
                  new TextRun({ children: [PageNumber.CURRENT], size: 18, color: MUTED }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  return Buffer.from(await Packer.toBuffer(doc));
}
