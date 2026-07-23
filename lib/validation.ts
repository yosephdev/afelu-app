import { LANGUAGES, type ChatInput, type ChatMessage, type Language } from '@/types/chat';

const MAX_MESSAGE_LENGTH = 2_000;
const MAX_HISTORY_ITEMS = 10;
const languageSet = new Set<string>(LANGUAGES);

type ValidationResult =
  | { success: true; data: ChatInput }
  | { success: false; error: string };

export function validateChatInput(value: unknown): ValidationResult {
  if (!isRecord(value)) return failure('Request body must be a JSON object');

  if (typeof value.message !== 'string') return failure('Message is required');
  const message = value.message.trim();
  if (!message) return failure('Message is required');
  if (message.length > MAX_MESSAGE_LENGTH) {
    return failure(`Message is too long (maximum ${MAX_MESSAGE_LENGTH} characters)`);
  }

  let language: Language | undefined;
  if (value.language !== undefined) {
    if (typeof value.language !== 'string' || !languageSet.has(value.language)) {
      return failure('Unsupported response language');
    }
    language = value.language as Language;
  }

  let history: ChatMessage[] | undefined;
  if (value.history !== undefined) {
    if (!Array.isArray(value.history) || value.history.length > MAX_HISTORY_ITEMS) {
      return failure(`Conversation history may contain at most ${MAX_HISTORY_ITEMS} messages`);
    }

    history = [];
    for (const item of value.history) {
      if (
        !isRecord(item) ||
        (item.role !== 'user' && item.role !== 'assistant') ||
        typeof item.content !== 'string' ||
        item.content.length > MAX_MESSAGE_LENGTH
      ) {
        return failure('Conversation history is invalid');
      }
      history.push({ role: item.role, content: item.content });
    }
  }

  return { success: true, data: { message, language, history } };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function failure(error: string): ValidationResult {
  return { success: false, error };
}
