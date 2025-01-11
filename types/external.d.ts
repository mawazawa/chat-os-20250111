declare module '@anthropic-ai/sdk' {
  export interface AnthropicMessage {
    role: 'user' | 'assistant';
    content: string;
  }

  export interface AnthropicUsage {
    input_tokens: number;
    output_tokens: number;
  }

  export interface AnthropicCompletion {
    id: string;
    content: Array<{ text: string }>;
    model: string;
    usage?: AnthropicUsage;
  }

  export interface AnthropicOptions {
    apiKey: string;
  }

  export default class Anthropic {
    constructor(options: AnthropicOptions);
    messages: {
      create(params: {
        model: string;
        messages: AnthropicMessage[];
        max_tokens?: number;
        temperature?: number;
      }): Promise<AnthropicCompletion>;
    };
  }
}

declare module '@google/generative-ai' {
  export class GoogleGenerativeAI {
    constructor(apiKey: string);
    getGenerativeModel(options: { model: string }): GenerativeModel;
  }

  export interface GenerativeModel {
    generateContent(prompt: string): Promise<GenerateContentResult>;
  }

  export interface GenerateContentResult {
    response: {
      text(): string;
    };
  }
}

declare module '@perplexity/sdk' {
  export interface PerplexityOptions {
    apiKey: string;
  }

  export class PerplexityAI {
    constructor(options: PerplexityOptions);
    complete(params: {
      model: string;
      prompt: string;
      max_tokens?: number;
      temperature?: number;
    }): Promise<{
      choices: Array<{
        text: string;
      }>;
    }>;
  }
}