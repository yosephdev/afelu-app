import 'server-only';

import { getCloudflareContext } from '@opennextjs/cloudflare';
import OpenAI from 'openai';

/**
 * Where Afelu's answers come from.
 *
 * Default: Cloudflare Workers AI, through the `AI` binding in wrangler.jsonc.
 * It runs open-weight models, needs no API key and includes a free daily
 * allowance, so Afelu costs nothing to run until it outgrows that allowance.
 *
 * Later: set AI_BASE_URL, AI_API_KEY and AI_MODEL to any OpenAI-compatible
 * service (a paid provider, OpenRouter, or a local Ollama server) and Afelu
 * uses it instead. No code change needed.
 */

export const DEFAULT_MODEL = '@cf/google/gemma-4-26b-a4b-it';

export interface CompletionRequest {
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[];
  temperature: number;
  maxTokens: number;
  signal?: AbortSignal;
}

/** A piece of the model's output: visible text, or a sign it is still thinking. */
export type CompletionChunk = { type: 'text'; text: string } | { type: 'thinking' };

interface WorkersAiBinding {
  run(model: string, input: Record<string, unknown>): Promise<unknown>;
}

// Thinking models reason before answering; those tokens count against max_tokens.
const REASONING_BUDGET = 1_500;

export function modelName(): string {
  return process.env.AI_MODEL || DEFAULT_MODEL;
}

export async function streamCompletion(
  request: CompletionRequest,
): Promise<AsyncIterable<CompletionChunk>> {
  return process.env.AI_BASE_URL ? streamOpenAiCompatible(request) : streamWorkersAi(request);
}

async function streamWorkersAi({
  messages,
  temperature,
  maxTokens,
  signal,
}: CompletionRequest): Promise<AsyncIterable<CompletionChunk>> {
  const { env } = await getCloudflareContext({ async: true });
  const ai = (env as unknown as { AI?: WorkersAiBinding }).AI;
  if (!ai) throw new Error('The Workers AI binding "AI" is not configured');

  const stream = await ai.run(modelName(), {
    messages,
    stream: true,
    temperature,
    max_tokens: maxTokens + REASONING_BUDGET,
  });
  if (!(stream instanceof ReadableStream)) {
    throw new Error('Workers AI did not return a stream');
  }
  return parseSse(stream as ReadableStream<Uint8Array>, signal);
}

let openAiClient: OpenAI | undefined;

async function streamOpenAiCompatible({
  messages,
  temperature,
  maxTokens,
  signal,
}: CompletionRequest): Promise<AsyncIterable<CompletionChunk>> {
  openAiClient ??= new OpenAI({
    apiKey: process.env.AI_API_KEY || 'not-needed',
    baseURL: process.env.AI_BASE_URL,
    timeout: 55_000,
    maxRetries: 1,
  });

  const completion = await openAiClient.chat.completions.create(
    {
      model: modelName(),
      messages,
      temperature,
      max_tokens: maxTokens,
      stream: true,
    },
    { signal },
  );

  return (async function* () {
    for await (const chunk of completion) {
      const text = chunk.choices[0]?.delta?.content;
      if (text) yield { type: 'text', text } as const;
    }
  })();
}

/** Reads an OpenAI-style server-sent event stream, as Workers AI returns it. */
async function* parseSse(
  stream: ReadableStream<Uint8Array>,
  signal?: AbortSignal,
): AsyncIterable<CompletionChunk> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      if (signal?.aborted) return;
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;

        const event = JSON.parse(payload) as {
          response?: string;
          choices?: { delta?: { content?: string | null; reasoning_content?: string | null } }[];
        };
        const delta = event.choices?.[0]?.delta;
        const text = delta?.content ?? event.response;
        if (text) yield { type: 'text', text };
        else if (delta?.reasoning_content) yield { type: 'thinking' };
      }
    }
  } finally {
    reader.cancel().catch(() => {});
  }
}
