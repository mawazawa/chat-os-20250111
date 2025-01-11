import { AIConfig, AIProvider, AIResponse } from '@/types/ai';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { PerplexityAI } from '@perplexity/sdk';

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

export class AIService {
  private static instance: AIService;
  private providers: Map<AIProvider, any>;
  private defaultConfig: Partial<AIConfig>;

  private constructor() {
    // Initialize with detailed logging for educational purposes
    console.log('🚀 Initializing AIService...');

    this.providers = new Map();
    this.defaultConfig = {
      temperature: 0.7,
      maxTokens: 1000,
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
        this.providers.set('openai', new OpenAI({
          apiKey: process.env.OPENAI_API_KEY,
          organization: process.env.OPENAI_ORG_ID,
        }));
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

      // Log available providers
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

    // Determine provider with fallback chain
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

      // Add performance metadata
      const latency = Date.now() - startTime;
      response.metadata = {
        ...response.metadata,
        latency,
        timestamp: Date.now(),
      };

      console.log('✅ Response generated successfully', {
        provider,
        latency,
        model: response.model,
      });

      return response;
    } catch (error: unknown) {
      console.error(`❌ Error with ${provider}:`, error);

      // Type guard for Error objects
      if (error instanceof Error) {
        throw new AIServiceError(
          `Failed to generate response with ${provider}: ${error.message}`,
          provider,
          error
        );
      } else {
        throw new AIServiceError(
          `Failed to generate response with ${provider}`,
          provider,
          error
        );
      }
    }
  }

  private async handleOpenAIRequest(
    openai: OpenAI,
    message: string,
    config: Partial<AIConfig>
  ): Promise<AIResponse> {
    console.log('🔄 Processing OpenAI request...');

    const completion = await openai.chat.completions.create({
      model: config.model || 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: message }],
      temperature: config.temperature || this.defaultConfig.temperature,
      max_tokens: config.maxTokens || this.defaultConfig.maxTokens,
      top_p: config.topP || this.defaultConfig.topP,
      presence_penalty: config.presencePenalty || this.defaultConfig.presencePenalty,
      frequency_penalty: config.frequencyPenalty || this.defaultConfig.frequencyPenalty,
    });

    // Handle potential null content
    const content = completion.choices[0].message.content;
    if (!content) {
      throw new Error('OpenAI returned null response');
    }

    return {
      message: content,
      provider: 'openai',
      model: config.model || 'gpt-3.5-turbo',
      metadata: {
        usage: {
          promptTokens: completion.usage?.prompt_tokens || 0,
          completionTokens: completion.usage?.completion_tokens || 0,
          totalTokens: completion.usage?.total_tokens || 0,
        },
      },
    };
  }

  private async handleAnthropicRequest(
    anthropic: Anthropic,
    message: string,
    config: Partial<AIConfig>
  ): Promise<AIResponse> {
    console.log('🔄 Processing Anthropic request...');

    const completion = await anthropic.messages.create({
      model: config.model || 'claude-2',
      messages: [{ role: 'user', content: message }],
      max_tokens: config.maxTokens,
      temperature: config.temperature,
    });

    return {
      message: completion.content[0].text,
      provider: 'anthropic',
      model: config.model || 'claude-2',
      metadata: {
        usage: {
          totalTokens: completion.usage?.input_tokens + completion.usage?.output_tokens,
          promptTokens: completion.usage?.input_tokens,
          completionTokens: completion.usage?.output_tokens,
        },
      },
    };
  }

  private async handleGeminiRequest(
    genAI: GoogleGenerativeAI,
    message: string,
    config: Partial<AIConfig>
  ): Promise<AIResponse> {
    console.log('🔄 Processing Gemini request...');

    const model = genAI.getGenerativeModel({ model: config.model || 'gemini-pro' });
    const result = await model.generateContent(message);
    const response = await result.response;

    return {
      message: response.text(),
      provider: 'gemini',
      model: config.model || 'gemini-pro',
      metadata: {
        // Add Gemini-specific metadata when available
        timestamp: Date.now(),
      },
    };
  }
}