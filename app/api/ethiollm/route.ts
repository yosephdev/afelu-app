import { NextResponse } from 'next/server';

import { rateLimit } from '@/lib/rate-limit';
import { callEthioLLM } from '@/utils/ethiollm';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'anonymous';
  if (await rateLimit(`ethio:${ip}`, { window: 60, max: 10 })) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429, headers: { 'Retry-After': '60' } },
    );
  }

  const body: unknown = await request.json().catch(() => null);
  if (!isRecord(body) || typeof body.text !== 'string' || !body.text.trim()) {
    return NextResponse.json({ error: 'Text is required' }, { status: 400 });
  }
  if (body.text.length > 2_000) {
    return NextResponse.json({ error: 'Text is too long' }, { status: 400 });
  }
  if (body.language !== 'am' && body.language !== 'ti') {
    return NextResponse.json(
      { error: 'Language must be "am" or "ti"' },
      { status: 400 },
    );
  }

  const result = await callEthioLLM(body.text.trim(), body.language, request.signal);
  if (result.status !== 'used') {
    return NextResponse.json(
      { success: false, status: result.status, reason: result.reason },
      { status: result.status === 'skipped' ? 501 : 503 },
    );
  }

  return NextResponse.json({ success: true, data: result.data });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
