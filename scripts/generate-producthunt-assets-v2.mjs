import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const WIDTH = 1270;
const HEIGHT = 760;
const OUTPUT_DIR = path.join(
  process.cwd(),
  "public",
  "marketing",
  "producthunt",
);
const VIDEO_FRAME_DIR = path.join(
  process.cwd(),
  ".tmp",
  "producthunt-video-frames",
);

const colors = {
  emerald: "#073D32",
  living: "#0D6B55",
  mint: "#DCEEE7",
  paleMint: "#EDF6F1",
  gold: "#F5C451",
  cream: "#F6F3E8",
  white: "#FFFFFF",
  ink: "#102A25",
  slate: "#52615E",
  line: "#C9D9D2",
};

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function tspans(lines, x, lineHeight, options = {}) {
  const { firstDy = 0 } = options;
  return lines
    .map(
      (line, index) =>
        `<tspan x="${x}" dy="${index === 0 ? firstDy : lineHeight}">${escapeXml(line)}</tspan>`,
    )
    .join("");
}

function mark(x, y, size, options = {}) {
  const {
    bubble = colors.emerald,
    letter = colors.gold,
  } = options;
  const scale = size / 48;
  return `
    <g transform="translate(${x} ${y}) scale(${scale})">
      <path fill="${bubble}" d="M13 4h22c5.52 0 10 4.48 10 10v16c0 5.52-4.48 10-10 10h-8.25l-7.4 5.36A2.1 2.1 0 0 1 16 43.66V40h-3C7.48 40 3 35.52 3 30V14C3 8.48 7.48 4 13 4Z"/>
      <path fill="${letter}" d="m14.35 32.5 8.2-19h3.25l8.2 19h-5.2l-1.32-3.45h-6.7l-1.3 3.45h-5.13Zm8.03-7.65h3.48l-1.74-4.66-1.74 4.66Z"/>
    </g>`;
}

function defs() {
  return `
    <defs>
      <linearGradient id="creamGlow" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FBFAF4"/>
        <stop offset="58%" stop-color="${colors.cream}"/>
        <stop offset="100%" stop-color="#E7F0E9"/>
      </linearGradient>
      <linearGradient id="greenGlow" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${colors.emerald}"/>
        <stop offset="100%" stop-color="#0C5B49"/>
      </linearGradient>
      <filter id="shadow" x="-30%" y="-30%" width="160%" height="180%">
        <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#073D32" flood-opacity=".16"/>
      </filter>
      <filter id="softShadow" x="-30%" y="-30%" width="160%" height="180%">
        <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#073D32" flood-opacity=".11"/>
      </filter>
      <style>
        text {
          font-family: "Segoe UI", "Ebrima", "Noto Sans Ethiopic", "Nyala", Arial, sans-serif;
        }
      </style>
    </defs>`;
}

function base(content, options = {}) {
  const { background = "url(#creamGlow)" } = options;
  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
    ${defs()}
    <rect width="${WIDTH}" height="${HEIGHT}" fill="${background}"/>
    ${content}
  </svg>`;
}

function brandLockup(x = 68, y = 50, tone = "dark") {
  const textColor = tone === "light" ? colors.white : colors.emerald;
  const subColor = tone === "light" ? "#BDE0D2" : colors.living;
  const logo =
    tone === "light"
      ? mark(x, y - 7, 58, {
          bubble: colors.cream,
          letter: colors.emerald,
        })
      : mark(x, y - 7, 58);
  return `
    ${logo}
    <text x="${x + 72}" y="${y + 18}" fill="${textColor}" font-size="28" font-weight="750">Afelu</text>
    <text x="${x + 72}" y="${y + 42}" fill="${subColor}" font-size="14" font-weight="600" letter-spacing=".3">SPEAKS YOUR LANGUAGE</text>`;
}

function pill(x, y, width, label, options = {}) {
  const {
    fill = colors.white,
    textColor = colors.emerald,
    stroke = colors.line,
    fontSize = 19,
  } = options;
  return `
    <rect x="${x}" y="${y}" width="${width}" height="48" rx="24" fill="${fill}" stroke="${stroke}"/>
    <text x="${x + width / 2}" y="${y + 31}" text-anchor="middle" fill="${textColor}" font-size="${fontSize}" font-weight="650">${escapeXml(label)}</text>`;
}

function footerUrl(tone = "dark") {
  const fill = tone === "light" ? "#D8EFE6" : colors.living;
  return `<text x="1198" y="710" text-anchor="end" fill="${fill}" font-size="20" font-weight="700">afelu.com</text>`;
}


// ---------------------------------------------------------------------------
// v2 (December 2026): Tigrinya & Amharic positioning.
// Answers below are real Afelu answers from afelu.com; scores are from the
// public benchmark (benchmark/results/latest.json).
// ---------------------------------------------------------------------------

const ETH = 'font-family="Ebrima, Nyala, Noto Sans Ethiopic, sans-serif"';

function heroSvg() {
  return base(`
    ${brandLockup(68, 58, "light")}
    <text x="68" y="250" fill="${colors.white}" font-size="74" font-weight="800">AI that speaks</text>
    <text x="68" y="345" fill="${colors.gold}" font-size="80" font-weight="800" ${ETH}>ትግርኛ ·  አማርኛ</text>
    <text x="68" y="420" fill="#D8EFE6" font-size="30" font-weight="500">Tigrinya and Amharic, kept apart and answered right.</text>
    ${pill(68, 480, 210, "Free to use", { fill: "rgba(255,255,255,.12)", textColor: colors.white, stroke: "rgba(255,255,255,.35)" })}
    ${pill(296, 480, 210, "Open source", { fill: "rgba(255,255,255,.12)", textColor: colors.white, stroke: "rgba(255,255,255,.35)" })}
    ${pill(524, 480, 230, "No sign-up", { fill: "rgba(255,255,255,.12)", textColor: colors.white, stroke: "rgba(255,255,255,.35)" })}
    <text x="68" y="640" fill="#BDE0D2" font-size="22" font-weight="600">60M+ speakers across Eritrea, Ethiopia and the diaspora</text>
    ${footerUrl("light")}
  `, { background: "url(#greenGlow)" });
}

function chatCard(x, y, w, label, question, answer) {
  return `
    <g filter="url(#shadow)">
      <rect x="${x}" y="${y}" width="${w}" height="360" rx="28" fill="${colors.white}"/>
    </g>
    <text x="${x + 32}" y="${y + 52}" fill="${colors.living}" font-size="18" font-weight="800" letter-spacing="1.5">${escapeXml(label)}</text>
    <rect x="${x + 32}" y="${y + 80}" width="${w - 64}" height="${36 + question.length * 40}" rx="20" fill="${colors.emerald}"/>
    <text x="${x + 56}" y="${y + 120}" fill="${colors.white}" font-size="26" ${ETH}>${tspans(question, x + 56, 40)}</text>
    <rect x="${x + 32}" y="${y + 150 + question.length * 40}" width="${w - 64}" height="${36 + answer.length * 40}" rx="20" fill="${colors.paleMint}"/>
    <text x="${x + 56}" y="${y + 190 + question.length * 40}" fill="${colors.ink}" font-size="26" ${ETH}>${tspans(answer, x + 56, 40)}</text>`;
}

function conversationsSvg() {
  return base(`
    ${brandLockup()}
    <text x="68" y="168" fill="${colors.emerald}" font-size="46" font-weight="800">Answers in the language you write in</text>
    ${chatCard(68, 220, 545, "TIGRINYA · ትግርኛ",
      ["ርእሰ ከተማ ኤርትራ እንታይ እያ?", "ብሓጺሩ ግለጸለይ።"],
      ["ርእሰ ከተማ ኤርትራ ኣስመራ እያ።"])}
    ${chatCard(657, 220, 545, "AMHARIC · አማርኛ",
      ["የኢትዮጵያ ዋና ከተማ ማን ናት?", "በአጭሩ አስረዳኝ።"],
      ["የኢትዮጵያ ዋና ከተማ", "አዲስ አበባ ናት።"])}
    ${footerUrl()}
  `);
}

function benchmarkSvg() {
  const rows = [
    ["Afelu", 93.4, true],
    ["Gemma 4 26B (thinking)", 92.5],
    ["Gemma 4 26B (no thinking)", 86.1],
    ["Gemma SEA-LION v4 27B", 73.4],
    ["Llama 4 Scout 17B", 57.7],
  ];
  const max = 640;
  const bars = rows.map(([name, score, me], i) => {
    const y = 250 + i * 82;
    const w = Math.round((score / 100) * max);
    return `
      <text x="68" y="${y + 36}" fill="${colors.ink}" font-size="24" font-weight="${me ? 800 : 600}">${escapeXml(name)}</text>
      <rect x="420" y="${y + 6}" width="${max}" height="44" rx="12" fill="${colors.mint}"/>
      <rect x="420" y="${y + 6}" width="${w}" height="44" rx="12" fill="${me ? colors.gold : colors.living}"/>
      <text x="${420 + w + 16}" y="${y + 38}" fill="${colors.emerald}" font-size="26" font-weight="800">${score.toFixed(1)}%</text>`;
  }).join("");
  return base(`
    ${brandLockup()}
    <text x="68" y="168" fill="${colors.emerald}" font-size="46" font-weight="800">Measured in public</text>
    <text x="68" y="212" fill="${colors.slate}" font-size="22">Open Tigrinya &amp; Amharic benchmark · 41 questions · preliminary, under native-speaker review</text>
    ${bars}
    <text x="68" y="712" fill="${colors.living}" font-size="20" font-weight="700">afelu.com/leaderboard</text>
  `);
}

function apartSvg() {
  const col = (x, title, sub, words, color) => `
    <g filter="url(#softShadow)"><rect x="${x}" y="230" width="520" height="360" rx="28" fill="${colors.white}"/></g>
    <text x="${x + 36}" y="290" fill="${color}" font-size="40" font-weight="800" ${ETH}>${escapeXml(title)}</text>
    <text x="${x + 36}" y="326" fill="${colors.slate}" font-size="20">${escapeXml(sub)}</text>
    <text x="${x + 36}" y="392" fill="${colors.ink}" font-size="34" ${ETH}>${tspans(words, x + 36, 54)}</text>`;
  return base(`
    ${brandLockup()}
    <text x="68" y="168" fill="${colors.emerald}" font-size="46" font-weight="800">Tigrinya is not Amharic</text>
    <text x="68" y="206" fill="${colors.slate}" font-size="22">Most AI tools answer one in the other. Afelu keeps them apart.</text>
    ${col(68, "ትግርኛ", "Tigrinya", ["እዩ · ኣሎ", "እንታይ · ከመይ", "የቐንየለይ"], colors.living)}
    ${col(682, "አማርኛ", "Amharic", ["ነው · አለ", "ምን · እንዴት", "አመሰግናለሁ"], colors.emerald)}
    <text x="68" y="650" fill="${colors.ink}" font-size="22" font-weight="600">Open-weight models · Free · No sign-up · Open source on GitHub</text>
    ${footerUrl()}
  `);
}

function demoFrame(step) {
  const ti = { label: "TIGRINYA · ትግርኛ", q: ["ሰላም! ከመይ ኣለኻ?"], a: ["ሰላም! ጽቡቕ ኣለኹ፣ የቐንየለይ።"] };
  const am = { label: "AMHARIC · አማርኛ", q: ["የኢትዮጵያ ዋና ከተማ ማን ናት?"], a: ["የኢትዮጵያ ዋና ከተማ አዲስ አበባ ናት።"] };
  const conv = step < 3 ? ti : am;
  const showAnswer = step === 2 || step === 4;
  const thinking = step === 1 || step === 3;
  return base(`
    ${brandLockup()}
    <text x="68" y="160" fill="${colors.emerald}" font-size="40" font-weight="800">Write in Tigrinya or Amharic. Afelu answers in kind.</text>
    <g filter="url(#shadow)"><rect x="168" y="210" width="934" height="440" rx="32" fill="${colors.white}"/></g>
    <text x="210" y="266" fill="${colors.living}" font-size="18" font-weight="800" letter-spacing="1.5">${escapeXml(conv.label)}</text>
    <rect x="502" y="300" width="560" height="76" rx="22" fill="${colors.emerald}"/>
    <text x="530" y="350" fill="${colors.white}" font-size="30" ${ETH}>${escapeXml(conv.q[0])}</text>
    ${thinking ? `<text x="210" y="460" fill="${colors.slate}" font-size="26" font-style="italic">Thinking…</text>` : ""}
    ${showAnswer ? `<rect x="210" y="410" width="640" height="76" rx="22" fill="${colors.paleMint}"/>
    <text x="238" y="460" fill="${colors.ink}" font-size="30" ${ETH}>${escapeXml(conv.a[0])}</text>` : ""}
    ${footerUrl()}
  `);
}

async function renderPngV2(svg, outputPath) {
  await sharp(Buffer.from(svg)).png().toFile(outputPath);
}

async function mainV2() {
  const out = path.join(OUTPUT_DIR, "v2");
  await mkdir(out, { recursive: true });
  const gallery = [
    ["01-ai-that-speaks-tigrinya-amharic.png", heroSvg()],
    ["02-answers-in-your-language.png", conversationsSvg()],
    ["03-measured-in-public.png", benchmarkSvg()],
    ["04-tigrinya-is-not-amharic.png", apartSvg()],
  ];
  for (const [file, svg] of gallery) await renderPngV2(svg, path.join(out, file));

  // Animated demo (GIF plays directly in the Product Hunt gallery).
  const frames = [
    [heroSvg(), 2500],
    [demoFrame(0), 1400], [demoFrame(1), 1200], [demoFrame(2), 2600],
    [demoFrame(3), 1200], [demoFrame(4), 2600],
    [benchmarkSvg(), 3500],
  ];
  const buffers = await Promise.all(
    frames.map(([svg]) => sharp(Buffer.from(svg)).resize(1270, 760).png().toBuffer()),
  );
  await sharp(buffers, { join: { animated: true } })
    .gif({ delay: frames.map(([, d]) => d), loop: 0, effort: 7 })
    .toFile(path.join(out, "05-demo.gif"));
  console.log("Wrote", out);
}

await mainV2();
