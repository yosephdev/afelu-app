import { NextResponse } from 'next/server';

const workflowsUrl =
  process.env.NEXT_PUBLIC_WORKFLOWS_URL || 'https://workflows.afelu.com';

export function GET() {
  return NextResponse.redirect(workflowsUrl, 308);
}
