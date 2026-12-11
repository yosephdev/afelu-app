# Afelu African Language Benchmark

An open benchmark comparing Afelu with other AI models in Amharic, Tigrinya,
Swahili, Yoruba, Hausa and isiZulu. Results are published at `/leaderboard`.

## Status: draft questions, not yet reviewed

All 48 questions in `tasks/` were **drafted with AI assistance** and every one
is marked `"reviewed": false`. Until native speakers check them:

- some wording, spelling or tone marks may be wrong;
- the translation references may favour the phrasing AI models tend to produce;
- the leaderboard shows a "Preliminary" notice.

Do not publish claims such as "Afelu beats GPT in Tigrinya" until the questions
for that language are reviewed and the benchmark has grown (aim for at least
100 questions per language before making public comparisons).

## Reviewing questions (native speakers)

Each language has its own file: `tasks/am.json`, `tasks/ti.json`, `tasks/sw.json`,
`tasks/yo.json`, `tasks/ha.json`, `tasks/zu.json`. For each item:

1. Fix the wording of `prompt`, `options` or `reference` so it reads naturally.
2. Check that `answer` (for multiple choice) is correct and unambiguous.
3. Set `"reviewed": true`.

Add new items with the same shape. Keep `id`s unique. Then run
`npm run bench:check` to validate the files.

## Item types and scoring

| Type        | What the model sees                                | Score (0–1)                                       |
| ----------- | -------------------------------------------------- | ------------------------------------------------- |
| `mcq`       | Question + four options (shuffled per item), A–D   | 1 if the letter matches the correct option, else 0 |
| `translate` | English sentence, asked to translate               | chrF against `reference`; 0 if the wrong script   |
| `open`      | Free question in the language                      | Judge model grades against `rubric` (0–10) ÷ 10   |

A response in the wrong script (for example Latin text for an Amharic question)
scores 0 before any judging. The judge is told that answering in the wrong
language (Amharic for a Tigrinya question, English for Hausa) caps the score at 2.

A model's score for a language is the mean of its item scores; its overall score
is the mean of its language scores, so every language counts equally.

## Running it

Add the keys for the models you want to compare to `.env.local`. Models
without a key or model name are skipped.

```dotenv
AFELU_CHAT_URL=http://localhost:3000/api/chat   # or https://afelu.com/api/chat
ALIBABA_API_KEY=                                # already used by the app; enables glm-raw
ANTHROPIC_API_KEY=
BENCH_CLAUDE_MODEL=claude-sonnet-5-5
OPENAI_API_KEY=
BENCH_OPENAI_MODEL=
GEMINI_API_KEY=
BENCH_GEMINI_MODEL=
BENCH_JUDGE=claude                              # which model grades open answers
```

```bash
npm run dev            # in one terminal, so Afelu answers at localhost:3000
npm run bench          # in another
```

Useful flags:

```bash
npm run bench -- --models afelu,glm-raw --languages am,ti --limit 2
```

`AFELU_CHAT_URL` can point at production instead of localhost. Afelu's chat API
allows 10 requests a minute per IP, so the runner waits 6.5 s between Afelu
requests; a full run takes about 6 minutes for Afelu.

Each run writes:

- `results/latest.json` — the summary the `/leaderboard` page shows;
- `results/runs/<timestamp>.json` — every prompt's raw answer and score, for audit.

Commit both and redeploy to update the public page.

## Models compared

Configured in `models.json`:

- **afelu** — the real product, through its `/api/chat` endpoint.
- **glm-raw** — the same underlying GLM model with no Afelu system prompt.
  The gap between this row and Afelu shows what the Afelu layer adds.
- **claude**, **gpt**, **gemini** — via each provider's OpenAI-compatible
  endpoint. Set the model name with `BENCH_CLAUDE_MODEL`, `BENCH_OPENAI_MODEL`
  and `BENCH_GEMINI_MODEL`.

## Known limitations

- **Judge bias.** The judge grading open answers is itself one of the compared
  models (`BENCH_JUDGE`, default `claude`) and may favour its own style. Mention
  the judge whenever you share results, and spot-check its grades with native
  speakers.
- **Small sample.** Eight items per language is enough to test the pipeline,
  not to rank models with confidence.
- **Script check only.** The automatic language check distinguishes Ge'ez from
  Latin script; telling Amharic from Tigrinya, or Hausa from English, is left to
  the judge.
