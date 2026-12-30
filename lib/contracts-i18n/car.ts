import { forceMajeureClause } from '../legal/force-majeure';
/**
 * Vehicle purchase agreement (kupní smlouva na vozidlo) — full EN and UA translations.
 *
 * Mirrors buildCarContractSections in lib/contracts.ts section by section and
 * paragraph by paragraph, including the vehicle-sale package annexes.
 * scripts/translation-parity-tests.ts enforces the alignment and completeness.
 * The Czech text remains the legally binding version.
 */
import type { ContractSection, StoredContractData } from '../contracts';
import { hasCheckoutAddon } from '../checkout-addons';
import { isCashOverLimit } from '../money';
import { normalizePackageVersion, PACKAGE_VERSION_WITH_FLAG_OUTPUTS } from '../packages';
import { amt, buildBilingualTranslations, dateIn, disputeClauseIn, todayIn, txt, type ParaPair } from './helpers';

function flags(d: StoredContractData) {
  const includeVehicleHandoverProtocol = Boolean(d.packageKey) || hasCheckoutAddon(d, 'handover_protocol');
  const includePackageAnnexes = d.packageKey === 'vehicle_sale'
    && normalizePackageVersion(d.packageVersion) >= PACKAGE_VERSION_WITH_FLAG_OUTPUTS;
  const cashOverLimit = d.paymentMethod === 'cash' && isCashOverLimit(d.priceAmount ?? d.purchasePrice);
  const hasEncumbrance = Boolean(d.isPledged || d.isInLeasing || d.hasThirdPartyRights);
  return { includeVehicleHandoverProtocol, includePackageAnnexes, cashOverLimit, hasEncumbrance };
}

const joinParts = (parts: string[], sep = ', ') => parts.filter(Boolean).join(sep);

/** Nezměněné české výchozí hodnoty z formuláře (app/auto/page.tsx); vlastní text uživatele zůstává beze změny. */
const FORM_DEFAULTS: Record<string, { en: string; ua: string }> = {
  'ČR': { en: 'Czech Republic', ua: 'Чеська Республіка' },
  'malý technický průkaz / osvědčení o registraci vozidla, servisní knížka, protokol STK': {
    en: 'vehicle registration certificate, service book, roadworthiness test (STK) report',
    ua: 'свідоцтво про реєстрацію транспортного засобу, сервісна книжка, протокол техогляду (STK)',
  },
};

function withTranslatedDefaults(d: StoredContractData, locale: 'en' | 'ua'): StoredContractData {
  const translate = (value: unknown) => FORM_DEFAULTS[String(value ?? '').trim()]?.[locale] ?? value;
  return { ...d, vehicleOrigin: translate(d.vehicleOrigin), documentsIncluded: translate(d.documentsIncluded) };
}

// ── EN ─────────────────────────────────────────────────────────────────────
function en(data: StoredContractData, hasPremium: boolean): ParaPair[] {
  const d = withTranslatedDefaults(data, 'en');
  const f = flags(d);
  const paymentText =
    d.paymentMethod === 'cash'
      ? f.cashOverLimit
        ? 'By bank transfer to the Seller’s account notified on signing the Agreement; the purchase price exceeds CZK 270,000 and therefore cannot be paid in cash (§ 4 of Act No. 254/2004 Coll., on the Limitation of Cash Payments).'
        : 'In cash on signing the Agreement, but no later than on physical handover of the vehicle. The parties acknowledge that a cash payment above CZK 270,000 is excluded under Act No. 254/2004 Coll.'
      : d.bankAccount
        ? `By bank transfer to the Seller's account no. ${txt(d.bankAccount)}${d.variableSymbol ? `, variable symbol: ${txt(d.variableSymbol)}` : ''}, within ${txt(d.paymentDueDays, '3')} working days of signing the Agreement.`
        : `By bank transfer to the Seller's account, the details of which will be provided to the Buyer on signing the Agreement, within ${txt(d.paymentDueDays, '3')} working days of signing.`;
  const ownershipTransfer = d.ownershipTransferMoment === 'payment'
    ? 'Ownership passes to the Buyer at the moment the purchase price is paid in full.'
    : 'Ownership passes to the Buyer at the moment of physical handover of the vehicle.';

  const premium: ParaPair[] = hasPremium ? [
    {
      title: 'VI. DETAILED CONDITION OF THE VEHICLE AND DOCUMENTS HANDED OVER',
      body: [
        (() => {
          const parts = joinParts([
            d.carColor ? `colour ${txt(d.carColor)}` : '',
            d.fuelType ? `fuel ${txt(d.fuelType)}` : '',
            d.engineCapacity ? `engine capacity ${txt(d.engineCapacity)} cc` : '',
            d.powerKW ? `power ${txt(d.powerKW)} kW` : '',
            d.techCardNumber ? `vehicle technical card (technický průkaz) no. ${txt(d.techCardNumber)}` : '',
          ]);
          return parts ? `Technical data of the vehicle: ${parts}.` : '';
        })(),
        (() => {
          const parts = joinParts([
            d.stkValidUntil ? `roadworthiness test (STK) valid until ${dateIn('en', d.stkValidUntil)}` : '',
            d.emissionsValidUntil ? `emissions test valid until ${dateIn('en', d.emissionsValidUntil)}` : '',
          ]);
          return parts ? `Validity of the technical and emissions inspection: ${parts}.` : '';
        })(),
        (() => {
          const parts = joinParts([
            d.previousOwnersCount ? `number of previous owners: ${txt(d.previousOwnersCount)}` : '',
            d.vehicleOrigin ? `origin of the vehicle: ${txt(d.vehicleOrigin)}` : '',
          ]);
          return parts ? `History of the vehicle — ${parts}.` : '';
        })(),
        `Service book / history: ${d.serviceHistory ? 'yes, handed over together with the vehicle' : 'not available'}.`,
        `Accident history: ${d.accidentHistory ? 'the vehicle has been in an accident; repairs as documented in the service records' : 'the Seller is not aware of any accidents or major bodywork repairs'}.`,
        d.equipmentIncluded ? `Equipment and accessories handed over: ${txt(d.equipmentIncluded)}.` : 'Equipment and accessories handed over: according to the actual condition at handover.',
        d.tiresInfo ? `Tyres: ${txt(d.tiresInfo)}.` : '',
        d.documentsIncluded ? `Documents handed over: ${txt(d.documentsIncluded)}.` : 'Documents handed over: vehicle registration certificate and the vehicle technical card, if one was issued.',
        d.keysCount ? `Number of keys handed over: ${txt(d.keysCount)}.` : '',
      ],
    },
    {
      title: 'VII. CONTRACTUAL PENALTIES AND LIABILITY FOR CONCEALED DEFECTS',
      body: [
        d.legalTemplateVersion === 1
          ? 'The Seller is liable to the Buyer for defects that the item had when the risk of damage passed to the Buyer, even if they become apparent only later. If the Seller is an entrepreneur and the Buyer a consumer, a defect that becomes apparent within two years of takeover may be claimed; for a used item the parties may shorten this period to as little as one year. For agreements concluded from 1 January 2027, this period is three years once a defect has been remedied by repair; if it was shortened for a used item, it is extended by one year upon the first repair (§ 2165(4) and § 2168(2) of the Civil Code). The mandatory rights of a consumer are not limited by this Agreement.'
          : 'The Seller is liable for defects present when the risk of damage passed to the Buyer, even if they become apparent only later. This Agreement does not restrict mandatory consumer rights.',
        d.hiddenDefectPenalty && Number(d.hiddenDefectPenalty) > 0
          ? `If the Seller knowingly conceals a defect of which the Seller did not give notice, the Seller shall pay the Buyer a contractual penalty of CZK ${amt(d.hiddenDefectPenalty)}. Payment of the penalty does not affect the right to compensation for damage or the rights arising from defects.`
          : 'If the Seller knowingly conceals a defect of which the Seller did not give notice, the Seller shall compensate the Buyer in full for the damage incurred, including the costs of remedying the defect; this does not affect the rights arising from defective performance under § 1914 et seq. of the Civil Code.',
        `Contractual penalty for the Buyer's delay in paying the purchase price: ${txt(d.buyerLatePenalty, '0.05')} % of the amount due for each day of delay.`,
        d.sellerLatePenalty && Number(d.sellerLatePenalty) > 0
          ? `Contractual penalty for the Seller's delay in handing over the vehicle after the agreed deadline: CZK ${amt(d.sellerLatePenalty)} for each day of delay.`
          : 'If the Seller is late in handing over the vehicle after the agreed deadline, the Buyer is entitled to claim compensation for damage (in particular the costs of substitute transport and of putting the vehicle into operation) in the amount demonstrably incurred.',
        `${f.hasEncumbrance ? 'With the exception of the rights and obligations stated in Art. IV, the Seller declares' : 'The Seller declares'} that, to the best of the Seller’s knowledge, the vehicle is not subject to enforcement proceedings, a lien or any other restriction on disposal. If this declaration proves untrue, the Buyer has the rights arising from defective performance (§ 1916(1) of the Civil Code) and the right to compensation for damage.`,
      ],
    },
    {
      title: 'VIII. INSURANCE EVENTS, DEBT-FREE STATUS AND PENALTIES RELATING TO THE REGISTRATION TRANSFER',
      body: [
        'The contracting parties mutually authorise each other to file the application for registration of the change of the vehicle owner. The authority recognises the authorisation only if the principal’s signature is officially certified, if the power of attorney is recorded in the information system of authorisations to represent, or if it is signed electronically in the manner stated in § 8(8) of Act No. 56/2001 Coll.; the parties shall therefore sign a separate power of attorney as needed. If one party does not provide the necessary cooperation within 10 working days, the other party may file the application alone under § 8a(1) of the same Act.',
        'If the Seller fails without serious reason to appear for the transfer of ownership within the period under Art. V, the Seller shall pay the Buyer a contractual penalty of CZK 200 for each day of delay and reimburse the costs reasonably incurred in asserting the Buyer’s rights.',
        'The Buyer shall take out motor third-party liability insurance before the application for registration of the change of owner is filed and before the vehicle is first used. The Seller shall notify the Seller’s insurer of the change of ownership without undue delay (§ 24(2) of Act No. 30/2024 Coll.); the parties shall ensure that the vehicle is not left uninsured.',
        `${f.hasEncumbrance ? 'With the exception of the rights and obligations stated in Art. IV, the Seller declares' : 'The Seller declares'} that the vehicle is not encumbered by any unsettled obligation towards a leasing company, bank or other third party arising from earlier financing of the vehicle.`,
        'The Seller further declares that, as of the date of signing this Agreement, the Seller is not aware of any pending or unsettled insurance events relating to the vehicle.',
        d.declarationPenalty && Number(d.declarationPenalty) > 0
          ? `If the above declarations prove untrue, the Seller shall pay the Buyer the damage demonstrably incurred and a contractual penalty of CZK ${amt(d.declarationPenalty)}.`
          : 'If the above declarations prove untrue, the Seller shall pay the Buyer the damage demonstrably incurred, including the costs reasonably incurred in asserting the Buyer’s rights.',
      ],
    },
  ] : [];

  const sections: ParaPair[] = [
    {
      title: 'PREAMBLE',
      body: [
        'This purchase agreement (the "Agreement") is concluded under § 2079 et seq. of Act No. 89/2012 Coll., the Civil Code, as amended (the "Civil Code").',
        `Date of conclusion of the Agreement: ${d.contractDate ? dateIn('en', d.contractDate) : todayIn('en')}`,
      ],
    },
    {
      title: 'I. CONTRACTING PARTIES',
      body: [
        `Seller: ${txt(d.sellerName)}, date of birth / Company ID: ${txt(d.sellerId)}, residence / registered office: ${txt(d.sellerAddress)}`,
        d.sellerOP ? `Seller's identity card no.: ${txt(d.sellerOP)}` : '',
        d.sellerEmail ? `Seller's e-mail: ${txt(d.sellerEmail)}` : '',
        d.sellerPhone ? `Seller's phone: ${txt(d.sellerPhone)}` : '',
        `Buyer: ${txt(d.buyerName)}, date of birth / Company ID: ${txt(d.buyerId)}, residence / registered office: ${txt(d.buyerAddress)}`,
        d.buyerOP ? `Buyer's identity card no.: ${txt(d.buyerOP)}` : '',
        d.buyerEmail ? `Buyer's e-mail: ${txt(d.buyerEmail)}` : '',
        d.buyerPhone ? `Buyer's phone: ${txt(d.buyerPhone)}` : '',
      ],
    },
    {
      title: 'II. SUBJECT OF THE PURCHASE',
      body: [
        `The subject of the purchase is a motor vehicle of the make ${txt(d.carMake)}${d.carModel ? `, model ${txt(d.carModel)}` : ''}.`,
        joinParts([
          d.carVIN ? `VIN (body number): ${txt(d.carVIN)}` : '',
          d.carPlate ? `registration plate: ${txt(d.carPlate)}` : '',
        ]),
        (() => {
          const parts = joinParts([
            d.carMileage ? `Odometer reading on the date of signing: ${amt(d.carMileage)} km` : '',
            d.carYear ? `year of manufacture: ${txt(d.carYear)}` : '',
          ], '. ');
          return parts ? `${parts}.` : '';
        })(),
        d.carFirstRegistration ? `Date of first registration: ${dateIn('en', d.carFirstRegistration)}.` : '',
      ],
    },
    {
      title: 'III. PURCHASE PRICE, PAYMENT AND TRANSFER OF OWNERSHIP',
      body: [
        `The purchase price of the vehicle is agreed at CZK ${amt(d.priceAmount ?? d.purchasePrice)}${d.priceWords ? ` (in words: ${d.priceWords})` : ''}.`,
        `Method of payment: ${paymentText}`,
        ...(d.legalTemplateVersion !== 1 && d.paymentMethod === 'cash' && !f.cashOverLimit
          ? ['The CZK 270,000 limit covers all payments from the same payer to the same recipient in one calendar day. Foreign currency is converted at the Czech National Bank rate on the payment date (§ 4 of Act No. 254/2004 Coll.). From 10 July 2027, traders in goods and service providers must also observe a limit of 10,000 EUR or its equivalent for one or more apparently linked operations. This EU limit excludes payments between individuals acting outside their professional activities (Article 80 of Regulation (EU) 2024/1624). If either applicable limit is exceeded, payment is by transfer to the recipient’s account.'] : []),
        ownershipTransfer,
        d.handoverDate ? `Agreed date of physical handover of the vehicle: ${dateIn('en', d.handoverDate)}.` : '',
        d.handoverPlace ? `Place of handover: ${txt(d.handoverPlace)}.` : '',
      ],
    },
    {
      title: 'IV. TECHNICAL CONDITION, SELLER’S DECLARATIONS AND WARRANTIES',
      body: [
        (() => {
          if (d.buyerInspectedVehicle === false) {
            return 'The Buyer acknowledges that the Buyer did not have the opportunity to become fully acquainted with the technical condition of the vehicle before signing the Agreement; this fact was taken into account when agreeing the purchase price.';
          }
          const details: string[] = ['The Buyer confirms having duly become acquainted with the technical condition of the vehicle before signing the Agreement'];
          if (d.testDriveCompleted) details.push('having taken a test drive');
          if (d.mechanicInspectionOffered) details.push('and having had the opportunity to have the vehicle checked by the Buyer’s own mechanic or by diagnostics');
          return `${details.join(', ')}; the Buyer accepts the vehicle in this condition (§ 2103 of the Civil Code).`;
        })(),
        `The Seller declares that the Seller is aware of the following defects and limitations of the vehicle: ${txt(d.knownDefects, 'No apparent defects beyond ordinary wear and tear corresponding to the age and mileage')}.`,
        d.odometerGuaranteed === false
          ? 'The Seller expressly does not guarantee the correctness of the odometer reading.'
          : 'The Seller declares that the odometer reading corresponds to the best of the Seller’s knowledge and has not been tampered with.',
        d.isPledged
          ? 'The Seller states that the vehicle IS SUBJECT to a lien — the details are agreed separately or form part of the annexes.'
          : 'The Seller declares that the vehicle IS NOT subject to any lien.',
        d.isInLeasing
          ? 'The Seller states that the vehicle IS SUBJECT to a lease or another obligation towards a financial institution — details agreed separately.'
          : 'The Seller declares that the vehicle IS NOT subject to a lease or any other obligation towards a financial institution.',
        d.hasThirdPartyRights
          ? 'The vehicle IS ENCUMBERED by rights of third parties — details agreed separately.'
          : f.hasEncumbrance
            ? 'The Seller declares that, apart from the rights and obligations stated above, the vehicle IS NOT encumbered by any other rights of third parties.'
            : 'The Seller declares that the vehicle IS NOT encumbered by any rights of third parties.',
        ...(d.legalTemplateVersion !== 1
          ? ['If a trader sells to a consumer, the Buyer may claim defects that appear within two years of takeover. For used goods the parties can agree to shorten this period to as little as one year. For agreements concluded from 1 January 2027, once a defect is remedied by repair the period is three years from takeover. For used goods with an agreed shorter period, the first repair extends that period by one year (§ 2165 and § 2168 of the Civil Code). When the consumer makes a claim, the Seller must explain this extension in case of repair (§ 19 of Act No. 634/1992 Coll.).'] : []),
        ...(d.legalTemplateVersion !== 1 && d.strictWarranties
          ? ['A trader offering a quality warranty to a consumer must supply a written warranty certificate no later than takeover (§ 2174a of the Civil Code). The warranty does not affect the Buyer’s statutory right to a free remedy from the Seller.'] : []),
        d.strictWarranties
          ? 'The Seller provides a quality warranty for 6 months from handover: the Seller undertakes that, with ordinary use, the vehicle will retain the characteristics stated in this Agreement for this period and will remedy free of charge any defect that becomes apparent during it; if repair is not possible, the Seller will provide a reasonable reduction of the purchase price. The warranty does not cover ordinary wear and tear, defects stated in this Agreement or damage caused after handover. The statutory rights arising from defective performance are not affected (§ 2113 et seq. of the Civil Code).'
          : 'The vehicle is sold as used, in a condition corresponding to its age, previous use and mileage. The Seller provides no contractual quality warranty beyond the statutory framework and is liable only for defects to the extent laid down by law and by this Agreement.',
      ],
    },
    {
      title: 'V. OBLIGATIONS AFTER HANDOVER AND REGISTRATION TRANSFER OF THE VEHICLE',
      body: [
        'The contracting parties shall, without delay and no later than 10 working days after ownership passes, file an application for registration of the change of the vehicle owner with the competent municipal office of a municipality with extended powers (§ 8(2) of Act No. 56/2001 Coll.).',
        'For the change of owner to be registered, the conditions of § 10(1) of Act No. 56/2001 Coll. must be met, in particular a valid registration inspection (evidenční kontrola) and motor third-party liability insurance. Before filing the application, the parties shall agree who will arrange and pay for the registration inspection, if it is needed.',
        'The Seller shall hand over to the Buyer all documents relating to the vehicle, the keys and the equipment as listed in this Agreement.',
        'The Seller’s insurance contracts do not pass to the Buyer. The Buyer shall arrange the Buyer’s own motor third-party liability insurance without any gap in cover, before the application for registration of the change of owner is filed and before the vehicle is first used; the Seller shall notify the Seller’s insurer of the change of ownership without undue delay. Comprehensive (collision) insurance is optional.',
        'After takeover, the Buyer shall carry out a reasonable inspection and notify the Seller of apparent defects without undue delay (§ 2104 and § 2112 of the Civil Code). If the Buyer is a consumer, this provision does not shorten the statutory period for claiming defects or any other mandatory consumer rights.',
      ],
    },
    ...premium,
    {
      title: `${hasPremium ? 'IX' : 'VI'}. FINAL PROVISIONS`,
      body: [
        'This Agreement is governed by the law of the Czech Republic, in particular Act No. 89/2012 Coll., the Civil Code, as amended.',
        disputeClauseIn('en', d),
        'The Agreement is executed in two counterparts; the Seller and the Buyer each receive one counterpart.',
        'All amendments to the Agreement are valid only in the form of written, numbered and signed addenda.',
        'The invalidity of any individual provision of the Agreement does not affect the validity of the other provisions.',
        forceMajeureClause(d.legalTemplateVersion, 'en'),
      ],
    },
    { title: `${hasPremium ? 'X' : 'VII'}. SIGNATURES`, body: [] },
  ];

  if (f.includeVehicleHandoverProtocol) {
    sections.push({
      title: 'ANNEX NO. 1 – VEHICLE HANDOVER PROTOCOL',
      body: [
        `The Seller hands over the vehicle to the Buyer: ${txt(d.carMake)} ${txt(d.carModel)}.`,
        `VIN: ${txt(d.carVIN)}.`,
        d.carPlate ? `Registration plate: ${txt(d.carPlate)}.` : '',
        d.carMileage ? `Odometer reading at handover: ${amt(d.carMileage)} km.` : '',
        d.handoverDate ? `Date of handover: ${dateIn('en', d.handoverDate)}.` : '',
        d.handoverPlace ? `Place of handover: ${txt(d.handoverPlace)}.` : '',
        `Keys and documents handed over: ${txt(d.keysAndDocs, 'the vehicle keys and the available vehicle documents')}.`,
        `Defects found at handover: ${txt(d.knownDefects, 'no apparent defects beyond ordinary wear and tear')}.`,
        'The contracting parties confirm that the vehicle, the keys and the documents were handed over in the condition stated above.',
      ],
    });
  }

  if (f.includePackageAnnexes) {
    sections.push({
      title: 'ANNEX NO. 2 – POWER OF ATTORNEY FOR REGISTRATION OF THE CHANGE OF VEHICLE OWNER',
      body: [
        'Principal (the party not filing the application in person): [ ] Seller  [ ] Buyer — tick who grants the authorisation.',
        `Seller: ${txt(d.sellerName)}, date of birth / Company ID: ${txt(d.sellerId)}, residence / registered office: ${txt(d.sellerAddress)}`,
        `Buyer: ${txt(d.buyerName)}, date of birth / Company ID: ${txt(d.buyerId)}, residence / registered office: ${txt(d.buyerAddress)}`,
        `Vehicle: ${txt(d.carMake)} ${txt(d.carModel)}, VIN: ${txt(d.carVIN)}${d.carPlate ? `, registration plate: ${txt(d.carPlate)}` : ''}.`,
        'The Principal hereby authorises the other contracting party named above to represent the Principal in the proceedings for registration of the change of owner of a road vehicle under § 8 et seq. of Act No. 56/2001 Coll., on the Conditions for the Operation of Vehicles on Roads, in particular to file the application, supplement documents, collect documents and perform other acts connected with this registration.',
        'The authorisation is granted only for the transfer of the vehicle identified above under the attached purchase agreement and expires upon registration of the change of owner or upon written revocation by the Principal.',
        'The Agent accepts the authorisation.',
        'Under § 441(2) of the Civil Code, a power of attorney must be in the form required for the legal act for which it is granted. The Principal’s signature on this power of attorney must be officially certified (§ 8(8) of Act No. 56/2001 Coll.); certification is carried out by a notary, a Czech POINT or a municipal office. Certification is not needed if the power of attorney is recorded in the information system of authorisations to represent or is signed electronically in a manner that has the effect of a handwritten signature vis-à-vis the state.',
        'The application for registration of the change of owner must be filed within 10 working days after ownership passes (§ 8(2) of Act No. 56/2001 Coll.).',
        'In ................................ on ................................',
        'Principal’s signature: ................................  Agent’s signature: ................................',
      ],
    });
    sections.push({
      title: 'ANNEX NO. 3 – CHECKLIST FOR HANDOVER OF THE VEHICLE AND DOCUMENTS',
      body: [
        '[ ] The identity of the other party was verified against an identity document and the details match the Agreement.',
        '[ ] The VIN on the vehicle matches the VIN stated in the Agreement and in the vehicle registration certificate.',
        '[ ] The odometer reading at handover was recorded in the handover protocol.',
        '[ ] The vehicle registration certificate and the vehicle technical card, if one was issued, were handed over.',
        '[ ] All vehicle keys, including spare keys, and any remote controls were handed over.',
        '[ ] The service book, service records and other documentation were handed over, if available.',
        '[ ] The validity of the technical inspection and emissions test was checked.',
        '[ ] The validity of the registration inspection (evidenční kontrola) needed to register the change of owner was checked.',
        '[ ] It was checked whether the vehicle is subject to a lien, lease, security transfer of title or enforcement proceedings.',
        '[ ] The purchase price was paid in the agreed manner and the payment can be evidenced.',
        '[ ] The application for registration of the change of owner was filed within 10 working days after ownership passed.',
        '[ ] The Buyer has motor third-party liability insurance in place; the Seller has notified the Seller’s insurer of the change of ownership.',
        '[ ] Both parties have a signed counterpart of the Agreement and of the handover protocol.',
        'Check carried out by: ................................  Date: ................................  Signature: ................................',
      ],
    });
  }
  return sections;
}

// ── UA ─────────────────────────────────────────────────────────────────────
function ua(data: StoredContractData, hasPremium: boolean): ParaPair[] {
  const d = withTranslatedDefaults(data, 'ua');
  const f = flags(d);
  const paymentText =
    d.paymentMethod === 'cash'
      ? f.cashOverLimit
        ? 'Безготівковим переказом на рахунок продавця, повідомлений під час підписання Договору; купівельна ціна перевищує 270 000 крон, тому її не можна сплатити готівкою (§ 4 Закону № 254/2004 Sb., про обмеження готівкових платежів).'
        : 'Готівкою під час підписання Договору, але не пізніше фактичної передачі транспортного засобу. Сторони беруть до відома, що оплата готівкою понад 270 000 крон відповідно до Закону № 254/2004 Sb. виключена.'
      : d.bankAccount
        ? `Банківським переказом на рахунок продавця № ${txt(d.bankAccount)}${d.variableSymbol ? `, варіабельний символ: ${txt(d.variableSymbol)}` : ''}, протягом ${txt(d.paymentDueDays, '3')} робочих днів з дня підписання Договору.`
        : `Банківським переказом на рахунок продавця, реквізити якого буде повідомлено покупцю під час підписання Договору, протягом ${txt(d.paymentDueDays, '3')} робочих днів з дня підписання.`;
  const ownershipTransfer = d.ownershipTransferMoment === 'payment'
    ? 'Право власності переходить до покупця в момент повної сплати купівельної ціни.'
    : 'Право власності переходить до покупця в момент фактичної передачі транспортного засобу.';

  const premium: ParaPair[] = hasPremium ? [
    {
      title: 'VI. ДЕТАЛЬНИЙ СТАН ТРАНСПОРТНОГО ЗАСОБУ ТА ПЕРЕДАНІ ДОКУМЕНТИ',
      body: [
        (() => {
          const parts = joinParts([
            d.carColor ? `колір ${txt(d.carColor)}` : '',
            d.fuelType ? `пальне ${txt(d.fuelType)}` : '',
            d.engineCapacity ? `об’єм двигуна ${txt(d.engineCapacity)} см³` : '',
            d.powerKW ? `потужність ${txt(d.powerKW)} кВт` : '',
            d.techCardNumber ? `номер технічного паспорта ${txt(d.techCardNumber)}` : '',
          ]);
          return parts ? `Технічні дані транспортного засобу: ${parts}.` : '';
        })(),
        (() => {
          const parts = joinParts([
            d.stkValidUntil ? `технічний огляд (STK) дійсний до ${dateIn('ua', d.stkValidUntil)}` : '',
            d.emissionsValidUntil ? `контроль викидів дійсний до ${dateIn('ua', d.emissionsValidUntil)}` : '',
          ]);
          return parts ? `Чинність технічного огляду та контролю викидів: ${parts}.` : '';
        })(),
        (() => {
          const parts = joinParts([
            d.previousOwnersCount ? `кількість попередніх власників: ${txt(d.previousOwnersCount)}` : '',
            d.vehicleOrigin ? `походження транспортного засобу: ${txt(d.vehicleOrigin)}` : '',
          ]);
          return parts ? `Історія транспортного засобу — ${parts}.` : '';
        })(),
        `Сервісна книжка / історія обслуговування: ${d.serviceHistory ? 'так, передається разом із транспортним засобом' : 'відсутня'}.`,
        `Історія ДТП: ${d.accidentHistory ? 'транспортний засіб був учасником ДТП, ремонт — згідно із сервісною документацією' : 'продавцю не відомі жодні ДТП чи серйозні кузовні ремонти'}.`,
        d.equipmentIncluded ? `Передане оснащення та приладдя: ${txt(d.equipmentIncluded)}.` : 'Передане оснащення та приладдя: відповідно до фактичного стану на момент передачі.',
        d.tiresInfo ? `Шини: ${txt(d.tiresInfo)}.` : '',
        d.documentsIncluded ? `Передані документи: ${txt(d.documentsIncluded)}.` : 'Передані документи: свідоцтво про реєстрацію транспортного засобу та технічний паспорт, якщо його було видано.',
        d.keysCount ? `Кількість переданих ключів: ${txt(d.keysCount)}.` : '',
      ],
    },
    {
      title: 'VII. ДОГОВІРНІ ШТРАФИ ТА ВІДПОВІДАЛЬНІСТЬ ЗА ПРИХОВАНІ ДЕФЕКТИ',
      body: [
        d.legalTemplateVersion === 1
          ? 'Продавець відповідає перед покупцем за дефекти, які річ мала в момент переходу ризику випадкового пошкодження до покупця, навіть якщо вони проявляться пізніше. Якщо продавець є підприємцем, а покупець — споживачем, можна заявити про дефект, що проявився протягом двох років після прийняття; для вживаної речі сторони можуть скоротити цей строк до одного року. Для договорів, укладених з 1 січня 2027 року, після усунення дефекту ремонтом цей строк становить три роки; якщо для вживаної речі його було скорочено, при першому ремонті він продовжується на один рік (§ 2165 ч. 4 і § 2168 ч. 2 ЦК). Цей Договір не обмежує імперативних прав споживача.'
          : 'Продавець відповідає за дефекти, які існували в момент переходу ризику пошкодження до покупця, навіть якщо вони проявилися пізніше. Цей договір не обмежує обов’язкових прав споживача.',
        d.hiddenDefectPenalty && Number(d.hiddenDefectPenalty) > 0
          ? `Якщо продавець свідомо приховає дефект, про який не повідомив, він зобов’язаний сплатити покупцю договірний штраф у розмірі ${amt(d.hiddenDefectPenalty)} крон. Сплата штрафу не зачіпає права на відшкодування шкоди та прав, що випливають з дефектів.`
          : 'Якщо продавець свідомо приховає дефект, про який не повідомив, він зобов’язаний відшкодувати покупцю завдану шкоду в повному обсязі, включно з витратами на усунення дефекту; це не зачіпає прав, що випливають з неналежного виконання відповідно до § 1914 і наступних ЦК.',
        `Договірний штраф за прострочення покупцем сплати купівельної ціни: ${txt(d.buyerLatePenalty, '0,05')} % від заборгованої суми за кожен день прострочення.`,
        d.sellerLatePenalty && Number(d.sellerLatePenalty) > 0
          ? `Договірний штраф за прострочення продавцем передачі транспортного засобу після погодженого строку: ${amt(d.sellerLatePenalty)} крон за кожен день прострочення.`
          : 'У разі прострочення продавцем передачі транспортного засобу після погодженого строку покупець має право вимагати відшкодування шкоди (зокрема витрат на заміщувальний транспорт і введення транспортного засобу в експлуатацію) в доведеному розмірі.',
        `${f.hasEncumbrance ? 'За винятком прав і зобов’язань, зазначених у ст. IV, продавець заявляє' : 'Продавець заявляє'}, що, наскільки йому відомо, транспортний засіб не є предметом виконавчого провадження, застави чи іншого обмеження розпорядження. Якщо ця заява виявиться неправдивою, покупець має права, що випливають з неналежного виконання (§ 1916 ч. 1 ЦК), і право на відшкодування шкоди.`,
      ],
    },
    {
      title: 'VIII. СТРАХОВІ ВИПАДКИ, ВІДСУТНІСТЬ БОРГІВ ТА САНКЦІЇ ПРИ ПЕРЕРЕЄСТРАЦІЇ',
      body: [
        'Сторони договору взаємно уповноважують одна одну подати заяву про внесення зміни власника транспортного засобу. Орган визнає повноваження, лише якщо підпис довірителя офіційно засвідчено, якщо довіреність внесено до інформаційної системи повноважень на представництво або якщо її підписано електронно у спосіб, зазначений у § 8 ч. 8 Закону № 56/2001 Sb.; тому сторони за потреби підпишуть окрему довіреність. Якщо одна зі сторін не надасть необхідного сприяння протягом 10 робочих днів, інша сторона може подати заяву самостійно відповідно до § 8a ч. 1 того самого Закону.',
        'Якщо продавець без поважної причини не з’явиться для переоформлення права власності у строк відповідно до ст. V, він зобов’язаний сплатити покупцю договірний штраф у розмірі 200 крон за кожен день прострочення та відшкодувати доцільно понесені витрати, пов’язані зі здійсненням прав.',
        'Покупець укладе договір страхування цивільної відповідальності до подання заяви про внесення зміни власника та до першого використання транспортного засобу. Продавець без зайвої затримки повідомить свою страхову компанію про зміну власника (§ 24 ч. 2 Закону № 30/2024 Sb.); сторони дбають про те, щоб транспортний засіб не залишився без страхування.',
        `${f.hasEncumbrance ? 'За винятком прав і зобов’язань, зазначених у ст. IV, продавець заявляє' : 'Продавець заявляє'}, що транспортний засіб не обтяжений жодним неврегульованим зобов’язанням перед лізинговою компанією, банком чи іншою третьою особою, що випливає з попереднього фінансування транспортного засобу.`,
        'Продавець також заявляє, що станом на день підписання цього Договору йому не відомі жодні триваючі чи неврегульовані страхові випадки щодо транспортного засобу.',
        d.declarationPenalty && Number(d.declarationPenalty) > 0
          ? `У разі неправдивості наведених вище заяв продавець зобов’язаний відшкодувати покупцю доведено завдану шкоду та сплатити договірний штраф у розмірі ${amt(d.declarationPenalty)} крон.`
          : 'У разі неправдивості наведених вище заяв продавець зобов’язаний відшкодувати покупцю доведено завдану шкоду, включно з доцільно понесеними витратами на здійснення прав.',
      ],
    },
  ] : [];

  const sections: ParaPair[] = [
    {
      title: 'ПРЕАМБУЛА',
      body: [
        'Цей договір купівлі-продажу (далі — «Договір») укладається відповідно до § 2079 і наступних Закону № 89/2012 Sb., Цивільний кодекс, з наступними змінами (далі — «ЦК»).',
        `Дата укладення Договору: ${d.contractDate ? dateIn('ua', d.contractDate) : todayIn('ua')}`,
      ],
    },
    {
      title: 'I. СТОРОНИ ДОГОВОРУ',
      body: [
        `Продавець: ${txt(d.sellerName)}, дата народження / IČO: ${txt(d.sellerId)}, місце проживання / місцезнаходження: ${txt(d.sellerAddress)}`,
        d.sellerOP ? `Номер посвідчення особи продавця: ${txt(d.sellerOP)}` : '',
        d.sellerEmail ? `E-mail продавця: ${txt(d.sellerEmail)}` : '',
        d.sellerPhone ? `Телефон продавця: ${txt(d.sellerPhone)}` : '',
        `Покупець: ${txt(d.buyerName)}, дата народження / IČO: ${txt(d.buyerId)}, місце проживання / місцезнаходження: ${txt(d.buyerAddress)}`,
        d.buyerOP ? `Номер посвідчення особи покупця: ${txt(d.buyerOP)}` : '',
        d.buyerEmail ? `E-mail покупця: ${txt(d.buyerEmail)}` : '',
        d.buyerPhone ? `Телефон покупця: ${txt(d.buyerPhone)}` : '',
      ],
    },
    {
      title: 'II. ПРЕДМЕТ КУПІВЛІ',
      body: [
        `Предметом купівлі є механічний транспортний засіб марки ${txt(d.carMake)}${d.carModel ? `, модель ${txt(d.carModel)}` : ''}.`,
        joinParts([
          d.carVIN ? `VIN (номер кузова): ${txt(d.carVIN)}` : '',
          d.carPlate ? `номерний знак: ${txt(d.carPlate)}` : '',
        ]),
        (() => {
          const parts = joinParts([
            d.carMileage ? `Показання одометра на день підписання: ${amt(d.carMileage)} км` : '',
            d.carYear ? `рік випуску: ${txt(d.carYear)}` : '',
          ], '. ');
          return parts ? `${parts}.` : '';
        })(),
        d.carFirstRegistration ? `Дата першої реєстрації: ${dateIn('ua', d.carFirstRegistration)}.` : '',
      ],
    },
    {
      title: 'III. КУПІВЕЛЬНА ЦІНА, ОПЛАТА ТА ПЕРЕХІД ПРАВА ВЛАСНОСТІ',
      body: [
        `Купівельну ціну транспортного засобу погоджено в розмірі ${amt(d.priceAmount ?? d.purchasePrice)} крон${d.priceWords ? ` (прописом: ${d.priceWords})` : ''}.`,
        `Спосіб оплати: ${paymentText}`,
        ...(d.legalTemplateVersion !== 1 && d.paymentMethod === 'cash' && !f.cashOverLimit
          ? ['Для ліміту 270 000 крон підсумовують платежі одного платника одному отримувачу за календарний день. Іноземну валюту перераховують за курсом Чеського національного банку на день платежу (§ 4 Закону № 254/2004 Sb.). З 10 липня 2027 року для торговців товарами й надавачів послуг діє також ліміт 10 000 євро або еквівалент за одну чи кілька явно пов’язаних операцій. Ліміт ЄС не поширюється на платежі між фізичними особами поза межами їхньої професійної діяльності (ст. 80 Регламенту ЄС 2024/1624). Якщо перевищено будь-який застосовний ліміт, оплата здійснюється переказом на рахунок отримувача.'] : []),
        ownershipTransfer,
        d.handoverDate ? `Погоджена дата фактичної передачі транспортного засобу: ${dateIn('ua', d.handoverDate)}.` : '',
        d.handoverPlace ? `Місце передачі: ${txt(d.handoverPlace)}.` : '',
      ],
    },
    {
      title: 'IV. ТЕХНІЧНИЙ СТАН, ЗАЯВИ ПРОДАВЦЯ ТА ГАРАНТІЇ',
      body: [
        (() => {
          if (d.buyerInspectedVehicle === false) {
            return 'Покупець бере до відома, що не мав можливості в повному обсязі ознайомитися з технічним станом транспортного засобу до підписання Договору; цю обставину було враховано під час погодження купівельної ціни.';
          }
          const details: string[] = ['Покупець підтверджує, що до підписання Договору належним чином ознайомився з технічним станом транспортного засобу'];
          if (d.testDriveCompleted) details.push('здійснив тест-драйв');
          if (d.mechanicInspectionOffered) details.push('мав можливість доручити перевірку транспортного засобу власному механіку або діагностиці');
          return `${details.join(', ')}; він приймає транспортний засіб у цьому стані (§ 2103 ЦК).`;
        })(),
        `Продавець заявляє, що йому відомі такі дефекти та обмеження транспортного засобу: ${txt(d.knownDefects, 'Жодних очевидних дефектів понад звичайне зношення, що відповідає віку та пробігу')}.`,
        d.odometerGuaranteed === false
          ? 'Продавець прямо не гарантує правильність показань одометра.'
          : 'Продавець заявляє, що показання одометра, наскільки йому відомо, є правильними і не були неправомірно змінені.',
        d.isPledged
          ? 'Продавець зазначає, що транспортний засіб Є предметом застави — подробиці погоджено окремо або вони є частиною додатків.'
          : 'Продавець заявляє, що транспортний засіб НЕ є предметом жодної застави.',
        d.isInLeasing
          ? 'Продавець зазначає, що транспортний засіб Є предметом лізингу чи іншого зобов’язання перед фінансовою установою — подробиці погоджено окремо.'
          : 'Продавець заявляє, що транспортний засіб НЕ є предметом лізингу чи іншого зобов’язання перед фінансовою установою.',
        d.hasThirdPartyRights
          ? 'Транспортний засіб ОБТЯЖЕНИЙ правами третіх осіб — подробиці погоджено окремо.'
          : f.hasEncumbrance
            ? 'Продавець заявляє, що, крім зазначених вище прав і зобов’язань, транспортний засіб НЕ обтяжений жодними іншими правами третіх осіб.'
            : 'Продавець заявляє, що транспортний засіб НЕ обтяжений жодними правами третіх осіб.',
        ...(d.legalTemplateVersion !== 1
          ? ['Якщо підприємець продає товар споживачеві, покупець може заявити про дефект, що проявився протягом двох років від прийняття товару. Для вживаної речі сторони можуть скоротити цей строк до одного року. Для договорів, укладених з 1 січня 2027 року, після усунення дефекту ремонтом строк становить три роки від прийняття. Для вживаної речі з погодженим коротшим строком його продовжують на один рік після першого ремонту (§ 2165 і § 2168 ЦК). Під час подання рекламації продавець попереджає споживача про продовження строку в разі ремонту (§ 19 Закону № 634/1992 Sb.).'] : []),
        ...(d.legalTemplateVersion !== 1 && d.strictWarranties
          ? ['Підприємець, який надає споживачеві гарантію якості, видає йому гарантійний талон у текстовій формі не пізніше прийняття товару (§ 2174a ЦК). Гарантія не впливає на законне право покупця на безоплатне усунення недоліків продавцем.'] : []),
        d.strictWarranties
          ? 'Продавець надає гарантію якості строком 6 місяців з дня передачі: він зобов’язується, що за звичайного використання транспортний засіб протягом цього строку збереже властивості, зазначені в цьому Договорі, а дефект, який проявиться в цей строк, безкоштовно усуне ремонтом; якщо ремонт неможливий, надасть розумну знижку з купівельної ціни. Гарантія не поширюється на звичайне зношення, на дефекти, зазначені в цьому Договорі, та на пошкодження, завдані після передачі. Права, що випливають з неналежного виконання за законом, не зачіпаються (§ 2113 і наступні ЦК).'
          : 'Транспортний засіб продається як вживаний, у стані, що відповідає його віку, попередньому використанню та пробігу. Продавець не надає договірної гарантії якості понад межі, встановлені законом, і відповідає лише за дефекти в обсязі, встановленому правовими нормами та цим Договором.',
      ],
    },
    {
      title: 'V. ОБОВ’ЯЗКИ ПІСЛЯ ПЕРЕДАЧІ ТА ПЕРЕРЕЄСТРАЦІЯ ТРАНСПОРТНОГО ЗАСОБУ',
      body: [
        'Сторони договору зобов’язані негайно, не пізніше ніж протягом 10 робочих днів з дня переходу права власності, подати заяву про внесення зміни власника транспортного засобу до компетентного муніципального органу муніципалітету з розширеними повноваженнями (§ 8 ч. 2 Закону № 56/2001 Sb.).',
        'Для внесення зміни власника необхідно виконати умови § 10 ч. 1 Закону № 56/2001 Sb., зокрема мати чинний реєстраційний контроль (evidenční kontrola) і страхування цивільної відповідальності. До подання заяви сторони домовляться, хто забезпечить і оплатить реєстраційний контроль, якщо він потрібен.',
        'Продавець зобов’язаний передати покупцю всі документи на транспортний засіб, ключі та оснащення згідно з переліком у цьому Договорі.',
        'Договори страхування продавця до покупця не переходять. Покупець забезпечить власне страхування цивільної відповідальності без перерви в покритті, до подання заяви про внесення зміни власника та до першого використання транспортного засобу; продавець без зайвої затримки повідомить свою страхову компанію про зміну власника. Страхування КАСКО є добровільним.',
        'Після прийняття покупець проведе розумний огляд і без зайвої затримки повідомить продавця про очевидні дефекти (§ 2104 і § 2112 ЦК). Якщо покупець є споживачем, це положення не скорочує встановленого законом строку для заявлення про дефект та інших імперативних прав споживача.',
      ],
    },
    ...premium,
    {
      title: `${hasPremium ? 'IX' : 'VI'}. ПРИКІНЦЕВІ ПОЛОЖЕННЯ`,
      body: [
        'Цей Договір регулюється правом Чеської Республіки, зокрема Законом № 89/2012 Sb., Цивільний кодекс, з наступними змінами.',
        disputeClauseIn('ua', d),
        'Договір складено у двох однакових примірниках; продавець і покупець отримують по одному примірнику.',
        'Усі зміни Договору дійсні лише у формі письмових, пронумерованих і підписаних додаткових угод.',
        'Недійсність окремого положення Договору не впливає на дійсність інших положень.',
        forceMajeureClause(d.legalTemplateVersion, 'ua'),
      ],
    },
    { title: `${hasPremium ? 'X' : 'VII'}. ПІДПИСИ`, body: [] },
  ];

  if (f.includeVehicleHandoverProtocol) {
    sections.push({
      title: 'ДОДАТОК № 1 – АКТ ПРИЙМАННЯ-ПЕРЕДАЧІ ТРАНСПОРТНОГО ЗАСОБУ',
      body: [
        `Продавець передає покупцю транспортний засіб: ${txt(d.carMake)} ${txt(d.carModel)}.`,
        `VIN: ${txt(d.carVIN)}.`,
        d.carPlate ? `Номерний знак: ${txt(d.carPlate)}.` : '',
        d.carMileage ? `Показання одометра при передачі: ${amt(d.carMileage)} км.` : '',
        d.handoverDate ? `Дата передачі: ${dateIn('ua', d.handoverDate)}.` : '',
        d.handoverPlace ? `Місце передачі: ${txt(d.handoverPlace)}.` : '',
        `Передані ключі та документи: ${txt(d.keysAndDocs, 'ключі від транспортного засобу та наявні документи на нього')}.`,
        `Дефекти, виявлені при передачі: ${txt(d.knownDefects, 'без очевидних дефектів понад звичайне зношення')}.`,
        'Сторони договору підтверджують, що транспортний засіб, ключі та документи було передано у зазначеному вище стані.',
      ],
    });
  }

  if (f.includePackageAnnexes) {
    sections.push({
      title: 'ДОДАТОК № 2 – ДОВІРЕНІСТЬ НА ВНЕСЕННЯ ЗМІНИ ВЛАСНИКА ТРАНСПОРТНОГО ЗАСОБУ',
      body: [
        'Довіритель (сторона, яка не подає заяву особисто): [ ] продавець  [ ] покупець — позначте, хто надає повноваження.',
        `Продавець: ${txt(d.sellerName)}, дата народження / IČO: ${txt(d.sellerId)}, місце проживання / місцезнаходження: ${txt(d.sellerAddress)}`,
        `Покупець: ${txt(d.buyerName)}, дата народження / IČO: ${txt(d.buyerId)}, місце проживання / місцезнаходження: ${txt(d.buyerAddress)}`,
        `Транспортний засіб: ${txt(d.carMake)} ${txt(d.carModel)}, VIN: ${txt(d.carVIN)}${d.carPlate ? `, номерний знак: ${txt(d.carPlate)}` : ''}.`,
        'Довіритель цим уповноважує іншу зазначену вище сторону договору представляти його в провадженні щодо внесення зміни власника дорожнього транспортного засобу відповідно до § 8 і наступних Закону № 56/2001 Sb., про умови експлуатації транспортних засобів на дорогах, зокрема подати заяву, доповнити документи, отримати документи та вчинити інші дії, пов’язані з цим внесенням.',
        'Повноваження надається лише для переоформлення зазначеного вище транспортного засобу відповідно до доданого договору купівлі-продажу та припиняється внесенням зміни власника або письмовим відкликанням довірителем.',
        'Повірений приймає повноваження.',
        'Відповідно до § 441 ч. 2 ЦК довіреність повинна мати форму, що відповідає юридичній дії, для якої її видано. Підпис довірителя на цій довіреності має бути офіційно засвідчений (§ 8 ч. 8 Закону № 56/2001 Sb.); засвідчення здійснює нотаріус, пункт Czech POINT або муніципальний орган. Засвідчення не потрібне, якщо довіреність внесено до інформаційної системи повноважень на представництво або підписано електронно у спосіб, який щодо держави має силу власноручного підпису.',
        'Заяву про внесення зміни власника необхідно подати протягом 10 робочих днів з дня переходу права власності (§ 8 ч. 2 Закону № 56/2001 Sb.).',
        'У ................................ дата ................................',
        'Підпис довірителя: ................................  Підпис повіреного: ................................',
      ],
    });
    sections.push({
      title: 'ДОДАТОК № 3 – ЧЕК-ЛИСТ ПЕРЕДАЧІ ТРАНСПОРТНОГО ЗАСОБУ ТА ДОКУМЕНТІВ',
      body: [
        '[ ] Особу іншої сторони перевірено за документом, що посвідчує особу, і дані відповідають Договору.',
        '[ ] VIN на транспортному засобі збігається з VIN, зазначеним у Договорі та у свідоцтві про реєстрацію транспортного засобу.',
        '[ ] Показання одометра при передачі внесено до акта приймання-передачі.',
        '[ ] Передано свідоцтво про реєстрацію транспортного засобу та технічний паспорт, якщо його було видано.',
        '[ ] Передано всі ключі від транспортного засобу, включно із запасними, та можливі пульти.',
        '[ ] Передано сервісну книжку, документи про обслуговування та іншу документацію, якщо вони є.',
        '[ ] Перевірено чинність технічного огляду та вимірювання викидів.',
        '[ ] Перевірено чинність реєстраційного контролю (evidenční kontrola), потрібного для внесення зміни власника.',
        '[ ] Перевірено, чи не обтяжений транспортний засіб заставою, лізингом, забезпечувальною передачею права власності чи виконавчим провадженням.',
        '[ ] Купівельну ціну сплачено погодженим способом, і оплату можна підтвердити документально.',
        '[ ] Заяву про внесення зміни власника подано протягом 10 робочих днів з дня переходу права власності.',
        '[ ] Покупець має укладений договір страхування цивільної відповідальності; продавець повідомив свою страхову компанію про зміну власника.',
        '[ ] Обидві сторони мають підписаний примірник Договору та акта приймання-передачі.',
        'Перевірку здійснив(ла): ................................  Дата: ................................  Підпис: ................................',
      ],
    });
  }
  return sections;
}

export function buildCarTranslationsBySection(d: StoredContractData, hasPremium: boolean): Array<NonNullable<ContractSection['translations']>> {
  return buildBilingualTranslations({
    en: () => en(d, hasPremium),
    ua: () => ua(d, hasPremium),
  });
}
