export const LANGUAGES = [
  'English',
  'Yoruba',
  'Hausa',
  'Swahili',
  'Tigrinya',
  'Amharic',
  'isiZulu',
] as const;

export type Language = (typeof LANGUAGES)[number];
export type LanguagePreference = Language | 'Auto';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatInput {
  message: string;
  language?: Language;
  history?: ChatMessage[];
}

export const LANGUAGE_OPTIONS: {
  value: LanguagePreference;
  label: string;
  shortLabel: string;
}[] = [
  { value: 'Auto', label: 'Auto-detect', shortLabel: 'Auto' },
  { value: 'English', label: 'English', shortLabel: 'EN' },
  { value: 'Amharic', label: 'አማርኛ', shortLabel: 'አማ' },
  { value: 'Tigrinya', label: 'ትግርኛ', shortLabel: 'ትግ' },
  { value: 'Swahili', label: 'Kiswahili', shortLabel: 'SW' },
  { value: 'Yoruba', label: 'Yorùbá', shortLabel: 'YO' },
  { value: 'Hausa', label: 'Hausa', shortLabel: 'HA' },
  { value: 'isiZulu', label: 'isiZulu', shortLabel: 'ZU' },
];
