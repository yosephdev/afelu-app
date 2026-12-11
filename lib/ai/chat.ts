import 'server-only';

import { detectLanguage } from './language';
import { buildSystemPrompt } from './prompts/system';
import { modelName, streamCompletion } from './provider';
import { logger } from '@/lib/logger';
import type { ChatInput, ChatMessage, Language } from '@/types/chat';

export async function streamChat(
  { message, language, history = [] }: ChatInput,
  signal?: AbortSignal,
): Promise<ReadableStream<Uint8Array>> {
  const detectedLanguage = language ?? detectLanguage(message);
  const reasoning = isReasoningQuery(message);

  const completion = await streamCompletion({
    messages: buildMessages(message, history, language ?? detectedLanguage),
    temperature: reasoning ? 0.45 : 0.6,
    maxTokens: reasoning ? 1_800 : 900,
    signal,
  });

  const encoder = new TextEncoder();
  const send = (controller: ReadableStreamDefaultController<Uint8Array>, data: unknown) =>
    controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        send(controller, { meta: { language: detectedLanguage ?? null, model: modelName() } });

        let announcedThinking = false;
        for await (const chunk of completion) {
          if (chunk.type === 'thinking') {
            if (!announcedThinking) send(controller, { status: 'thinking' });
            announcedThinking = true;
          } else {
            send(controller, { delta: chunk.text });
          }
        }
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      } catch (error) {
        if (!signal?.aborted) {
          logger.error({ error }, 'Model stream interrupted');
          send(controller, { error: 'stream_interrupted' });
        }
      } finally {
        controller.close();
      }
    },
  });
}

function buildMessages(
  message: string,
  history: ChatMessage[],
  language: Language | undefined,
) {
  return [
    { role: 'system' as const, content: buildSystemPrompt(language) },
    ...history.slice(-8).map(({ role, content }) => ({ role, content })),
    { role: 'user' as const, content: message },
  ];
}

function isReasoningQuery(message: string): boolean {
  return (
    /\b(why|how|explain|analy[sz]e|compare|strategy|code|debug|design)\b/i.test(message) ||
    /(ስለምንታይ|ብኸመይ|ኣብርህ|ግለጽ|ለምን|እንዴት|አብራራ|አስረዳ)/.test(message) ||
    message.length > 500
  );
}
