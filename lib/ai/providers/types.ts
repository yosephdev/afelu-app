export type EthioLanguage = 'am' | 'ti';
export type Sentiment = 'positive' | 'neutral' | 'negative' | 'mixed';

export interface EthioEntity {
  text: string;
  label: 'PERSON' | 'LOCATION' | 'ORG' | 'DATE' | 'CULTURAL_TERM' | 'MISC';
}

export interface EthioEnrichment {
  language: EthioLanguage;
  sentiment: Sentiment;
  entities: EthioEntity[];
  normalizedText: string;
}

export type EnrichmentResult =
  | { status: 'used'; data: EthioEnrichment }
  | { status: 'skipped'; reason: string }
  | { status: 'unavailable'; reason: string };
