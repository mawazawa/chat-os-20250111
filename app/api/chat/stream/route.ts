import { NextResponse } from 'next/server';
import { AIService } from '@/lib/services/ai-service';
import { AIConfig } from '@/types/ai';
import { headers } from 'next/headers';

export const runtime = 'edge';
export const maxDuration = 300;

export async function POST(req: Request) {
  const headersList = headers();
  console.log('📨 Received streaming chat request');

  try {
    const body = await req.json();
    console.log('📦 Request body:', body);

    const { message, config } = body;

    // Validate request
    if (!message) {
      console.log('❌ Missing message in request');
      return new Response(
        `data: ${JSON.stringify({ error: 'Message is required', done: true })}\n\n`,
        {
          headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
          },
        }
      );
    }

    // Rate limiting check (if needed)
    const clientIp = headersList.get('x-forwarded-for') || 'unknown';
    console.log('🔒 Client IP:', clientIp);

    console.log('🔄 Getting AI service instance');
    const aiService = AIService.getInstance();

    // Create a new TransformStream for streaming
    const stream = new TransformStream();
    const writer = stream.writable.getWriter();
    const encoder = new TextEncoder();

    // Start streaming response
    console.log('🚀 Starting stream with config:', config);

    // Handle the streaming in a separate async context
    (async () => {
      try {
        const response = await aiService.generateStreamingResponse(message, {
          ...config as Partial<AIConfig>,
          maxTokens: config?.maxTokens ?? 1000,
          onToken: async (token: string) => {
            await writer.write(
              encoder.encode(`data: ${JSON.stringify({ token })}\n\n`)
            );
          }
        });

        // Send the final message
        await writer.write(
          encoder.encode(`data: ${JSON.stringify({ done: true, ...response })}\n\n`)
        );
      } catch (error) {
        console.error('❌ Streaming Error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Stream failed';
        console.error('Error details:', errorMessage);

        await writer.write(
          encoder.encode(
            `data: ${JSON.stringify({
              error: errorMessage,
              done: true
            })}\n\n`
          )
        );
      } finally {
        await writer.close();
      }
    })();

    return new Response(stream.readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('❌ API Error:', error);
    return new Response(
      `data: ${JSON.stringify({
        error: error instanceof Error ? error.message : 'Failed to process message',
        done: true
      })}\n\n`,
      {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      }
    );
  }
}

// Prevent response caching
export const dynamic = 'force-dynamic';