import { NextRequest, NextResponse } from 'next/server';
import { rateLimit } from '@/lib/utils/rate-limiter';

export async function POST(req: NextRequest) {
  // Apply rate limiting
  const ip = req.ip ?? '127.0.0.1';
  const rateLimitResult = await rateLimit(ip);

  if (!rateLimitResult.success) {
    const headers: Record<string, string> = {};
    if (rateLimitResult.retryAfter !== undefined) {
      headers['Retry-After'] = rateLimitResult.retryAfter.toString();
    }

    return NextResponse.json(
      { error: rateLimitResult.error },
      {
        status: 429,
        headers
      }
    );
  }

  try {
    const metric = await req.json();

    // Log metrics (in production, you'd want to send this to your analytics service)
    console.log('Web Vitals:', {
      name: metric.name,
      value: metric.value,
      rating: metric.rating,
      delta: metric.delta,
      id: metric.id,
      navigationType: metric.navigationType,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error processing web vitals:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}