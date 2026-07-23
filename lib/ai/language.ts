import type { Language } from '@/types/chat';

const ETHIOPIC_SCRIPT = /[\u1200-\u137f]/;
const AMHARIC_MARKERS =
  /(?:\b|^)(እንዴት|ምን|ነው|ነኝ|እና|ለምን|አመሰግናለሁ|እባክህ|እባክዎ)(?:\b|$)/;
const TIGRINYA_MARKERS =
  /(?:\b|^)(እንታይ|እዩ|እየ|ከመይ|የቐንየለይ|በጃኻ|ኣሎ|ኣለኹ)(?:\b|$)/;

export function detectLanguage(text: string): Language {
  if (ETHIOPIC_SCRIPT.test(text)) {
    if (TIGRINYA_MARKERS.test(text)) return 'Tigrinya';
    if (AMHARIC_MARKERS.test(text)) return 'Amharic';
    return 'Amharic';
  }

  const lower = text.toLocaleLowerCase();
  if (/(habari|hujambo|asante|karibu|tafadhali|ni nini)/.test(lower)) return 'Swahili';
  if (/(menene|ina kwana|na gode|don Allah|yaya)/i.test(text)) return 'Hausa';
  if (/(kí ni|báwo|ẹ ṣé|kí ló dé|jọ̀wọ́)/i.test(text)) return 'Yoruba';
  if (/(sawubona|unjani|ngiyabonga|yini|sicela)/.test(lower)) return 'isiZulu';
  return 'English';
}

export function usesEthiopicScript(text: string): boolean {
  return ETHIOPIC_SCRIPT.test(text);
}
