/**
 * Power of attorney (plná moc) — full EN and UA translations.
 *
 * Mirrors buildPowerOfAttorneyContractSections in lib/contracts.ts section by
 * section and paragraph by paragraph. scripts/translation-parity-tests.ts
 * enforces the alignment and completeness. The Czech text remains the legally
 * binding version.
 */
import type { ContractSection, StoredContractData } from '../contracts';
import { amt, buildBilingualTranslations, dateIn, todayIn, txt, type ParaPair } from './helpers';

// ── EN ─────────────────────────────────────────────────────────────────────
function en(d: StoredContractData, hasPremium: boolean): ParaPair[] {
  const scopeDesc = (() => {
    switch (d.poaType) {
      case 'property':
        return `all legal acts relating to the transfer, purchase, sale, lease or other disposal of the immovable property at the address / in the cadastral area: ${txt(d.propertyAddress, 'not specified')}, in particular: signing a purchase agreement, an agreement on a future agreement, a lease agreement or a gift agreement; representation before the Land Registry (katastr nemovitostí), financial institutions and public authorities. Attach a power of attorney with the principal’s officially certified signature to the application for registration. Certification is not required where the entry is based on a public deed drawn up by the agent (§ 15(1)(b) of Act No. 256/2013 Coll.). For signing a specific deed for registration the power of attorney must also meet the form required by § 441(2) of the Civil Code. A bank or other recipient may require its own form.`;
      case 'court':
        return `representation of the principal in the matter conducted before ${txt(d.courtName, 'not specified')}, file no. ${txt(d.caseNumber, 'not specified')}, including receiving documents, lodging appeals and concluding settlements. An officially certified signature is usually not required for an ordinary procedural power of attorney; special proceedings or appeals may, however, require representation by an attorney or notary under the applicable procedural rules. In Czech civil proceedings, a procedural power of attorney cannot be restricted. Authority for individual acts must list those acts expressly (§ 28a of the Code of Civil Procedure). Revocation or resignation takes effect towards the court upon notice to it, and towards other parties upon notice by the court (§ 28(2)).`;
      case 'company':
        return `representation of the principal as a member or shareholder of the company ${txt(d.companyName, 'not specified')}, Company ID ${txt(d.companyIco, 'not specified')}, in the following scope: ${txt(d.companyScope, 'attendance and voting at the general meeting')}. For representation at a general meeting, the power of attorney is granted for ${d.singleUse ? 'one general meeting' : 'more than one general meeting'}.`;
      case 'bank':
        return `representation at banks and financial institutions, in particular the handling of account no. ${txt(d.bankAccount, 'not specified')} held with ${txt(d.bankName, 'not specified')}, including withdrawals, deposits and account management. NOTICE: banks usually require their own power of attorney form or an officially certified signature. Check with your bank whether it accepts this document.`;
      default:
        return txt(d.customScope, 'not specified');
    }
  })();
  const validityClause = d.validUntil && d.singleUse
    ? `This power of attorney is for a single use; it expires upon performance of the act for which it was granted, but no later than on ${dateIn('en', d.validUntil)}.`
    : d.validUntil
    ? `This power of attorney is valid until ${dateIn('en', d.validUntil)}.`
    : d.singleUse
      ? 'This power of attorney is for a single use and expires upon performance of the act for which it was granted.'
      : 'This power of attorney is valid until expressly revoked by the principal.';
  const substitutionClause = d.allowSubstitution
    ? 'The agent is entitled to appoint a further representative (substitution); the agent is liable for the proper choice of that person (§ 438 of the Civil Code).'
    : 'The agent is not entitled to grant a power of attorney to a third party in the agent’s place (substitution prohibited).';

  const sections: ParaPair[] = [
    {
      title: 'POWER OF ATTORNEY',
      body: [
        'This power of attorney is granted under § 441 et seq. of Act No. 89/2012 Coll., the Civil Code, as amended.',
        `Date granted: ${d.contractDate ? dateIn('en', d.contractDate) : todayIn('en')}`,
      ],
    },
    {
      title: 'I. PRINCIPAL',
      body: [
        `Name and surname / company name: ${txt(d.principalName)}`,
        `Date of birth / Company ID: ${txt(d.principalId)}`,
        `Permanent residence / registered office: ${txt(d.principalAddress)}`,
        d.principalEmail ? `E-mail: ${txt(d.principalEmail)}` : '',
      ],
    },
    {
      title: 'II. AGENT',
      body: [
        `Name and surname / company name: ${txt(d.agentName)}`,
        `Date of birth / Company ID: ${txt(d.agentId)}`,
        `Permanent residence / registered office: ${txt(d.agentAddress)}`,
        d.agentEmail ? `E-mail: ${txt(d.agentEmail)}` : '',
      ],
    },
    {
      title: 'III. SCOPE AND SUBJECT OF THE AUTHORISATION',
      body: [
        'The principal hereby authorises the agent to represent the principal and to act in the principal’s name and on the principal’s account in the matter of:',
        scopeDesc,
        d.poaType === 'court' && d.allowSubstitution ? substitutionClause + ' A lay representative under § 27(1) of the Czech Code of Civil Procedure must act in person even where substitution is agreed.' : substitutionClause,
      ],
    },
    {
      title: 'IV. VALIDITY OF THE POWER OF ATTORNEY',
      body: [
        validityClause,
        'The power of attorney also expires upon the death of the principal or of the agent or, if either of them is a legal person, upon its dissolution, unless agreed otherwise (§ 448(1) of the Civil Code).',
        'The principal may revoke the power of attorney at any time. Until the agent knows of the revocation, the agent’s legal acts have the same effects as if the authorisation still existed; however, a party that knew, or should and could have known, of the revocation cannot rely on this (§ 448(2) of the Civil Code).',
      ],
    },
    {
      title: 'V. DECLARATIONS OF THE PRINCIPAL AND DUTIES OF THE AGENT',
      body: [
        'The principal declares that the principal:',
        'a) grants this power of attorney freely, seriously and without coercion,',
        'b) has full legal capacity to perform legal acts,',
        'c) is aware of the scope of the authority granted and its legal consequences.',
        hasPremium ? 'If an officially certified signature is required for the intended act, the principal will have the signature certified by a notary, at a Czech POINT or at a registry office (matrika). Some institutions may require their own form or further conditions under special regulations or internal rules.' : '',
        'The agent shall act with the care of a prudent manager and in the best interests of the principal; the agent shall inform the principal without undue delay of every legal act performed under this authorisation.',
        'After revocation or any other termination of the authorisation, the agent shall return the original of the power of attorney to the principal without undue delay.',
      ],
    },
  ];

  if (hasPremium) {
    sections.push(
      {
        title: 'VI. OFFICIAL CERTIFICATION OF THE SIGNATURE AND LEGAL EFFECTS TOWARDS THIRD PARTIES',
        body: [
          'Under § 441(2) of the Civil Code, a power of attorney must have the same special form as the legal act for which it is granted; where the law requires a public instrument, a written power of attorney with an officially certified signature is usually sufficient. The signature can be certified by a notary, at a Czech POINT or at a registry office (matrika). Beyond the law, a particular court, authority, bank or other recipient may require its own form or further particulars.',
          'The agent presents the agent’s counterpart or an officially certified copy to third parties; upon termination of the authorisation, the agent shall return the counterpart to the principal without undue delay and destroy the agent’s copies.',
          'If the principal has let a third party know that the agent was authorised, the principal may rely on the termination of the authorisation against that party only if the principal notified it before the agent acted or if that party knew of the termination when the agent acted (§ 444(2) of the Civil Code). It is therefore advisable to notify the revocation in writing also to third parties towards whom the power of attorney was used.',
          'This power of attorney is drawn up in two counterparts; one is kept by the principal and the other is received by the agent as proof of authority. The principal is entitled to have further officially certified counterparts made as needed.',
        ],
      },
      {
        title: 'VII. SANCTIONS FOR EXCEEDING THE AUTHORITY AND PROHIBITION OF CONFLICTS OF INTEREST',
        body: [
          'The agent may not act in a matter in which the agent is a party or has a direct or indirect interest in the outcome (prohibition of so-called self-dealing). This restriction does not apply if the principal has given prior express written consent to such an act with knowledge of all relevant circumstances.',
          d.allowSubstitution ? '' : 'The agent may not grant a substitution (transfer of the power of attorney to a third party) without the principal’s prior written consent. If the agent grants a substitution in breach of this provision, the agent is liable for the acts of the substitute as for the agent’s own.',
          d.agentPenalty && Number(d.agentPenalty) > 0
            ? `For damage caused by exceeding the scope of the authority or by negligent exercise of the power of attorney, the agent is liable to the principal for the damage demonstrably caused (§ 2913 of the Civil Code). If the agent knowingly exceeds the scope of the authority, the agent shall pay the principal a contractual penalty of CZK ${amt(d.agentPenalty)}; payment of the penalty does not affect the right to compensation for the damage incurred.`
            : 'For damage caused by exceeding the scope of the authority or by negligent exercise of the power of attorney, the agent is liable to the principal for the damage demonstrably caused (§ 2913 of the Civil Code). If the agent knowingly exceeds the authority, the agent shall return any performance received and compensate the principal for the damage incurred, including the costs reasonably incurred in asserting the principal’s rights.',
          'If the agent exceeds the authority and the principal does not agree with it, the principal shall notify the person with whom the agent dealt without undue delay after learning of the act; otherwise the principal is deemed to have approved the excess, unless that person should and could have recognised from the circumstances beyond doubt that the agent was clearly exceeding the authority (§ 446 of the Civil Code). If the act is not approved, the agent alone is bound by it, and a person who acted in good faith may demand performance or compensation for damage from the agent (§ 440(2) of the Civil Code).',
        ],
      },
    );
  }

  sections.push({
    title: `${hasPremium ? 'VIII' : 'VI'}. FINAL PROVISIONS`,
    body: [
      'This instrument is governed by the law of the Czech Republic, in particular Act No. 89/2012 Coll., the Civil Code, as amended.',
      'The power of attorney takes effect upon the principal’s signature and expires upon performance of the authorised matter, expiry of the term, revocation by the principal, termination by the agent or the death or dissolution of either party (§ 448 of the Civil Code).',
      'By signing, the agent confirms acceptance of the authorisation and agreement with the obligations stated in this instrument.',
      'A limitation or extension of the scope of the authority is valid only in writing.',
      'The invalidity of any individual provision does not affect the validity of the other provisions.',
    ],
  });
  sections.push({ title: `${hasPremium ? 'IX' : 'VII'}. SIGNATURES`, body: [] });
  return sections;
}

// ── UA ─────────────────────────────────────────────────────────────────────
function ua(d: StoredContractData, hasPremium: boolean): ParaPair[] {
  const scopeDesc = (() => {
    switch (d.poaType) {
      case 'property':
        return `усі юридичні дії щодо передачі, купівлі, продажу, оренди або іншого розпорядження нерухомою річчю за адресою / на кадастровій території: ${txt(d.propertyAddress, 'не зазначено')}, зокрема: підписання договору купівлі-продажу, договору про майбутній договір, договору оренди, договору дарування; представництво перед кадастром нерухомості (katastr nemovitostí), фінансовими установами та органами публічної влади. До заяви про внесення запису до кадастру додається довіреність з офіційно засвідченим підписом довірителя. Засвідчення не потрібне, якщо запис вноситься на підставі публічного документа, складеного самим представником (§ 15 ч. 1 п. b Закону № 256/2013 Sb.). Для підписання конкретного документа для внесення до кадастру довіреність також має відповідати формі, яку вимагає § 441 ч. 2 ЦК. Банк або інший одержувач може вимагати власний бланк.`;
      case 'court':
        return `представництво довірителя у справі, що розглядається в ${txt(d.courtName, 'не зазначено')}, номер справи ${txt(d.caseNumber, 'не зазначено')}, включно з отриманням відправлень, поданням засобів оскарження та укладенням мирових угод. Для звичайної процесуальної довіреності офіційно засвідчений підпис, як правило, не вимагається; однак окремі провадження або засоби оскарження можуть вимагати представництва адвокатом чи нотаріусом відповідно до застосовного процесуального законодавства. У цивільному судочинстві Чехії процесуальну довіреність не можна обмежити. У довіреності на окремі дії їх слід прямо перелічити (§ 28a Цивільного процесуального кодексу). Скасування чи відмова від довіреності діє щодо суду після повідомлення суду, а щодо інших учасників після повідомлення їх судом (§ 28 ч. 2).`;
      case 'company':
        return `представництво довірителя як учасника або акціонера товариства ${txt(d.companyName, 'не зазначено')}, IČO ${txt(d.companyIco, 'не зазначено')}, у такому обсязі: ${txt(d.companyScope, 'участь і голосування на загальних зборах')}. Для представництва на загальних зборах довіреність надається для ${d.singleUse ? 'одних загальних зборів' : 'кількох загальних зборів'}.`;
      case 'bank':
        return `представництво в банках і фінансових установах, зокрема розпорядження рахунком № ${txt(d.bankAccount, 'не зазначено')}, відкритим у ${txt(d.bankName, 'не зазначено')}, включно зі зняттям коштів, внесенням коштів і управлінням рахунком. УВАГА: банки, як правило, вимагають власний бланк довіреності або офіційно засвідчений підпис. Перевірте у своєму банку, чи приймає він цей документ.`;
      default:
        return txt(d.customScope, 'не зазначено');
    }
  })();
  const validityClause = d.validUntil && d.singleUse
    ? `Ця довіреність є одноразовою; вона припиняється виконанням дії, для якої її було надано, але не пізніше ${dateIn('ua', d.validUntil)}.`
    : d.validUntil
    ? `Ця довіреність дійсна до ${dateIn('ua', d.validUntil)}.`
    : d.singleUse
      ? 'Ця довіреність є одноразовою і припиняється виконанням дії, для якої її було надано.'
      : 'Ця довіреність дійсна до її прямого відкликання довірителем.';
  const substitutionClause = d.allowSubstitution
    ? 'Повірений має право уповноважити іншого представника (передоручення); він відповідає за належний вибір цієї особи (§ 438 ЦК).'
    : 'Повірений не має права видати довіреність третій особі замість себе (заборона передоручення).';

  const sections: ParaPair[] = [
    {
      title: 'ДОВІРЕНІСТЬ',
      body: [
        'Ця довіреність надається відповідно до § 441 і наступних Закону № 89/2012 Sb., Цивільний кодекс, з наступними змінами.',
        `Дата надання: ${d.contractDate ? dateIn('ua', d.contractDate) : todayIn('ua')}`,
      ],
    },
    {
      title: 'I. ДОВІРИТЕЛЬ',
      body: [
        `Ім’я та прізвище / найменування: ${txt(d.principalName)}`,
        `Дата народження / IČO: ${txt(d.principalId)}`,
        `Місце постійного проживання / місцезнаходження: ${txt(d.principalAddress)}`,
        d.principalEmail ? `E-mail: ${txt(d.principalEmail)}` : '',
      ],
    },
    {
      title: 'II. ПОВІРЕНИЙ',
      body: [
        `Ім’я та прізвище / найменування: ${txt(d.agentName)}`,
        `Дата народження / IČO: ${txt(d.agentId)}`,
        `Місце постійного проживання / місцезнаходження: ${txt(d.agentAddress)}`,
        d.agentEmail ? `E-mail: ${txt(d.agentEmail)}` : '',
      ],
    },
    {
      title: 'III. ОБСЯГ І ПРЕДМЕТ ПОВНОВАЖЕНЬ',
      body: [
        'Довіритель цим уповноважує повіреного представляти його та діяти від його імені та за його рахунок у справі:',
        scopeDesc,
        d.poaType === 'court' && d.allowSubstitution ? substitutionClause + ' Звичайний представник за § 27 ч. 1 Цивільного процесуального кодексу Чехії повинен діяти особисто, навіть якщо погоджено передоручення.' : substitutionClause,
      ],
    },
    {
      title: 'IV. СТРОК ДІЇ ДОВІРЕНОСТІ',
      body: [
        validityClause,
        'Довіреність також припиняється смертю довірителя або повіреного, а якщо хтось із них є юридичною особою — її припиненням, якщо не домовлено про інше (§ 448 ч. 1 ЦК).',
        'Довіритель може будь-коли відкликати довіреність. Доки повіреному не відомо про відкликання, його юридичні дії мають ті самі наслідки, як якби повноваження ще тривали; однак на це не може посилатися сторона, яка про відкликання знала або мала і могла знати (§ 448 ч. 2 ЦК).',
      ],
    },
    {
      title: 'V. ЗАЯВИ ДОВІРИТЕЛЯ ТА ОБОВ’ЯЗКИ ПОВІРЕНОГО',
      body: [
        'Довіритель заявляє, що:',
        'a) надає цю довіреність вільно, серйозно та без примусу,',
        'b) має повну дієздатність для вчинення юридичних дій,',
        'c) усвідомлює обсяг наданих повноважень та їхні правові наслідки.',
        hasPremium ? 'Якщо для запланованої дії потрібен офіційно засвідчений підпис, довіритель засвідчить підпис у нотаріуса, у пункті Czech POINT або в органі реєстрації актів цивільного стану (matrika). Деякі установи можуть вимагати власний бланк або додаткові умови відповідно до спеціальних норм чи внутрішніх правил.' : '',
        'Повірений зобов’язаний діяти з турботливістю належного господаря та в найкращих інтересах довірителя; про кожну юридичну дію, вчинену в межах повноваження, повірений зобов’язаний без зайвої затримки повідомляти довірителя.',
        'Після відкликання або іншого припинення повноважень повірений зобов’язаний без зайвої затримки повернути довірителю оригінал довіреності.',
      ],
    },
  ];

  if (hasPremium) {
    sections.push(
      {
        title: 'VI. ОФІЦІЙНЕ ЗАСВІДЧЕННЯ ПІДПИСУ ТА ПРАВОВІ НАСЛІДКИ ЩОДО ТРЕТІХ ОСІБ',
        body: [
          'Відповідно до § 441 ч. 2 ЦК довіреність повинна мати ту саму особливу форму, що й юридична дія, для якої її видано; якщо закон вимагає публічного документа, як правило, достатньо письмової довіреності з офіційно засвідченим підписом. Засвідчення підпису можна здійснити у нотаріуса, у пункті Czech POINT або в органі реєстрації актів цивільного стану (matrika). Понад вимоги закону конкретний суд, орган, банк чи інший одержувач може вимагати власний бланк або додаткові реквізити.',
          'Повірений пред’являє третім особам свій примірник або офіційно засвідчену копію; після припинення повноважень він без зайвої затримки повертає примірник довірителю та знищує свої копії.',
          'Якщо довіритель дав третій особі знати, що уповноважив повіреного, він може посилатися щодо неї на припинення повноважень, лише якщо повідомив їй про це до вчинення дії повіреним або якщо ця особа під час дії про припинення знала (§ 444 ч. 2 ЦК). Тому про відкликання доцільно письмово повідомити також третіх осіб, перед якими довіреність використовувалася.',
          'Ця довіреність складена у двох однакових примірниках; один залишає собі довіритель, другий отримує повірений як документ, що підтверджує повноваження. Довіритель має право за потреби виготовити додаткові офіційно засвідчені примірники.',
        ],
      },
      {
        title: 'VII. САНКЦІЇ ЗА ПЕРЕВИЩЕННЯ ПОВНОВАЖЕНЬ І ЗАБОРОНА КОНФЛІКТУ ІНТЕРЕСІВ',
        body: [
          'Повірений не може діяти у справі, в якій сам є стороною або має прямий чи непрямий інтерес у результаті (заборона так званого self-dealing). Це обмеження не застосовується, якщо довіритель надав на таку дію попередню пряму письмову згоду з урахуванням усіх відповідних обставин.',
          d.allowSubstitution ? '' : 'Повірений не може здійснити передоручення (передати довіреність третій особі) без попередньої письмової згоди довірителя. Якщо він здійснить передоручення всупереч цьому положенню, він відповідає за дії особи, якій передоручено, як за власні.',
          d.agentPenalty && Number(d.agentPenalty) > 0
            ? `За шкоду, заподіяну перевищенням обсягу повноважень або недбалим виконанням довіреності, повірений відповідає перед довірителем за доведено заподіяну шкоду (§ 2913 ЦК). У разі свідомого перевищення обсягу повноважень повірений зобов’язаний сплатити довірителю договірний штраф у розмірі ${amt(d.agentPenalty)} крон; сплата штрафу не зачіпає права на відшкодування завданої шкоди.`
            : 'За шкоду, заподіяну перевищенням обсягу повноважень або недбалим виконанням довіреності, повірений відповідає перед довірителем за доведено заподіяну шкоду (§ 2913 ЦК). У разі свідомого перевищення повноважень повірений зобов’язаний повернути отримане та відшкодувати довірителю завдану шкоду, включно з доцільно понесеними витратами на здійснення прав.',
          'Якщо повірений перевищить повноваження і довіритель із цим не згоден, він повідомляє про це особу, з якою діяв повірений, без зайвої затримки після того, як дізнався про дію; інакше вважається, що він перевищення схвалив, хіба що ця особа мала і могла з обставин без сумніву розпізнати, що повірений явно перевищує повноваження (§ 446 ЦК). Якщо дію не схвалено, зобов’язаним за нею є сам повірений, а особа, яка діяла добросовісно, може вимагати від нього виконання або відшкодування шкоди (§ 440 ч. 2 ЦК).',
        ],
      },
    );
  }

  sections.push({
    title: `${hasPremium ? 'VIII' : 'VI'}. ПРИКІНЦЕВІ ПОЛОЖЕННЯ`,
    body: [
      'Цей документ регулюється правом Чеської Республіки, зокрема Законом № 89/2012 Sb., Цивільний кодекс, з наступними змінами.',
      'Довіреність набуває чинності з моменту підписання довірителем і припиняється виконанням доручення, закінченням строку, відкликанням довірителем, відмовою повіреного або смертю чи припиненням однієї зі сторін (§ 448 ЦК).',
      'Своїм підписом повірений підтверджує, що приймає повноваження та погоджується з обов’язками, зазначеними в цьому документі.',
      'Обмеження або розширення обсягу повноважень дійсне лише в письмовій формі.',
      'Недійсність окремого положення не впливає на дійсність інших положень.',
    ],
  });
  sections.push({ title: `${hasPremium ? 'IX' : 'VII'}. ПІДПИСИ`, body: [] });
  return sections;
}

export function buildPowerOfAttorneyTranslationsBySection(d: StoredContractData, hasPremium: boolean): Array<NonNullable<ContractSection['translations']>> {
  return buildBilingualTranslations({
    en: () => en(d, hasPremium),
    ua: () => ua(d, hasPremium),
  });
}
