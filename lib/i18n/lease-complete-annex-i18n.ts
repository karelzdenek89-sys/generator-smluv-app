import type { ContractType } from '@/lib/contracts';
import type { AppLocale } from '@/lib/locale';

/** Intro page for Complete-tier Czech annexes when the user chose EN/UK guidance. */
export function getCompleteAnnexExpatIntro(locale: AppLocale, contractType: ContractType): string[] | null {
  if (locale === 'en') {
    return [
      'GUIDE TO THE CZECH APPENDIX PAGES',
      '',
      'The following pages (signing guide and checklist) are in Czech because they are designed for use in the Czech Republic.',
      'Use this document together with the explanatory English translation annex earlier in the PDF.',
      'Before signing, we recommend:',
      '• Read the English translation annex and compare it with the Czech text.',
      ...(contractType === 'lease'
        ? ['• If you ordered the handover protocol, fill it in on the day of move-in with meter readings and photos.']
        : []),
      '• Keep one signed copy for each party and proof of payment.',
      '• Do not treat this software as legal or immigration advice.',
    ];
  }
  if (locale === 'ua') {
    return [
      'ПОЯСНЕННЯ ДО ЧЕСЬКИХ ДОДАТКІВ',
      '',
      'Наступні сторінки (інструкції для підпису та чекліст) чеською — для використання в Чехії.',
      'Користуйтеся документом разом із пояснювальним українським перекладом, розміщеним раніше в цьому PDF.',
      'Перед підписом рекомендуємо:',
      '• Прочитати український переклад і звірити його з чеським текстом.',
      ...(contractType === 'lease'
        ? ['• Якщо ви замовили протокол передачі, заповнити його в день заселення з показниками лічильників і фото.']
        : []),
      '• Зберегти по примірнику для кожної сторони та підтвердження оплати.',
      '• Не вважати цей інструмент юридичною чи імміграційною консультацією.',
    ];
  }
  return null;
}
