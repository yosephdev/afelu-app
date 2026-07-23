import 'server-only';

import OpenAI from 'openai';

let cachedClient: OpenAI | undefined;

export function getGlmClient(): OpenAI {
  const apiKey = process.env.ALIBABA_API_KEY;
  if (!apiKey) throw new Error('ALIBABA_API_KEY is not configured');

  cachedClient ??= new OpenAI({
    apiKey,
    baseURL:
      process.env.ALIBABA_BASE_URL ||
      'https://dashscope.aliyuncs.com/compatible-mode/v1',
    timeout: 55_000,
    maxRetries: 1,
  });

  return cachedClient;
}
