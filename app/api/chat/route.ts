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
    request.headers.get('cf-connecting-ip') ||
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
    const stream = await streamChat(parsed.data, request.signal);
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      },
    });
  } catch (error) {
    logger.error({ error }, 'Chat request failed');
    // Workers AI's free plan has a daily allowance; once it is used up,
    // requests fail until it resets at 00:00 UTC.
    const overQuota = /neuron|quota|daily|limit|4006/i.test(
      error instanceof Error ? error.message : String(error),
    );
    return NextResponse.json(
      {
        error: overQuota
          ? 'Afelu has reached today’s free usage limit. Please come back tomorrow. · ናይ ሎሚ ደረት በጺሑ፡ ጽባሕ ተመለሱ። · የዛሬው ገደብ ደርሷል፤ ነገ ይመለሱ።'
          : 'Afelu is temporarily unavailable. Please try again.',
      },
      { status: 503 },
    );
  }
}
