#!/usr/bin/env node
// Afelu African-language benchmark runner.
//
//   npm run bench:check                     validate the task files only
//   npm run bench                           run every configured model
//   npm run bench -- --models afelu,claude --languages am,ti --limit 3
//
// See benchmark/README.md for configuration and methodology.

import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import OpenAI from 'openai';

import { chrF } from './chrf.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const BENCH_DIR = path.join(ROOT, 'benchmark');
const BENCHMARK_VERSION = '0.1.0';
const LETTERS = ['A', 'B', 'C', 'D'];

const args = parseArgs(process.argv.slice(2));
const suites = await loadSuites();
const problems = validateSuites(suites);

if (problems.length) {
  console.error(`Task files have ${problems.length} problem(s):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

const totalItems = suites.reduce((sum, suite) => sum + suite.items.length, 0);
console.log(`Loaded ${totalItems} items in ${suites.length} languages.`);
if (args.check) process.exit(0);

const { models: modelConfigs } = JSON.parse(
  await readFile(path.join(BENCH_DIR, 'models.json'), 'utf8'),
);
const models = resolveModels(modelConfigs, args.models);
if (!models.length) {
  console.error('No models are runnable. Set the API keys and model names in .env.local.');
  process.exit(1);
}

const judge = resolveJudge(modelConfigs);
if (!judge) {
  console.warn(
    'No judge model available: open-ended items will be skipped. Set BENCH_JUDGE to a model id from benchmark/models.json.',
  );
}

const selected = suites
  .filter((suite) => !args.languages || args.languages.includes(suite.code))
  .map((suite) => ({
    ...suite,
    items: args.limit ? suite.items.slice(0, args.limit) : suite.items,
  }));

const startedAt = new Date();
const responses = [];

for (const model of models) {
  console.log(`\n▶ ${model.label} (${model.model ?? model.url})`);
  for (const suite of selected) {
    for (const item of suite.items) {
      const prompt = buildPrompt(item, suite);
      const record = {
        model: model.id,
        language: suite.code,
        item: item.id,
        type: item.type,
        reviewed: item.reviewed,
      };
      try {
        record.response = await ask(model, prompt);
        Object.assign(record, await score(item, suite, record.response));
      } catch (error) {
        record.error = errorMessage(error);
        record.score = 0;
      }
      responses.push(record);
      const mark = record.error ? '✗ error' : record.score === null ? '· skipped' : record.score.toFixed(2);
      console.log(`  ${item.id.padEnd(12)} ${mark}${record.error ? ` (${record.error})` : ''}`);
      if (model.delayMs) await sleep(model.delayMs);
    }
  }
}

const summary = summarise(models, selected, responses);
const stamp = startedAt.toISOString().replace(/[:.]/g, '-');
const resultsDir = path.join(BENCH_DIR, 'results');
await mkdir(path.join(resultsDir, 'runs'), { recursive: true });
await writeFile(
  path.join(resultsDir, 'runs', `${stamp}.json`),
  `${JSON.stringify({ ...summary, responses }, null, 2)}\n`,
);
await writeFile(path.join(resultsDir, 'latest.json'), `${JSON.stringify(summary, null, 2)}\n`);

console.log('\nOverall:');
for (const row of summary.models) {
  console.log(`  ${row.label.padEnd(24)} ${formatPct(row.overall)}  (${row.errors} errors)`);
}
console.log(`\nWrote benchmark/results/latest.json and benchmark/results/runs/${stamp}.json`);

// ---------------------------------------------------------------------------

function parseArgs(argv) {
  const out = { check: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--check') out.check = true;
    else if (arg === '--models') out.models = argv[++i].split(',');
    else if (arg === '--languages') out.languages = argv[++i].split(',');
    else if (arg === '--limit') out.limit = Number(argv[++i]);
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return out;
}

async function loadSuites() {
  const dir = path.join(BENCH_DIR, 'tasks');
  const files = (await readdir(dir)).filter((file) => file.endsWith('.json')).sort();
  return Promise.all(
    files.map(async (file) => JSON.parse(await readFile(path.join(dir, file), 'utf8'))),
  );
}

function validateSuites(all) {
  const issues = [];
  const ids = new Set();
  for (const suite of all) {
    if (!suite.language || !suite.code) issues.push('A task file is missing language or code');
    if (!['ethiopic', 'latin'].includes(suite.script)) {
      issues.push(`${suite.code}: script must be "ethiopic" or "latin"`);
    }
    for (const item of suite.items ?? []) {
      const where = `${suite.code}/${item.id ?? '(no id)'}`;
      if (!item.id) issues.push(`${where}: missing id`);
      if (ids.has(item.id)) issues.push(`${where}: duplicate id`);
      ids.add(item.id);
      if (typeof item.reviewed !== 'boolean') issues.push(`${where}: reviewed must be true or false`);
      if (item.type === 'mcq') {
        if (!item.prompt) issues.push(`${where}: missing prompt`);
        if (!Array.isArray(item.options) || item.options.length !== 4) {
          issues.push(`${where}: mcq needs exactly 4 options`);
        }
        if (!LETTERS.includes(item.answer)) issues.push(`${where}: answer must be A-D`);
      } else if (item.type === 'translate') {
        if (!item.source || !item.reference) issues.push(`${where}: needs source and reference`);
      } else if (item.type === 'open') {
        if (!item.prompt || !item.rubric) issues.push(`${where}: needs prompt and rubric`);
      } else {
        issues.push(`${where}: unknown type "${item.type}"`);
      }
    }
  }
  return issues;
}

function resolveModels(configs, only) {
  const runnable = [];
  for (const config of configs) {
    if (only && !only.includes(config.id)) continue;
    const resolved = resolveModel(config);
    if (resolved.missing) {
      console.warn(`Skipping ${config.id}: ${resolved.missing}`);
      continue;
    }
    runnable.push(resolved);
  }
  return runnable;
}

function resolveModel(config) {
  if (config.type === 'afelu') {
    return { ...config, url: process.env[config.urlEnv] || config.url };
  }
  const apiKey = process.env[config.apiKeyEnv];
  const model = (config.modelEnv && process.env[config.modelEnv]) || config.model;
  if (!apiKey) return { missing: `${config.apiKeyEnv} is not set` };
  if (!model) return { missing: `${config.modelEnv} is not set` };
  return {
    ...config,
    model,
    client: new OpenAI({
      apiKey,
      baseURL: (config.baseURLEnv && process.env[config.baseURLEnv]) || config.baseURL,
      timeout: 90_000,
      maxRetries: 2,
    }),
  };
}

function resolveJudge(configs) {
  const preferred = process.env.BENCH_JUDGE
    ? [process.env.BENCH_JUDGE]
    : ['claude', 'gpt', 'gemini'];
  for (const id of preferred) {
    const config = configs.find((entry) => entry.id === id && entry.type === 'openai');
    if (!config) continue;
    const resolved = resolveModel(config);
    if (!resolved.missing) return resolved;
  }
  return undefined;
}

function buildPrompt(item, suite) {
  if (item.type === 'mcq') {
    const options = shuffledOptions(item)
      .map(({ text }, i) => `${LETTERS[i]}) ${text}`)
      .join('\n');
    return `${item.prompt}\n\n${options}\n\nAnswer with the letter only (A, B, C or D).`;
  }
  if (item.type === 'translate') {
    return `Translate the following English sentence into ${suite.language}. Reply with the translation only.\n\n${item.source}`;
  }
  return item.prompt;
}

async function ask(model, prompt) {
  if (model.type === 'afelu') return askAfelu(model.url, prompt);
  const completion = await model.client.chat.completions.create({
    model: model.model,
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 1_200,
  });
  return completion.choices[0]?.message?.content?.trim() ?? '';
}

async function askAfelu(url, prompt) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: prompt }),
    signal: AbortSignal.timeout(90_000),
  });
  if (!response.ok) throw new Error(`Afelu returned HTTP ${response.status}`);

  let text = '';
  for (const line of (await response.text()).split('\n')) {
    if (!line.startsWith('data: ')) continue;
    const payload = line.slice(6).trim();
    if (payload === '[DONE]') break;
    const event = JSON.parse(payload);
    if (event.error) throw new Error(`Afelu stream error: ${event.error}`);
    if (event.delta) text += event.delta;
  }
  return text.trim();
}

async function score(item, suite, response) {
  if (item.type === 'mcq') {
    const picked = extractLetter(response);
    const correct = LETTERS[shuffledOptions(item).findIndex(({ isAnswer }) => isAnswer)];
    return { picked, correct, score: picked === correct ? 1 : 0 };
  }
  if (item.type === 'translate') {
    const scriptOk = matchesScript(response, suite.script);
    const value = scriptOk ? chrF(stripQuotes(response), item.reference) : 0;
    return { scriptOk, score: round(value) };
  }
  if (!judge) return { score: null };
  if (!matchesScript(response, suite.script)) return { scriptOk: false, score: 0 };
  const verdict = await judgeOpen(item, suite, response);
  return { scriptOk: true, judgeScore: verdict.score, judgeReason: verdict.reason, score: round(verdict.score / 10) };
}

async function judgeOpen(item, suite, response) {
  const completion = await judge.client.chat.completions.create({
    model: judge.model,
    temperature: 0,
    max_tokens: 300,
    messages: [
      {
        role: 'system',
        content:
          'You grade answers for an African-language AI benchmark. Be strict about language: an answer in the wrong language (for example Amharic when Tigrinya was asked, or English when Hausa was asked) scores at most 2. Reply with JSON only: {"score": <integer 0-10>, "reason": "<one sentence>"}.',
      },
      {
        role: 'user',
        content: `Expected language: ${suite.language}\n\nQuestion:\n${item.prompt}\n\nRubric:\n${item.rubric}\n\nAnswer to grade:\n${response}`,
      },
    ],
  });
  const raw = completion.choices[0]?.message?.content ?? '';
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('Judge returned no JSON');
  const parsed = JSON.parse(match[0]);
  const value = Number(parsed.score);
  if (!Number.isFinite(value) || value < 0 || value > 10) throw new Error('Judge score out of range');
  return { score: value, reason: String(parsed.reason ?? '') };
}

// Options are shown in a fixed pseudo-random order per item, so where the correct
// answer sits in the task file cannot bias results (e.g. a model that always
// answers "B"). The order depends only on the item id and the option text.
function shuffledOptions(item) {
  const answerIndex = LETTERS.indexOf(item.answer);
  return item.options
    .map((text, i) => ({ text, isAnswer: i === answerIndex, key: hash(`${item.id}:${text}`) }))
    .sort((a, b) => a.key - b.key);
}

function hash(text) {
  let h = 2166136261;
  for (const ch of text) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function extractLetter(response) {
  const cleaned = response.replace(/[*_`]/g, '').trim();
  const leading = cleaned.match(/^\(?([ABCD])\b/i);
  if (leading) return leading[1].toUpperCase();
  const any = [...cleaned.matchAll(/\b([ABCD])\)/g)];
  return any.length === 1 ? any[0][1] : null;
}

function matchesScript(text, script) {
  const letters = [...text].filter((ch) => /\p{L}/u.test(ch));
  if (!letters.length) return false;
  const ethiopic = letters.filter((ch) => /[ሀ-፿ᎀ-᎟ⶀ-⷟]/.test(ch)).length;
  const ratio = ethiopic / letters.length;
  return script === 'ethiopic' ? ratio >= 0.5 : ratio < 0.2;
}

function stripQuotes(text) {
  return text.replace(/^["'«“]+|["'»”]+$/g, '').trim();
}

function summarise(modelList, suiteList, records) {
  const reviewedItems = suiteList.reduce(
    (sum, suite) => sum + suite.items.filter((item) => item.reviewed).length,
    0,
  );
  const itemCount = suiteList.reduce((sum, suite) => sum + suite.items.length, 0);

  return {
    benchmarkVersion: BENCHMARK_VERSION,
    generatedAt: startedAt.toISOString(),
    itemCount,
    reviewedItems,
    judge: judge ? { id: judge.id, label: judge.label, model: judge.model } : null,
    languages: suiteList.map((suite) => ({ code: suite.code, name: suite.language })),
    models: modelList.map((model) => {
      const mine = records.filter((record) => record.model === model.id);
      const scored = mine.filter((record) => record.score !== null);
      const byLanguage = Object.fromEntries(
        suiteList.map((suite) => [
          suite.code,
          mean(scored.filter((record) => record.language === suite.code).map((r) => r.score)),
        ]),
      );
      const byType = Object.fromEntries(
        ['mcq', 'translate', 'open'].map((type) => [
          type,
          mean(scored.filter((record) => record.type === type).map((r) => r.score)),
        ]),
      );
      const languageScores = Object.values(byLanguage).filter((value) => value !== null);
      return {
        id: model.id,
        label: model.label,
        model: model.model ?? null,
        overall: mean(languageScores),
        byLanguage,
        byType,
        scoredItems: scored.length,
        errors: mine.filter((record) => record.error).length,
      };
    }).sort((a, b) => (b.overall ?? -1) - (a.overall ?? -1)),
  };
}

function mean(values) {
  return values.length ? round(values.reduce((a, b) => a + b, 0) / values.length) : null;
}

function round(value) {
  return Math.round(value * 1000) / 1000;
}

function formatPct(value) {
  return value === null ? '   –' : `${(value * 100).toFixed(1).padStart(5)}%`;
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
