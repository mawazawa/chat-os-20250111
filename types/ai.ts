export type AIProvider =
  | 'openai'
  | 'anthropic'
  | 'gemini'
  | 'perplexity'
  | 'grok'
  | 'groq'
  | 'llama';

export interface AIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  provider?: AIProvider;
  metadata?: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
    topP?: number;
    presencePenalty?: number;
    frequencyPenalty?: number;
    [key: string]: any;
  };
}

export interface AIConfig {
  provider: AIProvider;
  model: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  presencePenalty?: number;
  frequencyPenalty?: number;
  systemPrompt?: string;
}

export interface AIResponse {
  message: string;
  provider: AIProvider;
  model: string;
  metadata?: {
    usage?: {
      promptTokens: number;
      completionTokens: number;
      totalTokens: number;
    };
    latency?: number;
    [key: string]: any;
  };
}