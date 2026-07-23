import { NextResponse } from 'next/server';

import { streamChat } from '@/lib/ai/chat';
import { logger } from '@/lib/logger';
import { rateLimit } from '@/lib/rate-limit';
import { validateChatInput } from '@/lib/validation';

export const runtime = 'nodejs';
export const maxDuration = 60;
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'anonymous';

  if (await rateLimit(ip, { window: 60, max: 10 })) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a moment and try again.' },
      { status: 429, headers: { 'Retry-After': '60' } },
    );
  }

  const parsed = validateChatInput(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const result = await streamChat(parsed.data, request.signal);
    return new Response(result.stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Afelu-Enrichment': result.enrichment,
        'X-Accel-Buffering': 'no',
      },
    });
  } catch (error) {
    logger.error({ error, ip }, 'Chat request failed');
    return NextResponse.json(
      { error: 'Afelu is temporarily unavailable. Please try again.' },
      { status: 503 },
    );
  }
}
