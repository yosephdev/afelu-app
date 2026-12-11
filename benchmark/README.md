# Afelu Tigrinya & Amharic Benchmark

An open benchmark comparing how well Afelu and other AI models understand and
write Tigrinya and Amharic. Results are published at `/leaderboard`.

It is also how Afelu picks its model: the free model Afelu runs on
(`AI_MODEL` in `wrangler.jsonc`) should be whichever scores best here.

## Status: draft questions, not yet reviewed

All 41 questions in `tasks/` were **drafted with AI assistance** and every one
is marked `"reviewed": false`. Until native speakers check them:

- some wording or spelling may be wrong;
- the translation references may favour the phrasing AI models tend to produce;
- the leaderboard shows a "Preliminary" notice.

Do not publish claims such as "Afelu beats GPT in Tigrinya" until the questions
are reviewed and the benchmark has grown (aim for at least 100 questions per
language before making public comparisons).

## Reviewing questions (native speakers)

`tasks/ti.json` is Tigrinya and `tasks/am.json` is Amharic. For each item:

1. Fix the wording of `prompt`, `options` or `reference` so it reads naturally.
2. Check that `answer` (for multiple choice) is correct and unambiguous.
3. Set `"reviewed": true`.

Add new items with the same shape. Keep `id`s unique. Then run
`npm run bench:check` to validate the files.

## Item types and scoring

| Type        | What the model sees                                         | Score (0–1)                                        |
| ----------- | ----------------------------------------------------------- | -------------------------------------------------- |
| `mcq`       | Question + four options (shuffled per item), A–D            | 1 if the letter matches the correct option, else 0 |
| `translate` | English → language, or language → English if `"target": "English"` | chrF against `reference`; 0 if the wrong script |
| `open`      | Free question in the language                               | Judge model grades against `rubric` (0–10) ÷ 10    |

A response in the wrong script (for example Latin text for a Tigrinya question)
scores 0 before any judging. The judge is told that answering in the wrong
language (Amharic for a Tigrinya question, or the reverse) caps the score at 2.

A model's score for a language is the mean of its item scores; its overall score
is the mean of its language scores, so both languages count equally.

## Running it

Free Workers AI models run through your Cloudflare login, with no API key:

```bash
npx wrangler login     # once
npm run dev            # in one terminal, so Afelu answers at localhost:3000
npm run bench          # in another
```

Useful flags:

```bash
npm run bench -- --models gemma-4,sea-lion --languages ti --limit 5
```

Paid models are optional. Add their keys to `.env.local` to include them;
models without a key are skipped:

```dotenv
AFELU_CHAT_URL=http://localhost:3000/api/chat   # or https://afelu.com/api/chat
ANTHROPIC_API_KEY=
BENCH_CLAUDE_MODEL=claude-sonnet-5-5
OPENAI_API_KEY=
BENCH_OPENAI_MODEL=
GEMINI_API_KEY=
BENCH_GEMINI_MODEL=
BENCH_JUDGE=claude                              # which model grades open answers
```

Open-ended questions need a judge. With no paid key, they are skipped and the
leaderboard shows "–" for open answers.

Afelu's chat API allows 10 requests a minute per IP, so the runner waits 6.5 s
between Afelu requests. Workers AI calls use your free daily allowance
(a full run of one free model uses roughly 300–600 neurons of the 10,000).

Each run writes:

- `results/latest.json` — the summary the `/leaderboard` page shows;
- `results/runs/<timestamp>.json` — every prompt's raw answer and score, for audit.

Commit both and redeploy to update the public page.

## Models compared

Configured in `models.json`:

- **afelu** — the real product, through its `/api/chat` endpoint.
- **gemma-4**, **gemma-4-fast**, **sea-lion**, **llama-4-scout** — free,
  open-weight models on Workers AI. The gap between Afelu and the model it runs
  on shows what Afelu's own instructions add.
- **claude**, **gpt**, **gemini** — optional paid comparisons via each
  provider's OpenAI-compatible endpoint.

## Known limitations

- **Judge bias.** The judge grading open answers is itself one of the compared
  models and may favour its own style. Mention the judge whenever you share
  results, and spot-check its grades with native speakers.
- **Small sample.** About 20 items per language is enough to choose between
  models, not to rank them with confidence.
- **Script check only.** The automatic check distinguishes Ge'ez from Latin
  script; telling Tigrinya from Amharic is left to the judge.
