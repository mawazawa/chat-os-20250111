import { AIConfig, AIProvider, AIResponse } from '@/types/ai';
import { ToolCall } from '@/types/tools';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Custom error class for AI service errors
export class AIServiceError extends Error {
  constructor(
    message: string,
    public provider: AIProvider,
    public cause?: unknown
  ) {
    super(message);
    this.name = 'AIServiceError';
  }
}

export interface StreamConfig extends AIConfig {
  onToken: (token: string) => Promise<void>;
}

export class AIService {
  private static instance: AIService;
  private providers: Map<AIProvider, any>;
  private defaultConfig: Partial<AIConfig>;

  private constructor() {
    console.log('🚀 Initializing AIService...');

    this.providers = new Map();
    this.defaultConfig = {
      temperature: parseFloat(process.env.NEXT_PUBLIC_TEMPERATURE || '0.7'),
      maxTokens: parseInt(process.env.NEXT_PUBLIC_MAX_TOKENS || '1000', 10),
      topP: 1,
      presencePenalty: 0,
      frequencyPenalty: 0,
    };

    this.initializeProviders();
    console.log('✅ AIService initialized successfully');
  }

  public static getInstance(): AIService {
    if (!AIService.instance) {
      AIService.instance = new AIService();
    }
    return AIService.instance;
  }

  private initializeProviders() {
    console.log('📦 Initializing AI providers...');

    try {
      // Initialize OpenAI
      if (process.env.OPENAI_API_KEY) {
        console.log('🔄 Initializing OpenAI provider...');
        const openaiConfig: any = {
          apiKey: process.env.OPENAI_API_KEY,
        };

        // Only add organization if it exists
        if (process.env.OPENAI_ORG_ID) {
          openaiConfig.organization = process.env.OPENAI_ORG_ID;
        }

        this.providers.set('openai', new OpenAI(openaiConfig));
        console.log('✅ OpenAI provider initialized');
      } else {
        console.warn('⚠️ OpenAI API key not found');
      }

      // Initialize Anthropic
      if (process.env.ANTHROPIC_API_KEY) {
        console.log('🔄 Initializing Anthropic provider...');
        this.providers.set('anthropic', new Anthropic({
          apiKey: process.env.ANTHROPIC_API_KEY,
        }));
        console.log('✅ Anthropic provider initialized');
      } else {
        console.warn('⚠️ Anthropic API key not found');
      }

      // Initialize Google AI
      if (process.env.GOOGLE_API_KEY) {
        console.log('🔄 Initializing Google AI provider...');
        this.providers.set('gemini', new GoogleGenerativeAI(process.env.GOOGLE_API_KEY));
        console.log('✅ Google AI provider initialized');
      } else {
        console.warn('⚠️ Google API key not found');
      }

      console.log('📊 Available providers:', Array.from(this.providers.keys()));
    } catch (error) {
      console.error('❌ Error initializing providers:', error);
      throw new AIServiceError('Failed to initialize providers', 'openai', error);
    }
  }

  public async generateResponse(
    message: string,
    config: Partial<AIConfig> = {}
  ): Promise<AIResponse> {
    console.log('🎯 Generating response...', { message, config });
    const startTime = Date.now();

    const provider = config.provider ||
      (process.env.NEXT_PUBLIC_DEFAULT_PROVIDER as AIProvider) ||
      'openai';

    console.log(`🔍 Using provider: ${provider}`);
    const providerInstance = this.providers.get(provider);

    if (!providerInstance) {
      console.error(`❌ Provider ${provider} not initialized`);
      throw new AIServiceError(`Provider ${provider} not initialized or supported`, provider);
    }

    try {
      let response: AIResponse;

      console.log(`🔄 Processing request with ${provider}...`);
      switch (provider) {
        case 'openai':
          response = await this.handleOpenAIRequest(providerInstance, message, config);
          break;
        case 'anthropic':
          response = await this.handleAnthropicRequest(providerInstance, message, config);
          break;
        case 'gemini':
          response = await this.handleGeminiRequest(providerInstance, message, config);
          break;
        default:
          throw new AIServiceError(`Provider ${provider} not implemented`, provider);
      }

      const latency = Date.now() - startTime;
      response.metadata = {
        ...response.metadata,
        latency,
        timestamp: Date.now(),
      };

      console.log('✅ Response generated successfully', {
        provider,
        latency,
      });

      return response;
    } catch (error: unknown) {
      console.error(`❌ Error with ${provider}:`, error);
      throw new AIServiceError(
        `Failed to generate response with ${provider}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        provider,
        error
      );
    }
  }

  public async generateStreamingResponse(
    message: string,
    config: Partial<StreamConfig> = {}
  ): Promise<AIResponse> {
    console.log('🌊 Generating streaming response...', { message, config });
    const startTime = Date.now();

    const provider = config.provider ||
      (process.env.NEXT_PUBLIC_DEFAULT_PROVIDER as AIProvider) ||
      'openai';

    console.log(`🔍 Using provider: ${provider}`);
    const providerInstance = this.providers.get(provider);

    if (!providerInstance) {
      console.error(`❌ Provider ${provider} not initialized`);
      throw new AIServiceError(`Provider ${provider} not initialized or supported`, provider);
    }

    try {
      let response: AIResponse;

      console.log(`🔄 Processing streaming request with ${provider}...`);
      switch (provider) {
        case 'openai':
          response = await this.handleOpenAIStreamingRequest(providerInstance, message, config);
          break;
        case 'anthropic':
          response = await this.handleAnthropicStreamingRequest(providerInstance, message, config);
          break;
        case 'gemini':
          response = await this.handleGeminiStreamingRequest(providerInstance, message, config);
          break;
        default:
          throw new AIServiceError(`Provider ${provider} not implemented for streaming`, provider);
      }

      const latency = Date.now() - startTime;
      response.metadata = {
        ...response.metadata,
        latency,
        timestamp: Date.now(),
      };

      console.log('✅ Streaming response completed', {
        provider,
        latency,
      });

      return response;
    } catch (error: unknown) {
      console.error(`❌ Streaming error with ${provider}:`, error);
      throw new AIServiceError(
        `Failed to generate streaming response with ${provider}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        provider,
        error
      );
    }
  }

  private async handleOpenAIRequest(
    openai: OpenAI,
    message: string,
    config: Partial<AIConfig>
  ): Promise<AIResponse> {
    console.log('🔄 Processing OpenAI request...');

    const completion = await openai.chat.completions.create({
      model: config.model || process.env.NEXT_PUBLIC_OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: message }],
      temperature: config.temperature ?? this.defaultConfig.temperature,
      max_tokens: config.maxTokens ?? this.defaultConfig.maxTokens,
      top_p: config.topP ?? this.defaultConfig.topP,
      presence_penalty: config.presencePenalty ?? this.defaultConfig.presencePenalty,
      frequency_penalty: config.frequencyPenalty ?? this.defaultConfig.frequencyPenalty,
    });

    const content = completion.choices[0].message.content;
    if (!content) {
      throw new Error('OpenAI returned null response');
    }

    return {
      text: content,
      metadata: {
        usage: {
          promptTokens: completion.usage?.prompt_tokens || 0,
          completionTokens: completion.usage?.completion_tokens || 0,
          totalTokens: completion.usage?.total_tokens || 0,
        },
      },
    };
  }

  private async handleOpenAIStreamingRequest(
    openai: OpenAI,
    message: string,
    config: Partial<StreamConfig>
  ): Promise<AIResponse> {
    console.log('🔄 Processing OpenAI streaming request...');

    const stream = await openai.chat.completions.create({
      model: config.model || process.env.NEXT_PUBLIC_OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: message }],
      temperature: config.temperature ?? this.defaultConfig.temperature,
      max_tokens: config.maxTokens ?? this.defaultConfig.maxTokens,
      top_p: config.topP ?? this.defaultConfig.topP,
      presence_penalty: config.presencePenalty ?? this.defaultConfig.presencePenalty,
      frequency_penalty: config.frequencyPenalty ?? this.defaultConfig.frequencyPenalty,
      stream: true,
    });

    let fullText = '';
    let usage = {
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0,
    };

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        fullText += content;
        if (config.onToken) {
          await config.onToken(content);
        }
      }
    }

    return {
      text: fullText,
      metadata: { usage },
    };
  }

  private async handleAnthropicRequest(
    anthropic: Anthropic,
    message: string,
    config: Partial<AIConfig>
  ): Promise<AIResponse> {
    console.log('Handling Anthropic request with model:', process.env.NEXT_PUBLIC_ANTHROPIC_MODEL);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.ANTHROPIC_API_KEY as string,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: process.env.NEXT_PUBLIC_ANTHROPIC_MODEL,
          max_tokens: config.maxTokens || 1000,
          messages: [{ role: 'user', content: message }],
          stream: false,
          temperature: config.temperature ?? this.defaultConfig.temperature,
          tools: [
            {
              type: 'function',
              function: {
                name: 'viewPDF',
                description: 'View a PDF document',
                parameters: {
                  type: 'object',
                  properties: {
                    url: {
                      type: 'string',
                      description: 'URL of the PDF to view',
                    },
                    page: {
                      type: 'number',
                      description: 'Page number to view (optional)',
                    },
                  },
                  required: ['url'],
                },
              },
            },
            {
              type: 'function',
              function: {
                name: 'canvas',
                description: 'Draw on a canvas',
                parameters: {
                  type: 'object',
                  properties: {
                    width: {
                      type: 'number',
                      description: 'Width of the canvas',
                    },
                    height: {
                      type: 'number',
                      description: 'Height of the canvas',
                    },
                    operations: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          type: {
                            type: 'string',
                            enum: ['draw', 'text', 'image'],
                          },
                          data: {
                            type: 'object',
                          },
                        },
                      },
                    },
                  },
                  required: ['width', 'height', 'operations'],
                },
              },
            },
          ],
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Anthropic API error:', errorData);
        throw new Error(`Anthropic API error: ${JSON.stringify(errorData)}`);
      }

      const data = await response.json();
      console.log('Anthropic response:', data);

      // Extract tool calls from the response
      const toolCalls = data.content
        .filter((content: any) => content.type === 'tool_calls')
        .map((content: any) => ({
          tool: content.tool_calls[0].function,
          parameters: JSON.parse(content.tool_calls[0].function.arguments),
        }));

      return {
        text: data.content
          .filter((content: any) => content.type === 'text')
          .map((content: any) => content.text)
          .join(''),
        toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
        metadata: {
          usage: {
            totalTokens: (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0),
            promptTokens: data.usage?.input_tokens || 0,
            completionTokens: data.usage?.output_tokens || 0,
          },
          latency: 0,
          timestamp: Date.now(),
        },
      };
    } catch (error) {
      console.error('Error in handleAnthropicRequest:', error);
      throw error;
    }
  }

  private async handleAnthropicStreamingRequest(
    anthropic: Anthropic,
    message: string,
    config: Partial<StreamConfig>
  ): Promise<AIResponse> {
    console.log('🔄 Processing Anthropic streaming request...');

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.ANTHROPIC_API_KEY as string,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: process.env.NEXT_PUBLIC_ANTHROPIC_MODEL,
          max_tokens: config.maxTokens || 1000,
          messages: [{ role: 'user', content: message }],
          stream: true,
          temperature: config.temperature ?? this.defaultConfig.temperature,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Anthropic API error:', errorData);
        throw new Error(`Anthropic API error: ${JSON.stringify(errorData)}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
      let usage = {
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0,
      };

      if (!reader) {
        throw new Error('No reader available for streaming response');
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(5));
              console.log('Streaming data:', data);
              if (data.type === 'content_block_delta') {
                const text = data.delta?.text || '';
                fullText += text;
                if (config.onToken) {
                  await config.onToken(text);
                }
              } else if (data.type === 'message_stop') {
                usage = {
                  promptTokens: data.usage?.input_tokens || 0,
                  completionTokens: data.usage?.output_tokens || 0,
                  totalTokens: (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0),
                };
              }
            } catch (e) {
              console.error('Error parsing SSE data:', e);
            }
          }
        }
      }

      return {
        text: fullText.trim(),
        metadata: {
          usage,
          timestamp: Date.now(),
        },
      };
    } catch (error) {
      console.error('Error in handleAnthropicStreamingRequest:', error);
      throw error;
    }
  }

  private async handleGeminiRequest(
    genAI: GoogleGenerativeAI,
    message: string,
    config: Partial<AIConfig>
  ): Promise<AIResponse> {
    console.log('🔄 Processing Gemini request...');

    const model = genAI.getGenerativeModel({
      model: config.model || process.env.NEXT_PUBLIC_GEMINI_MODEL || 'gemini-pro'
    });

    const result = await model.generateContent(message);
    const response = await result.response;

    return {
      text: response.text(),
      metadata: {
        timestamp: Date.now(),
      },
    };
  }

  private async handleGeminiStreamingRequest(
    genAI: GoogleGenerativeAI,
    message: string,
    config: Partial<StreamConfig>
  ): Promise<AIResponse> {
    console.log('🔄 Processing Gemini streaming request...');

    const model = genAI.getGenerativeModel({
      model: config.model || process.env.NEXT_PUBLIC_GEMINI_MODEL || 'gemini-pro'
    });

    const result = await model.generateContent(message);
    const text = result.response.text();
    let fullText = '';

    // Since Gemini's streaming is not directly supported in the same way,
    // we'll simulate streaming by splitting the response
    const chunks = text.split(' ');

    for (const chunk of chunks) {
      fullText += chunk + ' ';
      if (config.onToken) {
        await config.onToken(chunk + ' ');
      }
      // Add a small delay to simulate streaming
      await new Promise(resolve => setTimeout(resolve, 50));
    }

    return {
      text: fullText.trim(),
      metadata: {
        timestamp: Date.now(),
      },
    };
  }
}