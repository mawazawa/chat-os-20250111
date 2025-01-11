import { ToolCall } from './tools';

export type AIProvider = "anthropic" | "openai" | "gemini" | "perplexity";

export interface AIConfig {
  provider?: AIProvider;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  presencePenalty?: number;
  frequencyPenalty?: number;
}

export interface AIResponse {
  text: string;
  toolCalls?: ToolCall[];
  metadata: {
    usage?: {
      promptTokens: number;
      completionTokens: number;
      totalTokens: number;
    };
    latency?: number;
    timestamp?: number;
  };
}