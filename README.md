# Afelu

Afelu is a multilingual AI companion designed for African users. The current
application supports English, Amharic, Tigrinya, Swahili, Yoruba, Hausa, and
isiZulu through an OpenAI-compatible GLM endpoint.

Brand positioning, assets and the marketplace migration plan are documented in
[`docs/brand.md`](docs/brand.md).

The separate marketplace is branded as **Afelu Workflows**. Set
`NEXT_PUBLIC_WORKFLOWS_URL` to its deployment URL; `/workflows` redirects there.

## Local development

Use Node.js 20 or newer, then:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Required AI variables:

```dotenv
ALIBABA_API_KEY=
ALIBABA_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
GLM_MODEL=glm-5.2
```

## EthioLLM enrichment

EthioLLM is an optional, server-only linguistic pre-pass for Amharic and
Tigrinya messages. GLM remains the response generator. The pre-pass is skipped
for other languages and falls back to GLM on configuration errors, invalid
responses, upstream errors, or requests lasting more than four seconds.

Configure an OpenAI-compatible deployed inference endpoint:

```dotenv
HUGGINGFACE_API_KEY=
ETHIO_LLM_ENDPOINT=https://your-endpoint.example/v1
ETHIO_MODEL=EthioNLP/EthioLLM-L
ETHIO_ENABLED=true
```

`ETHIO_LLM_ENDPOINT` must expose `POST /chat/completions`. The public Hugging
Face fill-mask endpoint is not used because it does not produce reliable
structured NER and sentiment output.

To disable enrichment immediately without changing code:

```dotenv
ETHIO_ENABLED=false
```

## Cloudflare deployment

The companion is configured for Cloudflare Workers through the official
OpenNext adapter.

```bash
npm run preview
npm run deploy
```

Set `ALIBABA_API_KEY` as a Cloudflare Worker secret. Keep
`ETHIO_ENABLED=false` until `ETHIO_LLM_ENDPOINT` is a real OpenAI-compatible
endpoint, then add that endpoint as a Worker secret and enable the integration.

## Verification

```bash
npm run lint
npm run build
```

The chat API is `POST /api/chat` and returns an SSE stream. Its first event
contains non-sensitive metadata indicating whether enrichment was `used`,
`skipped`, or `unavailable`, followed by response deltas and `[DONE]`.

Authentication, subscription tiers, and durable cross-instance rate limiting
are not enabled yet. Before a high-traffic production launch, replace the
in-memory limiter with Redis or another shared store.
