// chrF: character n-gram F-score (Popović, 2015), as used in machine-translation
// evaluation. Works on any script, which makes it a better fit than word-level
// BLEU for Ge'ez-script and tonal Latin-script languages. Returns 0..1.

const MAX_ORDER = 6;
const BETA = 2;

export function chrF(hypothesis, reference) {
  const hyp = normalise(hypothesis);
  const ref = normalise(reference);
  if (!hyp || !ref) return 0;

  let precisionSum = 0;
  let recallSum = 0;
  let orders = 0;

  for (let n = 1; n <= MAX_ORDER; n += 1) {
    const hypGrams = grams(hyp, n);
    const refGrams = grams(ref, n);
    const hypTotal = total(hypGrams);
    const refTotal = total(refGrams);
    if (!hypTotal || !refTotal) continue;

    let overlap = 0;
    for (const [gram, count] of hypGrams) {
      overlap += Math.min(count, refGrams.get(gram) ?? 0);
    }
    precisionSum += overlap / hypTotal;
    recallSum += overlap / refTotal;
    orders += 1;
  }

  if (!orders) return 0;
  const precision = precisionSum / orders;
  const recall = recallSum / orders;
  if (!precision && !recall) return 0;
  const beta2 = BETA * BETA;
  return ((1 + beta2) * precision * recall) / (beta2 * precision + recall);
}

function normalise(text) {
  // chrF ignores whitespace; also drop final punctuation so "።" vs "." does not count.
  return text
    .normalize('NFC')
    .toLocaleLowerCase()
    .replace(/[\s.,!?;:።፣፤፧"'«»“”]/g, '');
}

function grams(text, n) {
  const chars = [...text];
  const map = new Map();
  for (let i = 0; i + n <= chars.length; i += 1) {
    const gram = chars.slice(i, i + n).join('');
    map.set(gram, (map.get(gram) ?? 0) + 1);
  }
  return map;
}

function total(map) {
  let sum = 0;
  for (const count of map.values()) sum += count;
  return sum;
}
