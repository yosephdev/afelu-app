import 'server-only';

import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';

import { getGlmClient } from './client';
import { detectLanguage, usesEthiopicScript } from './language';
import { buildSystemPrompt } from './prompts/system';
import { callEthioLLM } from '@/utils/ethiollm';
import { logger } from '@/lib/logger';
import type { ChatInput, ChatMessage, Language } from '@/types/chat';
import type { EnrichmentResult, EthioLanguage } from './providers/types';

interface StreamChatResult {
  stream: ReadableStream<Uint8Array>;
  enrichment: EnrichmentResult['status'];
}

export async function streamChat(
  { message, language, history = [] }: ChatInput,
  signal?: AbortSignal,
): Promise<StreamChatResult> {
  const detectedLanguage = language ?? detectLanguage(message);
  const enrichment = await enrichIfUseful(message, detectedLanguage, signal);
  const trustedAnalysis = enrichment.status === 'used' ? enrichment.data : undefined;

  if (enrichment.status === 'unavailable') {
    logger.warn({ reason: enrichment.reason }, 'EthioLLM unavailable; using GLM fallback');
  }

  const completion = await getGlmClient().chat.completions.create(
    {
      model: process.env.GLM_MODEL || 'glm-5.2',
      messages: buildMessages(
        message,
        history,
        language,
        trustedAnalysis,
      ),
      temperature: isReasoningQuery(message) ? 0.45 : 0.65,
      top_p: 0.9,
      max_tokens: isReasoningQuery(message) ? 1_800 : 900,
      stream: true,
      stream_options: { include_usage: true },
    },
    { signal },
  );

  const encoder = new TextEncoder();
  const output = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              meta: {
                language: detectedLanguage,
                enrichment: enrichment.status,
              },
            })}\n\n`,
          ),
        );

        for await (const chunk of completion) {
          const delta = chunk.choices[0]?.delta?.content ?? '';
          if (delta) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ delta })}\n\n`));
          }
        }
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      } catch (error) {
        if (!signal?.aborted) {
          logger.error({ error }, 'GLM stream interrupted');
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: 'stream_interrupted' })}\n\n`,
            ),
          );
        }
      } finally {
        controller.close();
      }
    },
    cancel() {
      // The request signal passed to the SDK handles upstream cancellation.
    },
  });

  return { stream: output, enrichment: enrichment.status };
}

async function enrichIfUseful(
  message: string,
  language: Language,
  signal?: AbortSignal,
): Promise<EnrichmentResult> {
  if (!usesEthiopicScript(message) || (language !== 'Amharic' && language !== 'Tigrinya')) {
    return { status: 'skipped', reason: 'not_amharic_or_tigrinya' };
  }

  const ethioLanguage: EthioLanguage = language === 'Tigrinya' ? 'ti' : 'am';
  return callEthioLLM(message, ethioLanguage, signal);
}

function buildMessages(
  message: string,
  history: ChatMessage[],
  language: Language | undefined,
  enrichment: Parameters<typeof buildSystemPrompt>[1],
): ChatCompletionMessageParam[] {
  return [
    { role: 'system', content: buildSystemPrompt(language, enrichment) },
    ...history.slice(-8).map(
      ({ role, content }): ChatCompletionMessageParam => ({ role, content }),
    ),
    { role: 'user', content: message },
  ];
}

function isReasoningQuery(message: string): boolean {
  return /\b(why|how|explain|analy[sz]e|compare|strategy|code|debug|design)\b/i.test(
    message,
  ) || message.length > 500;
}
