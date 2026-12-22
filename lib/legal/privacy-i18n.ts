import type { LegalBlock, LegalDocument, LegalSection } from '@/lib/legal/types';
import { CHECKOUT_PRIVACY_VERSION } from '@/lib/checkout-authorization';
import { isGoogleAnalyticsConfigured } from '@/lib/google-analytics';

/**
 * Zásady ochrany osobních údajů v angličtině a ukrajinštině.
 *
 * Stejný důvod jako u obchodních podmínek: souhlas v checkoutu odkazuje na tuto
 * stránku a cizojazyčný zákazník ji do 17. 9. 2026 našel jen česky. Překlad je
 * informativní, závazné je české znění.
 */

export const PRIVACY_VERSION = CHECKOUT_PRIVACY_VERSION;

/**
 * Odstavec o Google Analytics 4 — jen při nastaveném NEXT_PUBLIC_GA_MEASUREMENT_ID.
 * Bez měřicího ID zůstává dokument beze změny.
 */
function googleAnalyticsBlocks(locale: 'en' | 'ua'): LegalBlock[] {
  if (!isGoogleAnalyticsConfigured()) return [];
  return [
    {
      kind: 'p',
      text: locale === 'en'
        ? 'Only if you choose “Accept analytics” in the cookie bar do we also load Google Analytics 4 (Google Ireland Limited). Before consent the Google script is not downloaded at all. After consent it stores the _ga and _ga_* cookies in your browser (valid for up to 2 years) and measures page views, the visit source and basic device data. We use it for traffic statistics and for linking with Google Search Console. Google signals, advertising features and ad personalisation are switched off. Google Analytics does not run on the post-payment, document download and customer account pages. Data may be transferred to Google LLC in the USA, which is certified under the EU–US Data Privacy Framework. You can withdraw consent at any time via the “Cookie settings” link in the footer; we then stop measuring and delete the _ga cookies from your browser.'
        : 'Лише якщо на панелі cookie ви оберете «Прийняти аналітику», ми також завантажимо Google Analytics 4 (Google Ireland Limited). До надання згоди скрипт Google взагалі не завантажується. Після згоди він зберігає у вашому браузері файли cookie _ga та _ga_* (строк дії до 2 років) і вимірює перегляди сторінок, джерело відвідування та базові дані про пристрій. Ми використовуємо його для статистики відвідуваності та для зв’язку з Google Search Console. Сигнали Google, рекламні функції та персоналізацію реклами ми не вмикаємо. На сторінках після оплати, завантаження документа та в обліковому записі клієнта Google Analytics не запускається. Дані можуть передаватися компанії Google LLC у США, яка сертифікована за рамкою EU–US Data Privacy Framework. Згоду можна будь-коли відкликати через посилання «Налаштування cookie» у нижній частині сторінки; після цього ми припиняємо вимірювання та видаляємо файли cookie _ga з вашого браузера.',
    },
  ];
}

function enSections(): LegalSection[] {
  return [
    {
      id: 'controller',
      heading: '1. Data controller',
      blocks: [
        {
          kind: 'p',
          text:
            'The controller of personal data is the sole trader operating the SmlouvaHned.cz platform (the “Controller”):',
        },
        {
          kind: 'rows',
          rows: [
            { label: 'Controller', value: 'Karel Zdeněk, sole trader' },
            { label: 'Company ID (IČO)', value: '23660295' },
            { label: 'Place of business', value: 'Plzeňská 189, 345 61 Staňkov, Czech Republic' },
            { label: 'Contact e-mail', value: 'info@smlouvahned.cz' },
            { label: 'Website', value: 'smlouvahned.cz' },
          ],
        },
        {
          kind: 'p',
          text:
            'The Controller processes personal data in accordance with Regulation (EU) 2016/679 of the European Parliament and of the Council (GDPR) and Act No. 110/2019 Coll., on personal data processing.',
        },
      ],
    },
    {
      id: 'data',
      heading: '2. What personal data we process and why',
      blocks: [
        {
          kind: 'record',
          title: 'Data entered into the contract form',
          text:
            'Names, addresses, dates of birth, ID-card numbers and company IDs of the contracting parties, which you enter into the form yourself. If you choose in Majitel365 to pre-fill a work contract, we receive the type of work, where relevant the number of openings to be fitted, and the price you confirmed with information on VAT. We do not transfer a name, contact details, address or property identifier in this way. The transfer does not link accounts. We read the data from the temporary storage of the browser tab and remove it from there once loaded. The preview is valid for five minutes. Only after you confirm it does the data become part of the draft contract, which can be restored in that tab within 30 minutes of the last change.',
          meta: [
            { label: 'Purpose', value: 'Generating a standardised contract document from the data you enter.' },
            { label: 'Legal basis', value: 'Performance of a contract (Art. 6(1)(b) GDPR).' },
            {
              label: 'Retention',
              value:
                'For the free experiment at most 24 hours from creation; no e-mail is required for that flow. For a paid document 7–30 days from payment depending on the variant purchased, or 90 days with the archiving add-on. The data is then deleted automatically from the temporary storage.',
            },
          ],
        },
        {
          kind: 'record',
          title: 'E-mail address',
          text: 'The delivery e-mail is entered by the customer before proceeding to payment.',
          meta: [
            { label: 'Purpose', value: 'Sending the download link, the order confirmation and secure access to the customer zone.' },
            { label: 'Legal basis', value: 'Performance of a contract and legitimate interest (Art. 6(1)(b) and (f) GDPR).' },
            {
              label: 'Retention',
              value: '7–30 days from the order depending on the document purchased, or 90 days with the archiving add-on, then deleted automatically.',
            },
          ],
        },
        {
          kind: 'record',
          title: 'Voluntary customer account',
          text:
            'If you create an account, we process the user name, e-mail, an optional display name, a one-way salted hash of the password, the e-mail verification status and session security data. We do not store the password in readable or reversibly encrypted form.',
          meta: [
            { label: 'Purpose', value: 'Signing in with a user name/e-mail and password, managing the profile and, after the e-mail is verified, linking with the documents and cases kept under the same address.' },
            { label: 'Legal basis', value: 'Performance of the account service at the user’s request (Art. 6(1)(b) GDPR) and legitimate interest in securing the service (Art. 6(1)(f) GDPR).' },
            { label: 'Retention', value: 'For as long as the account exists. A session is valid for at most 14 days, a verification token for 24 hours and a password-reset token for 60 minutes. Deleting the account removes the profile, login indexes and sessions; purchased documents and cases are separate records with their own retention period and are not deleted automatically together with the account.' },
          ],
        },
        {
          kind: 'record',
          title: 'Contact form',
          text: 'The name, e-mail, subject and content of the message you send from the Contact page.',
          meta: [
            { label: 'Purpose', value: 'Handling a query, a complaint or a customer request.' },
            { label: 'Legal basis', value: 'Pre-contractual negotiation, performance of a contract or legitimate interest in customer support (Art. 6(1)(b) and (f) GDPR).' },
            {
              label: 'Retention',
              value: 'For as long as the request is being handled, at most 12 months from the last communication; longer only where required by law or to protect legal claims.',
            },
          ],
        },
        {
          kind: 'record',
          title: 'Newsletter (tips and news)',
          text:
            'Only if you explicitly subscribe in the site footer, tick the consent box and then confirm the subscription through the link sent to the address given (double opt-in).',
          meta: [
            { label: 'Purpose', value: 'Sending practical tips about documents and information about the SmlouvaHned service.' },
            { label: 'Legal basis', value: 'Consent (Art. 6(1)(a) GDPR).' },
            { label: 'Retention', value: 'Until consent is withdrawn or the subscription is cancelled (link in every e-mail).' },
          ],
        },
        {
          kind: 'record',
          title: 'Moje zakázka (continuing a job)',
          text:
            'Only if, after paying for a work contract, you choose “Continue as a job”. The job holds your e-mail from the order, the job name, your role (client/contractor), the deadline, the price and pricing mode from the contract, the phase, tasks, notes, history and the details you add to follow-up documents (for example party names, a description of defects). Neither the content of the contract nor the counterparty’s contact details are copied into the job.',
          meta: [
            { label: 'Purpose', value: 'Tracking the progress of the job, sending return links and functional deadline reminders (only if you switch them on), and creating follow-up documents.' },
            { label: 'Legal basis', value: 'Performance of a contract (Art. 6(1)(b) GDPR); the reminders are functional notifications about your job, not commercial communications.' },
            {
              label: 'Retention',
              value:
                '12 months from the last change to the job; a job marked as closed 6 months from closing (a fixed date that further edits do not extend); an unpaid draft follow-up document 30 days from creation — after that it is no longer displayed and is removed by the automatic daily clean-up no later than the following day. Neither the content of the contract nor the payment identifier is stored in the job; from follow-up documents only what you write into them is kept. You can export the job (JSON) or delete it at any time from your overview; return links (valid 30 days) can be invalidated at any time.',
            },
          ],
        },
        {
          kind: 'record',
          title: 'Request for a follow-up service (commercial intent)',
          text:
            'Only if you explicitly ask to be contacted by a specific partner: the service category, a short description, urgency, price range, region and the contact details you choose to share. A record of consent is stored with the request (partner, purpose, shared fields, text version, time of granting and of withdrawal). This feature is currently inactive; it will be switched on only with an approved partner and that partner’s own consent wording.',
          meta: [
            { label: 'Purpose', value: 'Passing your request to the partner you selected. Without an onboarded partner the request stays stored and is not passed anywhere.' },
            { label: 'Legal basis', value: 'Consent (Art. 6(1)(a) GDPR) granted specifically for that partner; it can be withdrawn at any time.' },
            { label: 'Retention', value: '6 months from creation, then automatic erasure. After consent is withdrawn the contact details are removed from the request immediately.' },
          ],
        },
        {
          kind: 'record',
          title: 'Free tools (checklists, guides)',
          text:
            'The state of a checklist is stored only in your browser (localStorage). No content is sent to the server — only an anonymous “tool started / completed” event, and only with your consent to product analytics.',
          meta: [],
        },
        {
          kind: 'record',
          title: 'Payment details',
          text:
            'Card numbers and bank details are processed exclusively by the Stripe payment gateway (Stripe, Inc., USA). The Controller has no access to them. More about Stripe and the GDPR: stripe.com/privacy.',
          meta: [],
        },
      ],
    },
    {
      id: 'recipients',
      heading: '3. Recipients of personal data',
      blocks: [
        { kind: 'p', text: 'Personal data may be passed to the following processors:' },
        {
          kind: 'list',
          items: [
            'Stripe, Inc. — payment processing. A processor under Art. 28 GDPR, PCI DSS Level 1 certified.',
            'Upstash (Redis) — temporary storage of form data while the document is generated and downloaded (7–30 days depending on the document purchased, or 90 days with the archiving add-on).',
            'Resend — transactional e-mails, delivery of the document link, forwarding of contact-form messages and sending the newsletter to confirmed subscribers.',
            'Upstash (Redis) — temporary record of an unconfirmed newsletter subscription for 24 hours and a record of confirmed consent for the duration of the subscription.',
            'Upstash (Redis) — voluntary customer account: profile, one-way password hash, e-mail verification status and hashed security tokens for sessions and password reset.',
            'Upstash (Redis) — job data (Moje zakázka) for 12 months from the last change (a closed job 6 months), hashes of return tokens and the reminder schedule; requests for follow-up services for 6 months.',
            'Stripe, Inc. — also payment for a follow-up job document (CZK 99); Stripe receives your e-mail and the document name, not its content.',
            'Vercel — hosting of the platform. Data is processed within the EEA or under corresponding safeguards.',
            ...(isGoogleAnalyticsConfigured()
              ? ['Google Ireland Limited / Google LLC — traffic statistics through Google Analytics 4, only after you consent to analytics.']
              : []),
          ],
        },
        {
          kind: 'p',
          text:
            'A follow-up partner does not automatically receive the content of the contract or your contact details. The offer is selected from minimised categories. Only by a deliberate click does the user move to a specific provider’s website; any transfer of contact details requires separate, specific consent for that partner.',
        },
        {
          kind: 'p',
          text:
            'The Controller does not sell personal data to third parties. Marketing e-mails (the newsletter) are sent solely on the basis of voluntary consent, which you can withdraw at any time.',
        },
      ],
    },
    {
      id: 'transfers',
      heading: '4. Transfers outside the EEA',
      blocks: [
        {
          kind: 'p',
          text:
            'Stripe, Inc. and Resend are based in the USA. Transfers are safeguarded by standard contractual clauses (SCC) approved by the European Commission together with supplementary technical measures. Upstash and Vercel allow an EU region to be selected (which applies to our deployment).',
        },
      ],
    },
    {
      id: 'rights',
      heading: '5. Your rights',
      blocks: [
        {
          kind: 'list',
          items: [
            'Right of access — you may ask what data we process about you.',
            'Right to rectification — you may ask us to correct inaccurate data.',
            'Right to erasure — you may ask for your data to be deleted under the conditions of Art. 17 GDPR.',
            'Right to restriction of processing — you may ask us to restrict processing.',
            'Right to data portability — you may receive your data in a machine-readable format.',
            'Right to object — you may object to processing based on legitimate interest.',
          ],
        },
        { kind: 'p', text: 'Exercise your rights at info@smlouvahned.cz. We will respond to your request within 30 days.' },
      ],
    },
    {
      id: 'cookies',
      heading: '6. Cookies and analytics',
      blocks: [
        {
          kind: 'p',
          text:
            'SmlouvaHned uses no third-party marketing or profiling cookies. Technically necessary session cookies may be used for the basic functioning of the application. No behavioural advertising platform (Facebook Pixel, Google Ads remarketing and the like) is deployed on the website.',
        },
        {
          kind: 'p',
          text:
            'For anonymised traffic statistics we use Vercel Web Analytics (aggregated page views, without identifying a specific person). Our own product events (for example entering a form or clicking through to checkout) are sent only after your optional consent and without any link to a payment card; completed payments are recorded by the server only after Stripe confirms them.',
        },
        ...googleAnalyticsBlocks('en'),
        {
          kind: 'p',
          text:
            'Regardless of that choice, the server may record the necessary aggregated security and operational signals about rejected or invalid requests, so that checkout can be protected and an outage detected. These signals contain neither form content nor contact details and do not count as revenue or completion.',
        },
        {
          kind: 'p',
          text:
            'Only after that consent do we store, in first-party session storage and for the purpose of evaluating the path to the product, the category of the first source, the public page path and possibly an article slug. We actively delete the record after 30 minutes; an older record is additionally rejected and deleted on every read. The attribution itself contains no user UUID, form content, VIN, name, e-mail, telephone number or address. If you subsequently create a document, however, the server attaches a copy of this minimised attribution to the secure document record, so for that period it may be linkable to the order data: 24 hours for the free flow, 7–30 days for a paid document, or 90 days with the archiving add-on. The raw reporting buffer holds at most 5,000 events and the dashboard works with the last 30 days. We pass neither the attribution nor the order data to any affiliate partner.',
        },
        {
          kind: 'p',
          text:
            'Withdrawing consent stops further browser product events and new attributions and immediately deletes the attribution from the current browser tab. It does not retroactively remove server events already received or the attribution attached to a document created earlier; a server-side completion or download of such a previously attributed document may therefore be recorded for as long as it remains available. You can exercise your rights over these records as described in section 5.',
        },
        {
          kind: 'note',
          text: 'Analytics consent can be changed at any time via the “Cookie settings” link in the footer.',
        },
      ],
    },
    {
      id: 'security',
      heading: '7. Data security',
      blocks: [
        {
          kind: 'p',
          text:
            'All communication is encrypted with TLS (HTTPS). Form data is stored in encrypted temporary storage with automatic erasure after 7–30 days depending on the document purchased, or after 90 days with the archiving add-on. Account passwords are stored only as a salted scrypt hash; security tokens for sessions, e-mail verification and password reset are stored on the server only in hashed form. Access to the data is limited to technically necessary persons. Payment details never pass through our servers.',
        },
      ],
    },
    {
      id: 'complaint',
      heading: '8. Right to lodge a complaint',
      blocks: [
        {
          kind: 'p',
          text:
            'You have the right to lodge a complaint with the supervisory authority — the Office for Personal Data Protection (Úřad pro ochranu osobních údajů, ÚOOÚ), Pplk. Sochora 27, 170 00 Prague 7, Czech Republic, www.uoou.cz.',
        },
      ],
    },
  ];
}

function uaSections(): LegalSection[] {
  return [
    {
      id: 'controller',
      heading: '1. Контролер персональних даних',
      blocks: [
        {
          kind: 'p',
          text:
            'Контролером персональних даних є фізична особа — підприємець, який веде платформу SmlouvaHned.cz (далі «Контролер»):',
        },
        {
          kind: 'rows',
          rows: [
            { label: 'Контролер', value: 'Karel Zdeněk, фізична особа — підприємець' },
            { label: 'IČO', value: '23660295' },
            { label: 'Місце підприємницької діяльності', value: 'Plzeňská 189, 345 61 Staňkov, Чеська Республіка' },
            { label: 'Контактний e-mail', value: 'info@smlouvahned.cz' },
            { label: 'Вебсайт', value: 'smlouvahned.cz' },
          ],
        },
        {
          kind: 'p',
          text:
            'Контролер обробляє персональні дані відповідно до Регламенту (ЄС) 2016/679 Європейського Парламенту і Ради (GDPR) та Закону № 110/2019 Зб. про обробку персональних даних.',
        },
      ],
    },
    {
      id: 'data',
      heading: '2. Які персональні дані ми обробляємо і навіщо',
      blocks: [
        {
          kind: 'record',
          title: 'Дані, внесені у форму договору',
          text:
            'Імена, адреси, дати народження, номери документів, що посвідчують особу, та IČO сторін договору, які ви самі вносите у форму. Якщо ви оберете в Majitel365 попереднє заповнення договору підряду, ми отримаємо вид роботи, за потреби кількість заповнень прорізів (вікон, дверей) і підтверджену вами ціну з інформацією про ПДВ. Ім’я, контакт, адресу чи ідентифікатор нерухомості таким способом ми не передаємо. Передання не пов’язує облікові записи. Дані ми зчитуємо з тимчасового сховища вкладки браузера і після завантаження видаляємо їх звідти. Попередній перегляд дійсний п’ять хвилин. Лише після підтвердження дані стають частиною чернетки договору, яку в цій вкладці можна відновити протягом 30 хвилин від останньої зміни.',
          meta: [
            { label: 'Мета', value: 'Створення стандартизованого договірного документа за внесеними вами даними.' },
            { label: 'Правова підстава', value: 'Виконання договору (ст. 6(1)(b) GDPR).' },
            {
              label: 'Строк зберігання',
              value:
                'Для безкоштовного експерименту щонайбільше 24 години від створення; e-mail для цього потоку ми не вимагаємо. Для платного документа 7–30 днів від оплати залежно від придбаного варіанта, або 90 днів із доповненням архівації. Потім дані автоматично видаляються з тимчасового сховища.',
            },
          ],
        },
        {
          kind: 'record',
          title: 'E-mail адреса',
          text: 'E-mail для доставки документа замовник вносить перед переходом до оплати.',
          meta: [
            { label: 'Мета', value: 'Надсилання посилання для завантаження, підтвердження замовлення та захищеного доступу до клієнтської зони.' },
            { label: 'Правова підстава', value: 'Виконання договору та законний інтерес (ст. 6(1)(b) і (f) GDPR).' },
            { label: 'Строк зберігання', value: '7–30 днів від замовлення залежно від придбаного документа, або 90 днів із доповненням архівації, потім автоматичне видалення.' },
          ],
        },
        {
          kind: 'record',
          title: 'Добровільний обліковий запис клієнта',
          text:
            'Якщо ви створите обліковий запис, ми обробляємо ім’я користувача, e-mail, необов’язкове відображуване ім’я, односторонній salted хеш пароля, стан підтвердження e-mail і дані безпеки сесії. Пароль у читабельному чи зворотно зашифрованому вигляді ми не зберігаємо.',
          meta: [
            { label: 'Мета', value: 'Вхід за ім’ям/e-mail і паролем, керування профілем і після підтвердження e-mail пов’язання з документами та справами, що ведуться під тією самою адресою.' },
            { label: 'Правова підстава', value: 'Надання послуги облікового запису на прохання користувача (ст. 6(1)(b) GDPR) і законний інтерес у захисті сервісу (ст. 6(1)(f) GDPR).' },
            { label: 'Строк зберігання', value: 'Протягом існування облікового запису. Сесія дійсна щонайбільше 14 днів, токен підтвердження — 24 години, а токен відновлення пароля — 60 хвилин. Видалення облікового запису усуває профіль, індекси входу та сесії; придбані документи та справи є окремими записами з власним строком зберігання і не видаляються автоматично разом з обліковим записом.' },
          ],
        },
        {
          kind: 'record',
          title: 'Контактна форма',
          text: 'Ім’я, e-mail, тема та зміст повідомлення, яке ви надсилаєте зі сторінки «Контакт».',
          meta: [
            { label: 'Мета', value: 'Опрацювання запиту, рекламації або звернення клієнта.' },
            { label: 'Правова підстава', value: 'Переддоговірні перемовини, виконання договору або законний інтерес у клієнтській підтримці (ст. 6(1)(b) і (f) GDPR).' },
            { label: 'Строк зберігання', value: 'На час опрацювання запиту, щонайбільше 12 місяців від останньої комунікації; довше — лише якщо цього вимагає закон або захист правових вимог.' },
          ],
        },
        {
          kind: 'record',
          title: 'Розсилка (поради та новини)',
          text:
            'Лише якщо ви прямо підпишетеся в підвалі сайту, поставите позначку згоди і потім підтвердите підписку посиланням, надісланим на вказаний e-mail (double opt-in).',
          meta: [
            { label: 'Мета', value: 'Надсилання практичних порад щодо документів та інформації про сервіс SmlouvaHned.' },
            { label: 'Правова підстава', value: 'Згода (ст. 6(1)(a) GDPR).' },
            { label: 'Строк зберігання', value: 'До відкликання згоди або відписки (посилання є в кожному листі).' },
          ],
        },
        {
          kind: 'record',
          title: 'Moje zakázka (продовження замовлення)',
          text:
            'Лише якщо після оплати договору підряду ви оберете «Продовжити як замовлення». Замовлення містить ваш e-mail із замовлення, назву замовлення, вашу роль (замовник/виконавець), термін, ціну та ціновий режим з договору, фазу, завдання, нотатки, історію і дані, які ви додаєте до супутніх документів (наприклад, імена сторін, опис недоліків). Ані зміст договору, ані контактні дані другої сторони в замовлення не копіюються.',
          meta: [
            { label: 'Мета', value: 'Ведення перебігу замовлення, надсилання зворотних посилань і функціональних нагадувань про термін (лише якщо ви їх увімкнете), створення супутніх документів.' },
            { label: 'Правова підстава', value: 'Виконання договору (ст. 6(1)(b) GDPR); нагадування є функціональними сповіщеннями щодо вашого замовлення, а не комерційними повідомленнями.' },
            {
              label: 'Строк зберігання',
              value:
                '12 місяців від останньої зміни замовлення; закрите замовлення — 6 місяців від закриття (фіксований строк, який подальші правки не продовжують); неоплачений чернетковий супутній документ — 30 днів від створення, після чого він більше не відображається і щонайпізніше наступного дня його видаляє автоматичне щоденне прибирання. У замовлення не зберігаються ані зміст договору, ані ідентифікатор платежу; із супутніх документів зберігається лише те, що ви до них самі впишете. Замовлення можна будь-коли експортувати (JSON) або видалити у своєму огляді; зворотні посилання (дійсні 30 днів) можна будь-коли зробити недійсними.',
            },
          ],
        },
        {
          kind: 'record',
          title: 'Запит на супутню послугу (commercial intent)',
          text:
            'Лише якщо ви прямо попросите, щоб з вами зв’язався конкретний партнер: категорія послуги, стислий опис, терміновість, ціновий діапазон, край і контактні дані, які ви самі оберете для передання. Разом із запитом зберігається запис згоди (партнер, мета, передані поля, версія тексту, час надання та відкликання). Ця функція наразі неактивна; її буде ввімкнено лише зі схваленим партнером і його власним текстом згоди.',
          meta: [
            { label: 'Мета', value: 'Передання вашого запиту обраному вами партнерові. Без підготовленого партнера запит залишається збереженим і нікуди не передається.' },
            { label: 'Правова підстава', value: 'Згода (ст. 6(1)(a) GDPR), надана конкретно для цього партнера; її можна будь-коли відкликати.' },
            { label: 'Строк зберігання', value: '6 місяців від створення, потім автоматичне видалення. Після відкликання згоди контактні дані з запиту видаляються негайно.' },
          ],
        },
        {
          kind: 'record',
          title: 'Безкоштовні інструменти (чек-листи, путівники)',
          text:
            'Стан чек-листа зберігається лише у вашому браузері (localStorage). На сервер не надсилається жодний вміст — тільки анонімна подія «інструмент розпочато / завершено», і тільки за вашої згоди на продуктову аналітику.',
          meta: [],
        },
        {
          kind: 'record',
          title: 'Платіжні дані',
          text:
            'Номери платіжних карток і банківські дані обробляє виключно платіжний шлюз Stripe (Stripe, Inc., США). Контролер не має до них доступу. Докладніше про Stripe і GDPR: stripe.com/privacy.',
          meta: [],
        },
      ],
    },
    {
      id: 'recipients',
      heading: '3. Одержувачі персональних даних',
      blocks: [
        { kind: 'p', text: 'Персональні дані можуть передаватися таким обробникам:' },
        {
          kind: 'list',
          items: [
            'Stripe, Inc. — обробка платежів. Обробник за ст. 28 GDPR, сертифікація PCI DSS Level 1.',
            'Upstash (Redis) — тимчасове зберігання даних форми на час створення та завантаження документа (7–30 днів залежно від придбаного документа, або 90 днів із доповненням архівації).',
            'Resend — транзакційні листи, доставка посилання на документ, передання повідомлень із контактної форми та розсилка підтвердженим підписникам.',
            'Upstash (Redis) — тимчасовий запис непідтвердженої підписки протягом 24 годин і запис підтвердженої згоди на час підписки.',
            'Upstash (Redis) — добровільний обліковий запис клієнта: профіль, односторонній хеш пароля, стан підтвердження e-mail і хешовані токени безпеки сесій та відновлення пароля.',
            'Upstash (Redis) — дані замовлення (Moje zakázka) протягом 12 місяців від останньої зміни (закрите замовлення — 6 місяців), хеші зворотних токенів і план нагадувань; запити на супутні послуги — 6 місяців.',
            'Stripe, Inc. — також оплата супутнього документа замовлення (99 Kč); Stripe отримує ваш e-mail і назву документа, але не його зміст.',
            'Vercel — хостинг платформи. Дані обробляються в межах ЄЕЗ або за відповідних гарантій.',
            ...(isGoogleAnalyticsConfigured()
              ? ['Google Ireland Limited / Google LLC — статистика відвідуваності через Google Analytics 4, лише після вашої згоди на аналітику.']
              : []),
          ],
        },
        {
          kind: 'p',
          text:
            'Супутній партнер не є автоматичним одержувачем ані змісту договору, ані контактних даних. Пропозиція добирається з мінімізованих категорій. Лише свідомим кліком користувач переходить на сайт конкретного надавача; можливе передання контактних даних потребує окремої, конкретної згоди для цього партнера.',
        },
        {
          kind: 'p',
          text:
            'Контролер не продає персональні дані третім особам. Маркетингові листи (розсилку) ми надсилаємо виключно на підставі добровільної згоди, яку ви можете будь-коли відкликати.',
        },
      ],
    },
    {
      id: 'transfers',
      heading: '4. Передання даних за межі ЄЕЗ',
      blocks: [
        {
          kind: 'p',
          text:
            'Stripe, Inc. і Resend розташовані у США. Передання захищене стандартними договірними положеннями (SCC), схваленими Європейською Комісією, та додатковими технічними заходами. Upstash і Vercel дозволяють обрати регіон ЄС (що стосується нашого розгортання).',
        },
      ],
    },
    {
      id: 'rights',
      heading: '5. Ваші права',
      blocks: [
        {
          kind: 'list',
          items: [
            'Право на доступ — ви можете запитати, які дані про вас ми обробляємо.',
            'Право на виправлення — ви можете попросити виправити неточні дані.',
            'Право на видалення — ви можете попросити видалити ваші дані за умов ст. 17 GDPR.',
            'Право на обмеження обробки — ви можете попросити обмежити обробку.',
            'Право на перенесення даних — ви можете отримати свої дані у машинозчитуваному форматі.',
            'Право на заперечення — ви можете заперечити проти обробки на підставі законного інтересу.',
          ],
        },
        { kind: 'p', text: 'Права реалізуйте через info@smlouvahned.cz. На ваш запит відповімо протягом 30 днів.' },
      ],
    },
    {
      id: 'cookies',
      heading: '6. Файли cookie та аналітика',
      blocks: [
        {
          kind: 'p',
          text:
            'SmlouvaHned не використовує маркетингових чи профілюючих файлів cookie третіх сторін. Для базового функціонування застосунку можуть використовуватися технічно необхідні сесійні cookie. На сайті не розгорнуто жодної поведінкової рекламної платформи (Facebook Pixel, ремаркетинг Google Ads тощо).',
        },
        {
          kind: 'p',
          text:
            'Для анонімізованої статистики відвідуваності ми використовуємо Vercel Web Analytics (агреговані перегляди сторінок, без ідентифікації конкретної особи). Власні продуктові події (наприклад, вхід у форму або клік на оплату) ми надсилаємо лише після вашої необов’язкової згоди і без пов’язання з платіжною карткою; завершені платежі сервер фіксує аж після підтвердження від Stripe.',
        },
        ...googleAnalyticsBlocks('ua'),
        {
          kind: 'p',
          text:
            'Незалежно від цього вибору сервер може фіксувати необхідні агреговані сигнали безпеки та експлуатації щодо відхилених або недійсних запитів, щоб можна було захистити оплату та виявити її збій. Ці сигнали не містять ані вмісту форми, ані контактних даних і не зараховуються як дохід чи завершення.',
        },
        {
          kind: 'p',
          text:
            'Лише після цієї згоди ми зберігаємо для оцінки шляху до продукту у first-party сесійному сховищі тільки категорію першого джерела, публічний шлях сторінки і, можливо, slug статті. Запис ми активно видаляємо через 30 хвилин; старіший запис до того ж відхиляємо і видаляємо при кожному читанні. Сама атрибуція не містить ані UUID користувача, ані вмісту форми, VIN, імені, e-mail, телефону чи адреси. Проте якщо ви згодом створите документ, сервер додасть копію цього мінімізованого атрибуційного запису до захищеного запису документа, і тому протягом цього часу він може бути пов’язуваним із даними замовлення: 24 години для безкоштовного потоку, 7–30 днів для платного документа, або 90 днів із доповненням архівації. Сирий звітний буфер містить щонайбільше 5 000 подій, а панель працює з останніми 30 днями. Ані атрибуцію, ані дані замовлення ми партнерам не передаємо.',
        },
        {
          kind: 'p',
          text:
            'Відкликання згоди зупиняє подальші браузерні продуктові події та нові атрибуції і негайно видаляє атрибуцію з поточної вкладки браузера. Воно не усуває ретроспективно вже отримані серверні події чи атрибуцію, приєднану до раніше створеного документа; серверне завершення чи завантаження такого раніше атрибутованого документа тому може фіксуватися протягом строку його доступності. Щодо цих записів ви можете реалізувати свої права за порядком із розділу 5.',
        },
        {
          kind: 'note',
          text: 'Згоду на аналітику можна будь-коли змінити через «Налаштування cookie» в нижній частині сторінки.',
        },
      ],
    },
    {
      id: 'security',
      heading: '7. Захист даних',
      blocks: [
        {
          kind: 'p',
          text:
            'Уся комунікація шифрується протоколом TLS (HTTPS). Дані форм зберігаються у зашифрованому тимчасовому сховищі з автоматичним видаленням через 7–30 днів залежно від придбаного документа, або через 90 днів із доповненням архівації. Паролі облікових записів зберігаються лише як salted scrypt хеш; токени безпеки сесій, підтвердження e-mail і відновлення пароля зберігаються на сервері лише в хешованому вигляді. Доступ до даних обмежено технічно необхідними особами. Платіжні дані ніколи не проходять через наші сервери.',
        },
      ],
    },
    {
      id: 'complaint',
      heading: '8. Право подати скаргу',
      blocks: [
        {
          kind: 'p',
          text:
            'Ви маєте право подати скаргу до наглядового органу — Управління із захисту персональних даних (Úřad pro ochranu osobních údajů, ÚOOÚ), Pplk. Sochora 27, 170 00 Praha 7, Чеська Республіка, www.uoou.cz.',
        },
      ],
    },
  ];
}

export function getPrivacyDocument(locale: 'en' | 'ua'): LegalDocument {
  if (locale === 'ua') {
    return {
      slug: 'privacy',
      locale: 'ua',
      title: 'Захист персональних',
      titleAccent: 'даних',
      version: `Версія ${PRIVACY_VERSION} • Згідно з Регламентом ЄС 2016/679 (GDPR)`,
      metaTitle: 'Захист персональних даних',
      metaDescription:
        'Як SmlouvaHned.cz обробляє персональні дані: цілі, правові підстави, строки зберігання, одержувачі, передання за межі ЄЕЗ і ваші права за GDPR.',
      prevailingNotice:
        'Це інформативний переклад. Обов’язковою є чеська редакція; у разі розбіжностей переважає чеський текст.',
      czechHref: '/gdpr',
      czechLinkLabel: 'Чеська редакція (обов’язкова)',
      sections: uaSections(),
      footer: 'SmlouvaHned © 2026',
      backLabel: 'Назад на головну',
    };
  }

  return {
    slug: 'privacy',
    locale: 'en',
    title: 'Personal data',
    titleAccent: 'protection',
    version: `Version ${PRIVACY_VERSION} • Under Regulation (EU) 2016/679 (GDPR)`,
    metaTitle: 'Privacy policy',
    metaDescription:
      'How SmlouvaHned.cz processes personal data: purposes, legal bases, retention periods, recipients, transfers outside the EEA and your rights under the GDPR.',
    prevailingNotice:
      'This is a translation provided for information. The binding version is the Czech one; in case of any discrepancy, the Czech wording prevails.',
    czechHref: '/gdpr',
    czechLinkLabel: 'Czech version (binding)',
    sections: enSections(),
    footer: 'SmlouvaHned © 2026',
    backLabel: 'Back to the homepage',
  };
}
