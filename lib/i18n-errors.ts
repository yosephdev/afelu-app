import type { Language } from '@/types/chat';

const FALLBACKS: Record<Language, string> = {
  English: 'Something went wrong. Please try again in a moment.',
  Amharic: 'ችግር ተፈጥሯል። እባክዎ ከጥቂት ጊዜ በኋላ እንደገና ይሞክሩ።',
  Tigrinya: 'ጸገም ኣጋጢሙ። በጃኹም ድሕሪ ቁሩብ ግዜ ደጊምኩም ፈትኑ።',
  Swahili: 'Kuna tatizo limetokea. Tafadhali jaribu tena baada ya muda mfupi.',
  Yoruba: 'Àṣìṣe kan ṣẹlẹ̀. Jọ̀wọ́ gbìyànjú lẹ́ẹ̀kan sí i.',
  Hausa: 'An samu matsala. Da fatan za a sake gwadawa nan gaba kaɗan.',
  isiZulu: 'Kube nenkinga. Sicela uzame futhi ngemva kwesikhashana.',
};

export function translateError(error: unknown, language: Language): string {
  if (
    error instanceof Error &&
    error.message &&
    !/^HTTP \d+$/.test(error.message)
  ) {
    return error.message;
  }
  return FALLBACKS[language];
}
