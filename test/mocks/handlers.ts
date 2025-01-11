import { http, HttpResponse } from 'msw'

// Mock responses for different providers
const mockOpenAIResponse = {
  id: 'mock-completion',
  choices: [{ message: { content: 'Mock OpenAI response' } }]
}

const mockAnthropicResponse = {
  id: 'mock-completion',
  content: [{ text: 'Mock Anthropic response' }]
}

const mockGoogleAIResponse = {
  candidates: [{ content: { parts: [{ text: 'Mock Google AI response' }] } }]
}

// Define handlers for each provider
export const handlers = [
  // OpenAI handler
  http.post('https://api.openai.com/v1/chat/completions', () => {
    return HttpResponse.json(mockOpenAIResponse)
  }),

  // Anthropic handler
  http.post('https://api.anthropic.com/v1/messages', () => {
    return HttpResponse.json(mockAnthropicResponse)
  }),

  // Google AI handler
  http.post('https://generativelanguage.googleapis.com/v1beta/models/*/generateContent', () => {
    return HttpResponse.json(mockGoogleAIResponse)
  }),

  // File upload handler
  http.post('/api/upload', () => {
    return HttpResponse.json({ url: 'https://mock-upload-url.com/file.pdf' })
  })
]