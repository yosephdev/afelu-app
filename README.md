# Afelu

Afelu is a free AI companion for Tigrinya and Amharic speakers. It also
answers in English.

Brand positioning and assets are documented in [`docs/brand.md`](docs/brand.md).

The separate marketplace is branded as **Afelu Workflows**. Set
`NEXT_PUBLIC_WORKFLOWS_URL` to its deployment URL; `/workflows` redirects there.

## AI models: free and open-source

Afelu runs on open-weight models through **Cloudflare Workers AI**, using the
`AI` binding in `wrangler.jsonc`. It needs no API key, and Cloudflare includes a
free daily allowance of 10,000 neurons (roughly 500 typical Afelu chats a day).
When that allowance runs out, chat requests fail until it resets at 00:00 UTC,
and Afelu shows a "come back tomorrow" message.

The model is set by `AI_MODEL` (default `@cf/google/gemma-4-26b-a4b-it`). It was
chosen with the Tigrinya and Amharic benchmark below. Re-run the benchmark
before changing it.

To move to a paid or self-hosted model later, set these and redeploy. Any
OpenAI-compatible service works, including a local Ollama server:

```dotenv
AI_BASE_URL=https://api.example.com/v1
AI_API_KEY=
AI_MODEL=model-name
```

## Local development

Use Node.js 22 or newer and log in to Cloudflare once (`npx wrangler login`), so
`next dev` can reach Workers AI. Then:

```bash
npm install
npm run dev
```

## Tigrinya and Amharic benchmark

`npm run bench` compares Afelu with other models on Tigrinya and Amharic
questions and updates the public `/leaderboard` page. See
[`benchmark/README.md`](benchmark/README.md).

## Cloudflare deployment

The companion is configured for Cloudflare Workers through the official
OpenNext adapter.

```bash
npm run preview
npm run deploy
```

No AI secrets are needed: the Workers AI binding is configured in
`wrangler.jsonc`.

## Verification

```bash
npm run lint
npm run build
```

The chat API is `POST /api/chat` and returns an SSE stream. The first event
contains metadata (detected language and model), followed by an optional
`{"status":"thinking"}` event, response deltas, and `[DONE]`.
