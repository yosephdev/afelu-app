export const LANGUAGES = ['Tigrinya', 'Amharic', 'English'] as const;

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
  { value: 'Tigrinya', label: 'ትግርኛ', shortLabel: 'ትግ' },
  { value: 'Amharic', label: 'አማርኛ', shortLabel: 'አማ' },
  { value: 'English', label: 'English', shortLabel: 'EN' },
];
