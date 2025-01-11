import { NextResponse } from 'next/server';
import { AIService } from '@/lib/services/ai-service';
import { AIConfig } from '@/types/ai';
import { headers } from 'next/headers';

export const runtime = 'edge';

export async function POST(req: Request) {
  const headersList = headers();
  console.log('📨 Received chat request');

  try {
    const body = await req.json();
    console.log('📦 Request body:', body);

    const { message, config } = body;

    // Validate request
    if (!message) {
      console.log('❌ Missing message in request');
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Rate limiting check (if needed)
    const clientIp = headersList.get('x-forwarded-for') || 'unknown';
    console.log('🔒 Client IP:', clientIp);

    console.log('🔄 Getting AI service instance');
    const aiService = AIService.getInstance();

    // Generate response using configured provider
    console.log('🤖 Generating response with config:', config);
    const response = await aiService.generateResponse(message, {
      ...config as Partial<AIConfig>,
      maxTokens: config?.maxTokens ?? 1000, // Ensure maxTokens is set for Anthropic
    });

    console.log('✅ Response generated:', response);

    return NextResponse.json(response);
  } catch (error) {
    console.error('❌ API Error:', error);

    // Enhanced error handling
    if (error instanceof Error) {
      const status = error.message.includes('400') ? 400 :
                    error.message.includes('401') ? 401 :
                    error.message.includes('403') ? 403 : 500;

      return NextResponse.json(
        {
          error: error.message,
          details: error instanceof Error ? error.cause : undefined,
          timestamp: new Date().toISOString(),
        },
        { status }
      );
    }

    return NextResponse.json(
      {
        error: 'Failed to process message',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}

// Prevent response caching and use edge runtime
export const dynamic = 'force-dynamic';