import { NextResponse } from 'next/server';
import { AIService } from '@/lib/services/ai-service';
import { AIConfig } from '@/types/ai';

export async function POST(req: Request) {
  try {
    const { message, config } = await req.json();
    const aiService = AIService.getInstance();

    // Validate request
    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Generate response using configured provider
    const response = await aiService.generateResponse(message, config as Partial<AIConfig>);

    return NextResponse.json(response);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to process message' },
      { status: 500 }
    );
  }
}