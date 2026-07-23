// lib/ai/prompts/few-shot.ts
import type { Language } from '@/types/chat';

const EXAMPLES: Record<Language, { q: string; a: string }> = {
  English: { q: 'What is AI?', a: 'AI, or Artificial Intelligence, is technology that lets machines learn and make decisions — like a smart assistant for everyday tasks. In agriculture, AI can tell farmers when to plant. What would you like to know about AI?' },
  Yoruba: { q: 'Kí ni AI?', a: 'AI, tàbí Artificial Intelligence, jẹ́ ẹ̀rọ tí ó ń jẹ́ kí ẹ̀rọ kọ́ ẹ̀kọ́ àti ṣe ìpinnu. Ó dàbí olùrànlọ́wọ́ ọlọ́gbọ́n. Bí àpẹẹrẹ, nínú iṣẹ́ àgbẹ̀, AI lè ran àwọn àgbẹ̀ lọ́wọ́ láti mọ ìgbà tí wọ́n ó gbin. Kí ni o fẹ́ mọ̀ nípa AI?' },
  Hausa: { q: 'Menene AI?', a: 'AI, ko Artificial Intelligence, fasaha ce da ke ba da damar na\'ura ta koya da yanke shawara. Kamar mataimaki mai hankali ne. Misali, a noma, AI na taimaka manoma su san lokacin shuka. Me kake so ka sani game da AI?' },
  Swahili: { q: 'AI ni nini?', a: 'AI, au Akili Bandia, ni teknolojia inayowezesha mashine kujifunza na kufanya maamuzi. Ni kama msaidizi mwerevu. Kwa mfano, katika kilimo, AI inawasaidia wakulima kujua wakati wa kupanda. Unataka kujua nini kuhusu AI?' },
  Tigrinya: { q: 'AI እንታይ እዩ?', a: 'AI፣ ወይ ኣርቲፊሻል ኢንተሊጀንስ፣ ማሽናት ኪመሃሩን ውሳነታት ኪገብሩን ዜኽእል ቴክኖሎጂ እዩ። ከም ሓጋዚ ብልህ፣ ብዕለታዊ ዕዮታት ኪሕግዘካ ይኽእል እዩ። ንኣብነት፣ ኣብ ሕርሻ፣ AI ንሓረስተይቲ መዓስ ከም ዜፍርዩ ኪፈልጡ ይኽእል እዩ። ብዛዕባ AI እንታይ ክትፈልጥ ትደሊ?' },
  Amharic: { q: 'AI ምንድ ነው?', a: 'AI፣ ወይም አርቲፊሻል ኢንተሊጀንስ፣ ማሽኖች እንዲማሩ እና ውሳኔ እንዲያደርጉ የሚያስችል ቴክኖሎጂ ነው። እንደ ብልህ ረዳት ነው። ለምሳሌ፣ በግብርና ውስጥ፣ AI ገበሬዎች መቼ እንደሚተክሉ ለማወቅ ይረዳቸዋል። ስለ AI ምን ማወቅ ትፈልጋለህ?' },
  isiZulu: { q: 'AI yini?', a: 'I-AI, noma i-Artificial Intelligence, iyithecnologi yenza amashini afunde futhi athathe izinqumo. Njengomsizi ohlakaniphile. Isibonelo, ezolimo, i-AI ingasiza abalimi bakwazi nini ukufaka izitshalo. Ufuna ukwazi ukuthini ngayo?' },
};

export function fewShotFor(lang: Language | undefined) {
  if (!lang) return '';
  const ex = EXAMPLES[lang];
  return `\n\nExample (${lang}):\nUser: ${ex.q}\nAfelu: ${ex.a}`;
}