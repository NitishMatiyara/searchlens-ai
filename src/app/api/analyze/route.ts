// Backend integration point: POST /api/analyze
// Accepts { url: string }, returns AnalysisReport or error.
// Add rate limiting middleware (e.g., Upstash Ratelimit) in production.

import { NextRequest, NextResponse } from 'next/server';
import { analyzeWebsite } from '@/lib/services/analysis.service';
import type { ApiAnalyzeRequest, ApiAnalyzeResponse } from '@/types/report';

export const maxDuration = 60; // Vercel function timeout in seconds

export async function POST(request: NextRequest): Promise<NextResponse<ApiAnalyzeResponse>> {
  let body: ApiAnalyzeRequest;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid request body — expected JSON with { url }.' },
      { status: 400 }
    );
  }

  const { url } = body;

  if (!url || typeof url !== 'string' || url.trim().length === 0) {
    return NextResponse.json(
      { success: false, error: 'URL is required. Please provide a valid website URL.' },
      { status: 400 }
    );
  }

  if (url.trim().length > 2048) {
    return NextResponse.json(
      { success: false, error: 'URL is too long. Maximum 2048 characters allowed.' },
      { status: 400 }
    );
  }

  try {
    const report = await analyzeWebsite(url.trim());

    return NextResponse.json(
      { success: true, report },
      { status: 200 }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error
        ? err.message
        : 'An unexpected error occurred during analysis. Please try again.';

    // Determine appropriate HTTP status
    let status = 500;
    if (
      message.includes('Invalid URL') ||
      message.includes('Only HTTP') ||
      message.includes('does not point')
    ) {
      status = 400;
    } else if (message.includes('HTTP 403') || message.includes('HTTP 401')) {
      status = 403;
    } else if (message.includes('timed out')) {
      status = 504;
    }

    return NextResponse.json(
      { success: false, error: message },
      { status }
    );
  }
}