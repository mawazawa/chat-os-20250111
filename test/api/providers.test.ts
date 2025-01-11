import { describe, it, expect } from 'vitest'
import { server } from '../mocks/setup'
import { http, HttpResponse } from 'msw'

describe('AI Provider API Mocking', () => {
  it('mocks OpenAI response', async () => {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] })
    })

    const data = await response.json()
    expect(data.choices[0].message.content).toBe('Mock OpenAI response')
  })

  it('mocks Anthropic response', async () => {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] })
    })

    const data = await response.json()
    expect(data.content[0].text).toBe('Mock Anthropic response')
  })

  it('handles custom responses', async () => {
    // Override handler for a specific test
    server.use(
      http.post('https://api.openai.com/v1/chat/completions', () => {
        return HttpResponse.json({
          id: 'custom-mock',
          choices: [{ message: { content: 'Custom response' } }]
        })
      })
    )

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] })
    })

    const data = await response.json()
    expect(data.choices[0].message.content).toBe('Custom response')
  })
})