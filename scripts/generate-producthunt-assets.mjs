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
          font-family: "Segoe UI", "Noto Sans Ethiopic", "Nyala", Arial, sans-serif;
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

function promiseGallerySvg() {
  return base(`
    <circle cx="1110" cy="96" r="185" fill="${colors.gold}" opacity=".18"/>
    <circle cx="180" cy="710" r="210" fill="${colors.mint}" opacity=".72"/>
    ${brandLockup()}
    <g transform="translate(70 182)">
      <rect width="232" height="42" rx="21" fill="${colors.white}" stroke="${colors.line}"/>
      <circle cx="24" cy="21" r="7" fill="${colors.gold}"/>
      <text x="43" y="27" fill="${colors.emerald}" font-size="15" font-weight="750" letter-spacing="1">MULTILINGUAL AI</text>
    </g>
    <text x="68" y="306" fill="${colors.ink}" font-size="70" font-weight="780" letter-spacing="-3">
      ${tspans(["AI that speaks", "your language."], 68, 74)}
    </text>
    <text x="72" y="493" fill="${colors.slate}" font-size="25" font-weight="450">
      ${tspans(
        [
          "Ask, learn, write, and build in the language",
          "that feels natural.",
        ],
        72,
        36,
      )}
    </text>
    <g transform="translate(70 585)">
      ${pill(0, 0, 118, "English")}
      ${pill(130, 0, 142, "አማርኛ")}
      ${pill(284, 0, 143, "ትግርኛ")}
      ${pill(439, 0, 146, "Kiswahili")}
    </g>

    <g transform="translate(760 112)" filter="url(#shadow)">
      <rect width="430" height="524" rx="34" fill="${colors.white}" stroke="#DCE8E2"/>
      <rect width="430" height="82" rx="34" fill="${colors.emerald}"/>
      <rect y="48" width="430" height="34" fill="${colors.emerald}"/>
      ${mark(26, 17, 50, { bubble: colors.cream, letter: colors.emerald })}
      <text x="90" y="43" fill="${colors.white}" font-size="22" font-weight="750">Afelu</text>
      <text x="90" y="64" fill="#BDE0D2" font-size="13">Ready in your language</text>
      <rect x="28" y="116" width="320" height="86" rx="22" fill="${colors.paleMint}"/>
      <text x="48" y="149" fill="${colors.ink}" font-size="17" font-weight="550">
        ${tspans(["Selam! ሰላም! What would you", "like to explore today?"], 48, 25)}
      </text>
      <rect x="96" y="226" width="306" height="92" rx="22" fill="${colors.emerald}"/>
      <text x="118" y="260" fill="${colors.white}" font-size="17" font-weight="550">
        ${tspans(["Help me plan a better study", "week—in Kiswahili."], 118, 25)}
      </text>
      <rect x="28" y="342" width="345" height="88" rx="22" fill="${colors.paleMint}"/>
      <text x="48" y="376" fill="${colors.ink}" font-size="17" font-weight="550">
        ${tspans(["Tuanze na malengo matatu", "rahisi na ratiba ya kila siku…"], 48, 25)}
      </text>
      <rect x="28" y="456" width="374" height="46" rx="23" fill="#F9FAF8" stroke="${colors.line}"/>
      <text x="50" y="485" fill="#7B8B87" font-size="15">Ask Afelu anything…</text>
      <circle cx="378" cy="479" r="15" fill="${colors.gold}"/>
      <path d="M372 479h11m-4-5 5 5-5 5" fill="none" stroke="${colors.emerald}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    ${footerUrl()}
  `);
}

function conversationCard(x, y, width, language, prompt, answerLines) {
  const answerHeight = 52 + answerLines.length * 28;
  return `
    <g transform="translate(${x} ${y})" filter="url(#softShadow)">
      <rect width="${width}" height="478" rx="28" fill="${colors.white}" stroke="#D8E5DF"/>
      <rect width="${width}" height="70" rx="28" fill="${colors.emerald}"/>
      <rect y="42" width="${width}" height="28" fill="${colors.emerald}"/>
      ${mark(22, 10, 48, { bubble: colors.cream, letter: colors.emerald })}
      <text x="82" y="35" fill="${colors.white}" font-size="20" font-weight="750">Afelu</text>
      <rect x="${width - 126}" y="17" width="102" height="36" rx="18" fill="#155F4F"/>
      <text x="${width - 75}" y="41" text-anchor="middle" fill="#DDF2EA" font-size="14" font-weight="650">${escapeXml(language)}</text>
      <rect x="92" y="98" width="${width - 120}" height="82" rx="21" fill="${colors.emerald}"/>
      <text x="112" y="126" fill="${colors.white}" font-size="16" font-weight="550">
        ${tspans(prompt, 112, 23)}
      </text>
      <rect x="26" y="204" width="${width - 62}" height="${answerHeight}" rx="21" fill="${colors.paleMint}"/>
      <text x="48" y="236" fill="${colors.ink}" font-size="16" font-weight="560">
        ${tspans(answerLines, 48, 28)}
      </text>
      <rect x="26" y="424" width="${width - 52}" height="34" rx="17" fill="#FAFBF9" stroke="${colors.line}"/>
      <text x="44" y="446" fill="#86928F" font-size="13">Ask a follow-up…</text>
    </g>`;
}

function conversationGallerySvg() {
  return base(`
    ${brandLockup()}
    <text x="68" y="178" fill="${colors.ink}" font-size="52" font-weight="780" letter-spacing="-2">One conversation. Two languages.</text>
    <text x="70" y="218" fill="${colors.slate}" font-size="22">Real prompts. Real Afelu answers.</text>
    ${conversationCard(
      68,
      254,
      548,
      "English",
      ["Give me a simple 3-step plan to", "start a small coffee business."],
      [
        "1. Source quality beans from local farmers.",
        "2. Roast and package with simple branding.",
        "3. Sell through cafés, markets, and online.",
      ],
    )}
    ${conversationCard(
      654,
      254,
      548,
      "Kiswahili",
      ["Nipe mpango rahisi wa siku 3 wa", "kujiandaa kwa mtihani."],
      [
        "Siku 1: Soma mada muhimu; andika maelezo.",
        "Siku 2: Fanya maswali; tambua yaliyo magumu.",
        "Siku 3: Rudia, pumzika, na jitayarishe.",
      ],
    )}
    ${footerUrl()}
  `);
}

function iconBook(x, y) {
  return `<g transform="translate(${x} ${y})" fill="none" stroke="${colors.emerald}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8c12-5 21-2 26 4v38c-6-6-16-8-26-3V8Z"/><path d="M56 8c-12-5-21-2-26 4v38c6-6 16-8 26-3V8Z"/></g>`;
}

function iconPen(x, y) {
  return `<g transform="translate(${x} ${y})" fill="none" stroke="${colors.emerald}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="m8 48 5-17L40 4l14 14-27 27-19 3Z"/><path d="m34 10 14 14M13 31l14 14"/></g>`;
}

function iconSpark(x, y) {
  return `<g transform="translate(${x} ${y})" fill="none" stroke="${colors.emerald}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M30 4c2 16 9 23 25 25-16 2-23 9-25 25-2-16-9-23-25-25 16-2 23-9 25-25Z"/><path d="M52 2v12M46 8h12"/></g>`;
}

function practicalCard(x, title, label, description, icon) {
  return `
    <g transform="translate(${x} 276)" filter="url(#softShadow)">
      <rect width="352" height="354" rx="30" fill="${colors.white}" stroke="#D9E6E0"/>
      <circle cx="66" cy="68" r="40" fill="${colors.gold}" opacity=".88"/>
      ${icon(36, 38)}
      <text x="34" y="150" fill="${colors.living}" font-size="14" font-weight="800" letter-spacing="1.6">${escapeXml(label)}</text>
      <text x="34" y="198" fill="${colors.ink}" font-size="34" font-weight="760">${escapeXml(title)}</text>
      <text x="34" y="242" fill="${colors.slate}" font-size="19" font-weight="450">
        ${tspans(description, 34, 29)}
      </text>
      <rect x="34" y="304" width="132" height="4" rx="2" fill="${colors.gold}"/>
    </g>`;
}

function practicalUsesGallerySvg() {
  return base(`
    ${brandLockup()}
    <text x="68" y="178" fill="${colors.ink}" font-size="57" font-weight="780" letter-spacing="-2.4">From questions to progress.</text>
    <text x="70" y="222" fill="${colors.slate}" font-size="23">Three practical ways to use Afelu today.</text>
    ${practicalCard(
      68,
      "Learn",
      "UNDERSTAND",
      ["Explain difficult ideas", "clearly—in the language", "that feels natural."],
      iconBook,
    )}
    ${practicalCard(
      458,
      "Write",
      "COMMUNICATE",
      ["Draft a CV, email,", "application, lesson, or", "business post."],
      iconPen,
    )}
    ${practicalCard(
      848,
      "Build",
      "MOVE FORWARD",
      ["Turn an idea into a", "simple plan with useful", "next steps."],
      iconSpark,
    )}
    ${footerUrl()}
  `);
}

function feedbackGallerySvg() {
  return base(
    `
    <circle cx="1110" cy="92" r="220" fill="${colors.gold}" opacity=".16"/>
    <circle cx="170" cy="718" r="220" fill="#1C6B58" opacity=".55"/>
    ${brandLockup(68, 50, "light")}
    <text x="68" y="220" fill="${colors.white}" font-size="63" font-weight="780" letter-spacing="-2.5">
      ${tspans(["Seven languages.", "Shaped by your feedback."], 68, 70)}
    </text>
    <text x="72" y="386" fill="#CDE6DC" font-size="23">
      ${tspans(
        [
          "Try a real question. Tell us what feels natural—",
          "and what Afelu should improve next.",
        ],
        72,
        34,
      )}
    </text>
    <g transform="translate(70 490)">
      ${pill(0, 0, 132, "English", { fill: "#155F4F", textColor: colors.white, stroke: "#287663" })}
      ${pill(144, 0, 142, "አማርኛ", { fill: "#155F4F", textColor: colors.white, stroke: "#287663" })}
      ${pill(298, 0, 143, "ትግርኛ", { fill: "#155F4F", textColor: colors.white, stroke: "#287663" })}
      ${pill(453, 0, 146, "Kiswahili", { fill: "#155F4F", textColor: colors.white, stroke: "#287663" })}
      ${pill(0, 62, 132, "Yorùbá", { fill: "#155F4F", textColor: colors.white, stroke: "#287663" })}
      ${pill(144, 62, 116, "Hausa", { fill: "#155F4F", textColor: colors.white, stroke: "#287663" })}
      ${pill(272, 62, 126, "isiZulu", { fill: "#155F4F", textColor: colors.white, stroke: "#287663" })}
    </g>
    <g transform="translate(815 214)" filter="url(#shadow)">
      <rect width="356" height="356" rx="58" fill="${colors.cream}"/>
      ${mark(58, 56, 240)}
      <rect x="58" y="296" width="240" height="44" rx="22" fill="${colors.gold}"/>
      <text x="178" y="325" text-anchor="middle" fill="${colors.emerald}" font-size="18" font-weight="800">TRY AFELU FREE</text>
    </g>
    ${footerUrl("light")}
  `,
    { background: "url(#greenGlow)" },
  );
}

function demoHeader(activeLanguage = "Auto") {
  return `
    <rect width="${WIDTH}" height="82" fill="${colors.emerald}"/>
    ${brandLockup(42, 18, "light")}
    <rect x="1048" y="21" width="168" height="42" rx="21" fill="#155F4F" stroke="#2D7968"/>
    <text x="1132" y="48" text-anchor="middle" fill="${colors.white}" font-size="16" font-weight="650">${escapeXml(activeLanguage)}</text>`;
}

function userBubble(lines, y, options = {}) {
  const { width = 560 } = options;
  const x = 1166 - width;
  const height = 38 + lines.length * 27;
  return `
    <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="24" fill="${colors.emerald}"/>
    <text x="${x + 24}" y="${y + 34}" fill="${colors.white}" font-size="19" font-weight="550">
      ${tspans(lines, x + 24, 27)}
    </text>`;
}

function assistantBubble(lines, y, options = {}) {
  const { width = 770 } = options;
  const height = 38 + lines.length * 27;
  return `
    ${mark(74, y + 4, 44)}
    <rect x="130" y="${y}" width="${width}" height="${height}" rx="24" fill="${colors.paleMint}" stroke="#D5E6DF"/>
    <text x="156" y="${y + 34}" fill="${colors.ink}" font-size="18" font-weight="520">
      ${tspans(lines, 156, 27)}
    </text>`;
}

function inputBar(value = "", language = "Auto", partial = false) {
  const placeholder = value || "Ask in any supported language…";
  const valueColor = value ? colors.ink : "#87938F";
  return `
    <rect x="70" y="652" width="1130" height="72" rx="28" fill="${colors.white}" stroke="${colors.line}" stroke-width="2"/>
    <rect x="88" y="670" width="116" height="36" rx="18" fill="${colors.paleMint}" stroke="${colors.line}"/>
    <text x="146" y="694" text-anchor="middle" fill="${colors.emerald}" font-size="14" font-weight="700">${escapeXml(language)}</text>
    <text x="226" y="696" fill="${valueColor}" font-size="18">${escapeXml(placeholder)}${partial ? "|" : ""}</text>
    <circle cx="1165" cy="688" r="24" fill="${colors.gold}"/>
    <path d="M1156 688h17m-6-7 7 7-7 7" fill="none" stroke="${colors.emerald}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function demoFrameSvg({
  title,
  subtitle,
  language = "Auto",
  input = "",
  inputLanguage = language,
  partial = false,
  user,
  assistant,
  assistantY = 310,
}) {
  return base(`
    ${demoHeader(language)}
    <rect x="0" y="82" width="${WIDTH}" height="678" fill="#F7F5ED"/>
    <text x="70" y="142" fill="${colors.ink}" font-size="28" font-weight="760">${escapeXml(title)}</text>
    <text x="70" y="174" fill="${colors.slate}" font-size="16">${escapeXml(subtitle)}</text>
    ${user ? userBubble(user.lines, user.y, { width: user.width }) : ""}
    ${assistant ? assistantBubble(assistant, assistantY) : ""}
    ${inputBar(input, inputLanguage, partial)}
    <rect x="1000" y="104" width="200" height="36" rx="18" fill="${colors.white}" stroke="${colors.line}"/>
    <circle cx="1020" cy="122" r="5" fill="#E54747"/>
    <text x="1034" y="128" fill="${colors.slate}" font-size="13" font-weight="650">LIVE DEMO · AFELU.COM</text>
  `);
}

function introFrameSvg() {
  return promiseGallerySvg();
}

function outroFrameSvg() {
  return base(
    `
    <circle cx="1080" cy="110" r="235" fill="${colors.gold}" opacity=".15"/>
    ${mark(498, 122, 274, { bubble: colors.cream, letter: colors.emerald })}
    <text x="635" y="470" text-anchor="middle" fill="${colors.white}" font-size="54" font-weight="780">Ask in your language.</text>
    <text x="635" y="520" text-anchor="middle" fill="#CEE8DE" font-size="23">Free to try · no sign-up</text>
    <rect x="475" y="574" width="320" height="66" rx="33" fill="${colors.gold}"/>
    <text x="635" y="617" text-anchor="middle" fill="${colors.emerald}" font-size="23" font-weight="800">TRY AFELU AT AFELU.COM</text>
  `,
    { background: "url(#greenGlow)" },
  );
}

async function renderPng(svg, outputPath) {
  await sharp(Buffer.from(svg)).png().toFile(outputPath);
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });
  await mkdir(VIDEO_FRAME_DIR, { recursive: true });

  const gallery = [
    ["01-ai-that-speaks-your-language.png", promiseGallerySvg()],
    ["02-real-multilingual-conversation.png", conversationGallerySvg()],
    ["03-three-practical-use-cases.png", practicalUsesGallerySvg()],
    ["04-seven-languages-feedback.png", feedbackGallerySvg()],
  ];

  for (const [filename, svg] of gallery) {
    await renderPng(svg, path.join(OUTPUT_DIR, filename));
  }

  const frames = [
    ["01-intro.png", introFrameSvg(), 4],
    [
      "02-chat-ready.png",
      demoFrameSvg({
        title: "Ask, learn, write, and build",
        subtitle: "Start in English—or choose the language that feels natural.",
        language: "Auto-detect",
      }),
      3,
    ],
    [
      "03-english-typing.png",
      demoFrameSvg({
        title: "A practical question in English",
        subtitle: "Afelu helps turn ideas into clear next steps.",
        language: "English",
        input: "Give me a simple 3-step plan to start a",
        inputLanguage: "English",
        partial: true,
      }),
      3,
    ],
    [
      "04-english-prompt.png",
      demoFrameSvg({
        title: "A practical question in English",
        subtitle: "Afelu helps turn ideas into clear next steps.",
        language: "English",
        user: {
          lines: [
            "Give me a simple 3-step plan to start a",
            "small coffee business.",
          ],
          y: 216,
          width: 580,
        },
        inputLanguage: "English",
      }),
      3,
    ],
    [
      "05-english-answer.png",
      demoFrameSvg({
        title: "A useful answer in seconds",
        subtitle: "Short, practical, and easy to continue.",
        language: "English",
        user: {
          lines: [
            "Give me a simple 3-step plan to start a",
            "small coffee business.",
          ],
          y: 206,
          width: 580,
        },
        assistant: [
          "1. Source quality beans from local farmers or cooperatives.",
          "2. Roast and package—start small with simple branding.",
          "3. Sell through cafés, markets, and online.",
        ],
        assistantY: 332,
        inputLanguage: "English",
      }),
      6,
    ],
    [
      "06-switch-swahili.png",
      demoFrameSvg({
        title: "Now switch languages",
        subtitle: "The same conversation flow, now in Kiswahili.",
        language: "Kiswahili",
        inputLanguage: "Kiswahili",
      }),
      3,
    ],
    [
      "07-swahili-typing.png",
      demoFrameSvg({
        title: "Uliza kwa Kiswahili",
        subtitle: "Afelu follows your selected response language.",
        language: "Kiswahili",
        input: "Nipe mpango rahisi wa siku 3 wa kujiandaa",
        inputLanguage: "Kiswahili",
        partial: true,
      }),
      3,
    ],
    [
      "08-swahili-prompt.png",
      demoFrameSvg({
        title: "Uliza kwa Kiswahili",
        subtitle: "Afelu follows your selected response language.",
        language: "Kiswahili",
        user: {
          lines: [
            "Nipe mpango rahisi wa siku 3 wa",
            "kujiandaa kwa mtihani.",
          ],
          y: 216,
          width: 560,
        },
        inputLanguage: "Kiswahili",
      }),
      3,
    ],
    [
      "09-swahili-answer.png",
      demoFrameSvg({
        title: "Jibu linaloeleweka",
        subtitle: "A clear plan in the language you chose.",
        language: "Kiswahili",
        user: {
          lines: [
            "Nipe mpango rahisi wa siku 3 wa",
            "kujiandaa kwa mtihani.",
          ],
          y: 198,
          width: 560,
        },
        assistant: [
          "Siku 1: Soma mada muhimu na andika maelezo mafupi.",
          "Siku 2: Fanya maswali ya zamani; tambua yaliyo magumu.",
          "Siku 3: Rudia maelezo, pumzika, na jitayarishe.",
        ],
        assistantY: 322,
        inputLanguage: "Kiswahili",
      }),
      6,
    ],
    ["10-outro.png", outroFrameSvg(), 4],
  ];

  const concatLines = [];
  for (const [filename, svg, duration] of frames) {
    const outputPath = path.join(VIDEO_FRAME_DIR, filename);
    await renderPng(svg, outputPath);
    concatLines.push(`file '${outputPath.replaceAll("\\", "/")}'`);
    concatLines.push(`duration ${duration}`);
  }

  const [lastFilename] = frames.at(-1);
  concatLines.push(
    `file '${path.join(VIDEO_FRAME_DIR, lastFilename).replaceAll("\\", "/")}'`,
  );
  await writeFile(
    path.join(VIDEO_FRAME_DIR, "concat.txt"),
    `${concatLines.join("\n")}\n`,
    "utf8",
  );

  console.log(
    JSON.stringify(
      {
        gallery: gallery.map(([filename]) => path.join(OUTPUT_DIR, filename)),
        videoFrames: VIDEO_FRAME_DIR,
        durationSeconds: frames.reduce(
          (total, [, , duration]) => total + duration,
          0,
        ),
      },
      null,
      2,
    ),
  );
}

await main();
