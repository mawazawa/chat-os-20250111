import { StreamService } from '@/lib/services/stream-service';
import { StreamConfig } from '@/types/ai';
import { NextResponse } from 'next/server';

/**
 * API Route for streaming chat responses
 * Uses Server-Sent Events (SSE) for real-time streaming
 *
 * Educational notes:
 * 1. We use Response.body instead of NextResponse because:
 *    - It gives us direct access to the underlying stream
 *    - Better control over the streaming process
 *    - More efficient for real-time data
 *
 * 2. Headers are important:
 *    - 'Content-Type: text/event-stream' tells the client to expect streaming data
 *    - 'Cache-Control: no-cache' prevents caching of stream data
 *    - 'Connection: keep-alive' maintains the connection
 */
export async function POST(req: Request) {
  console.log('📡 Streaming request received');

  // Validate request
  if (!req.body) {
    return NextResponse.json(
      { error: 'Request body is required' },
      { status: 400 }
    );
  }

  try {
    const config: StreamConfig = await req.json();

    // Validate config
    if (!config.message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Get stream service instance
    const streamService = StreamService.getInstance();
    console.log('🔄 Creating stream with config:', {
      provider: config.provider,
      model: config.model,
      message: config.message.substring(0, 100) + '...' // Log truncated message
    });

    // Create the stream
    const stream = streamService.createStream(config);

    // Return the stream with appropriate headers
    return new Response(stream as any, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error) {
    console.error('❌ Streaming error:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to create stream',
      },
      { status: 500 }
    );
  }
}

// Prevent response caching
export const dynamic = 'force-dynamic';