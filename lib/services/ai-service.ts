import { AIConfig, AIProvider, AIResponse } from '@/types/ai';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { PerplexityAI } from '@perplexity/sdk';

export class AIService {
  private static instance: AIService;
  private providers: Map<AIProvider, any>;
  private defaultConfig: Partial<AIConfig>;

  private constructor() {
    this.providers = new Map();
    this.defaultConfig = {
      temperature: 0.7,
      maxTokens: 1000,
      topP: 1,
      presencePenalty: 0,
      frequencyPenalty: 0,
    };
    this.initializeProviders();
  }

  public static getInstance(): AIService {
    if (!AIService.instance) {
      AIService.instance = new AIService();
    }
    return AIService.instance;
  }

  private initializeProviders() {
    // Initialize OpenAI
    if (process.env.OPENAI_API_KEY) {
      this.providers.set('openai', new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
        organization: process.env.OPENAI_ORG_ID,
      }));
    }

    // Initialize Anthropic
    if (process.env.ANTHROPIC_API_KEY) {
      this.providers.set('anthropic', new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
      }));
    }

    // Initialize Google AI
    if (process.env.GOOGLE_API_KEY) {
      this.providers.set('gemini', new GoogleGenerativeAI(process.env.GOOGLE_API_KEY));
    }

    // Initialize other providers similarly
    // ... (Perplexity, Groq, etc.)
  }

  public async generateResponse(
    message: string,
    config: Partial<AIConfig> = {}
  ): Promise<AIResponse> {
    const startTime = Date.now();
    const provider = config.provider || process.env.NEXT_PUBLIC_DEFAULT_PROVIDER as AIProvider || 'openai';
    const providerInstance = this.providers.get(provider);

    if (!providerInstance) {
      throw new Error(`Provider ${provider} not initialized or supported`);
    }

    try {
      let response: AIResponse;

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
        // Add other providers
        default:
          throw new Error(`Provider ${provider} not implemented`);
      }

      // Add latency metadata
      response.metadata = {
        ...response.metadata,
        latency: Date.now() - startTime,
      };

      return response;
    } catch (error) {
      console.error(`Error with ${provider}:`, error);
      throw new Error(`Failed to generate response with ${provider}: ${error.message}`);
    }
  }

  private async handleOpenAIRequest(
    openai: OpenAI,
    message: string,
    config: Partial<AIConfig>
  ): Promise<AIResponse> {
    const completion = await openai.chat.completions.create({
      model: config.model || 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: message }],
      temperature: config.temperature || this.defaultConfig.temperature,
      max_tokens: config.maxTokens || this.defaultConfig.maxTokens,
      top_p: config.topP || this.defaultConfig.topP,
      presence_penalty: config.presencePenalty || this.defaultConfig.presencePenalty,
      frequency_penalty: config.frequencyPenalty || this.defaultConfig.frequencyPenalty,
    });

    return {
      message: completion.choices[0].message.content,
      provider: 'openai',
      model: config.model || 'gpt-3.5-turbo',
      metadata: {
        usage: completion.usage,
      },
    };
  }

  private async handleAnthropicRequest(
    anthropic: Anthropic,
    message: string,
    config: Partial<AIConfig>
  ): Promise<AIResponse> {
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
    genAI: any,
    message: string,
    config: Partial<AIConfig>
  ): Promise<AIResponse> {
    const model = genAI.getGenerativeModel({ model: config.model || 'gemini-pro' });
    const result = await model.generateContent(message);
    const response = await result.response;

    return {
      message: response.text(),
      provider: 'gemini',
      model: config.model || 'gemini-pro',
      metadata: {
        // Add relevant metadata from Gemini response
      },
    };
  }
}