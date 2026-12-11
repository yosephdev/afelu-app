import type { Language } from '@/types/chat';

const ETHIOPIC = /[ሀ-፿ᎀ-᎟ⶀ-⷟]/;

// Common words that are distinctive to each language. Matched as whole tokens:
// JavaScript's \b does not work for Ge'ez script, so text is split into words.
const TIGRINYA_WORDS = new Set([
  'እዩ', 'እያ', 'እየ', 'ኢኻ', 'ኢኺ', 'ኢና', 'ኢዮም', 'ኣሎ', 'ኣላ', 'ኣለኹ', 'ኣለኻ', 'ኣለኺ', 'ኣለዉ', 'ኣሎኹ',
  'የለን', 'የብለይን', 'እንታይ', 'ከመይ', 'ብኸመይ', 'ኣበይ', 'መዓስ', 'ስለምንታይ', 'ክንደይ', 'ኣየናይ', 'መን',
  'የቐንየለይ', 'የቐንየልና', 'በጃኻ', 'በጃኺ', 'በጃኹም', 'ሎሚ', 'ጽቡቕ', 'ሕጂ', 'ኣይፋል', 'እወ', 'ንስኻ',
  'ንስኺ', 'ንስኹም', 'ንሱ', 'ንሳ', 'ንሕና', 'ንሳቶም', 'ብዛዕባ', 'ኣብ', 'ናብ', 'ካብ', 'ምስ', 'ዘሎ',
  'ዝኾነ', 'ሃበኒ', 'ንገረኒ', 'ግለጸለይ', 'እደሊ', 'ትደሊ', 'ደሊ', 'ክትፈልጥ', 'ኣዝዩ', 'ብጣዕሚ', 'ሰላም',
  'ሓገዝ', 'ሓግዘኒ', 'ጽሓፍ', 'ጽሓፈለይ', 'ኣብርሃለይ',
]);

const AMHARIC_WORDS = new Set([
  'ነው', 'ናት', 'ናቸው', 'ነኝ', 'ነህ', 'ነሽ', 'ነን', 'ናችሁ', 'አለ', 'አለች', 'አሉ', 'አለኝ', 'የለም',
  'ምንድን', 'ምንድነው', 'ምን', 'እንዴት', 'የት', 'መቼ', 'ለምን', 'ስንት', 'የትኛው', 'ማን', 'አመሰግናለሁ',
  'እባክህ', 'እባክሽ', 'እባክዎ', 'እባካችሁ', 'ዛሬ', 'ጥሩ', 'አሁን', 'አዎ', 'አይደለም', 'አንተ', 'አንቺ',
  'እርስዎ', 'እሱ', 'እሷ', 'እኛ', 'እነሱ', 'ወደ', 'ጋር', 'ላይ', 'ውስጥ', 'እፈልጋለሁ', 'ትፈልጋለህ',
  'ይችላል', 'በጣም', 'ስጠኝ', 'ንገረኝ', 'አስረዳኝ', 'ጻፍልኝ', 'እርዳኝ', 'ሰላም',
]);

/**
 * Best guess at the language of a message. Returns undefined when Ge'ez text
 * gives no clear Tigrinya or Amharic signal, so the model decides from the text
 * itself instead of being forced into the wrong language.
 */
export function detectLanguage(text: string): Language | undefined {
  if (!ETHIOPIC.test(text)) return 'English';

  let tigrinya = 0;
  let amharic = 0;

  for (const word of text.split(/[\s፡።፣፤፥፦፧፨?!.,:;"'«»()\-]+/)) {
    if (!word) continue;
    if (TIGRINYA_WORDS.has(word)) tigrinya += 2;
    if (AMHARIC_WORDS.has(word)) amharic += 2;
  }

  // Spelling habits: Tigrinya writes "a" as ኣ and uses ቐ/ኸ; Amharic writes አ.
  tigrinya += count(text, /[ቐ-ቝ]/g) * 2; // ቐ series: Tigrinya only
  tigrinya += count(text, /ኣ/g);
  amharic += count(text, /አ/g);

  if (tigrinya === amharic) return undefined;
  return tigrinya > amharic ? 'Tigrinya' : 'Amharic';
}

function count(text: string, pattern: RegExp): number {
  return text.match(pattern)?.length ?? 0;
}
