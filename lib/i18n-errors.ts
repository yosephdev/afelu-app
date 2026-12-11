import type { Language } from '@/types/chat';

const FALLBACKS: Record<Language, string> = {
  Tigrinya: 'ጸገም ኣጋጢሙ። በጃኹም ድሕሪ ቁሩብ ግዜ ደጊምኩም ፈትኑ።',
  Amharic: 'ችግር ተፈጥሯል። እባክዎ ከጥቂት ጊዜ በኋላ እንደገና ይሞክሩ።',
  English: 'Something went wrong. Please try again in a moment.',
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
