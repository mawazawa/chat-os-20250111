import { StreamConfig, StreamChunk, StreamController, AIProvider } from '@/types/ai';
import { AIServiceError } from './ai-service';
import { OpenAI } from 'openai';

/**
 * StreamService handles real-time communication between the client and AI providers
 * using Server-Sent Events (SSE). It manages streaming responses, connection state,
 * and provides a unified interface for different provider implementations.
 *
 * Educational notes:
 * 1. We use SSE instead of WebSocket because:
 *    - It's simpler for one-way server-to-client streaming
 *    - Built-in reconnection handling
 *    - Works well with HTTP/2
 *    - Lower overhead than WebSocket
 *
 * 2. The ReadableStream API is used because:
 *    - It provides backpressure handling
 *    - Memory-efficient for large streams
 *    - Native browser support
 *    - Cancellable streams
 */
export class StreamService {
  private static instance: StreamService;
  private activeStreams: Map<string, StreamController>;
  private encoder: TextEncoder;
  private decoder: TextDecoder;

  private constructor() {
    console.log('🚀 Initializing StreamService...');
    this.activeStreams = new Map();
    this.encoder = new TextEncoder();
    this.decoder = new TextDecoder();
    console.log('✅ StreamService initialized');
  }

  public static getInstance(): StreamService {
    if (!StreamService.instance) {
      StreamService.instance = new StreamService();
    }
    return StreamService.instance;
  }

  /**
   * Creates a new stream for real-time AI responses
   * @param config - Stream configuration including callbacks
   * @returns ReadableStream of StreamChunk objects
   */
  public createStream(config: StreamConfig): ReadableStream<StreamChunk> {
    console.log('🌊 Creating new stream with config:', config);

    return new ReadableStream({
      start: async (controller) => {
        console.log('▶️ Stream started');
        config.onStart?.();

        // Create a unique ID for this stream
        const streamId = crypto.randomUUID();
        let buffer = '';
        let isComplete = false;

        // Create stream controller
        const streamController: StreamController = {
          start: () => {
            console.log('▶️ Stream controller started');
            // Implementation
          },
          stop: () => {
            console.log('⏹️ Stream controller stopped');
            this.activeStreams.delete(streamId);
            controller.close();
            config.onStop?.();
          },
          pause: () => {
            console.log('⏸️ Stream paused');
            // Implementation
          },
          resume: () => {
            console.log('▶️ Stream resumed');
            // Implementation
          },
          isActive: () => {
            return this.activeStreams.has(streamId);
          }
        };

        this.activeStreams.set(streamId, streamController);

        try {
          // Handle different provider implementations
          switch (config.provider) {
            case 'openai':
              await this.handleOpenAIStream(controller, config);
              break;
            case 'anthropic':
              await this.handleAnthropicStream(controller, config);
              break;
            case 'gemini':
              await this.handleGeminiStream(controller, config);
              break;
            default:
              throw new AIServiceError(
                `Streaming not supported for provider ${config.provider}`,
                config.provider
              );
          }
        } catch (error) {
          console.error('❌ Stream error:', error);
          const errorChunk: StreamChunk = {
            token: '',
            isComplete: true,
            metadata: {
              provider: config.provider,
              model: config.model,
              timestamp: Date.now(),
              error: error instanceof Error ? error.message : 'Unknown error'
            }
          };
          controller.enqueue(errorChunk);
          config.onError?.(error instanceof Error ? error : new Error('Stream error'));
        } finally {
          if (!isComplete) {
            controller.close();
            this.activeStreams.delete(streamId);
            config.onStop?.();
          }
        }
      },
      cancel: () => {
        console.log('🚫 Stream cancelled by client');
        // Cleanup resources
      }
    });
  }

  /**
   * Handles streaming for OpenAI providers
   */
  private async handleOpenAIStream(
    controller: ReadableStreamDefaultController<StreamChunk>,
    config: StreamConfig
  ) {
    console.log('🔄 Setting up OpenAI stream...');

    try {
      const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
        organization: process.env.OPENAI_ORG_ID,
      });

      const stream = await openai.chat.completions.create({
        model: config.model || 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: config.message }],
        temperature: config.temperature || 0.7,
        max_tokens: config.maxTokens || 1000,
        top_p: config.topP || 1,
        presence_penalty: config.presencePenalty || 0,
        frequency_penalty: config.frequencyPenalty || 0,
        stream: true,
      });

      let accumulatedTokens = '';
      let tokenCount = 0;
      const startTime = Date.now();

      for await (const part of stream) {
        const token = part.choices[0]?.delta?.content || '';
        accumulatedTokens += token;
        tokenCount++;

        // Create and enqueue the chunk
        const chunk = this.createChunk(
          token,
          false, // Not complete until we get the final chunk
          'openai',
          config.model || 'gpt-3.5-turbo',
          {
            tokenCount,
            elapsedMs: Date.now() - startTime,
          }
        );

        controller.enqueue(chunk);
        config.onToken?.(token);
      }

      // Send final chunk with complete message
      const finalChunk = this.createChunk(
        '', // Empty token for final chunk
        true, // Mark as complete
        'openai',
        config.model || 'gpt-3.5-turbo',
        {
          tokenCount,
          elapsedMs: Date.now() - startTime,
          completeMessage: accumulatedTokens,
        }
      );

      controller.enqueue(finalChunk);
      config.onComplete?.({
        message: accumulatedTokens,
        provider: 'openai',
        model: config.model || 'gpt-3.5-turbo',
        metadata: {
          tokenCount,
          elapsedMs: Date.now() - startTime,
        },
      });

    } catch (error) {
      console.error('❌ OpenAI stream error:', error);
      throw error; // Let the parent handle the error
    }
  }

  /**
   * Handles streaming for Anthropic providers
   */
  private async handleAnthropicStream(
    controller: ReadableStreamDefaultController<StreamChunk>,
    config: StreamConfig
  ) {
    console.log('🔄 Setting up Anthropic stream...');
    // Implementation coming in next step
  }

  /**
   * Handles streaming for Google's Gemini providers
   */
  private async handleGeminiStream(
    controller: ReadableStreamDefaultController<StreamChunk>,
    config: StreamConfig
  ) {
    console.log('🔄 Setting up Gemini stream...');
    // Implementation coming in next step
  }

  /**
   * Utility method to create a stream chunk
   */
  private createChunk(
    token: string,
    isComplete: boolean,
    provider: AIProvider,
    model: string,
    additionalMetadata: Record<string, any> = {}
  ): StreamChunk {
    return {
      token,
      isComplete,
      metadata: {
        provider,
        model,
        timestamp: Date.now(),
        ...additionalMetadata
      }
    };
  }

  /**
   * Safely encodes a chunk for streaming
   */
  private encodeChunk(chunk: StreamChunk): Uint8Array {
    try {
      return this.encoder.encode(JSON.stringify(chunk) + '\n');
    } catch (error) {
      console.error('❌ Error encoding chunk:', error);
      return this.encoder.encode(JSON.stringify({
        token: '',
        isComplete: true,
        metadata: {
          error: 'Failed to encode chunk',
          timestamp: Date.now()
        }
      }) + '\n');
    }
  }
}