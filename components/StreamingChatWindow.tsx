'use client';

import { useState, useEffect, useRef } from 'react';
import { AIProvider } from '@/types/ai';
import { format } from 'date-fns';
import { ToolCall } from '@/types/tools';
import { ToolRenderer } from './ToolRenderer';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  toolCalls?: ToolCall[];
}

interface MessageGroup {
  date: string;
  messages: Message[];
}

interface StreamingChatWindowProps {
  defaultProvider?: AIProvider;
  className?: string;
}

const PROVIDERS = [
  { id: 'anthropic', name: 'Anthropic (Claude)' },
  { id: 'openai', name: 'OpenAI (GPT)' },
  { id: 'gemini', name: 'Google (Gemini)' },
] as const;

const QUICK_ACTIONS = [
  { id: 'help', label: 'Help me with...', prompt: 'I need help with ' },
  { id: 'explain', label: 'Explain...', prompt: 'Can you explain ' },
  { id: 'write', label: 'Write...', prompt: 'Can you write ' },
  { id: 'analyze', label: 'Analyze...', prompt: 'Can you analyze ' },
];

function groupMessagesByDate(messages: Message[]): MessageGroup[] {
  const groups: { [key: string]: Message[] } = {};

  messages.forEach(message => {
    const date = format(message.timestamp, 'MMMM d, yyyy');
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
  });

  return Object.entries(groups).map(([date, messages]) => ({
    date,
    messages,
  }));
}

function formatMessageTime(timestamp: number): string {
  return format(timestamp, 'h:mm a');
}

export function StreamingChatWindow({
  defaultProvider = 'anthropic',
  className = '',
}: StreamingChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentResponse, setCurrentResponse] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<AIProvider>(defaultProvider);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showQuickActions, setShowQuickActions] = useState(false);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, currentResponse]);

  const handleQuickAction = (prompt: string) => {
    setInput(prev => prev + prompt);
    setShowQuickActions(false);
  };

  const handleClearChat = () => {
    setMessages([]);
    setCurrentResponse('');
    setError(null);
  };

  const handleRetry = async () => {
    if (messages.length === 0) return;

    const lastUserMessage = messages.findLast(m => m.role === 'user');
    if (!lastUserMessage) return;

    // Remove the last assistant message if it exists
    setMessages(prev => {
      const lastIndex = prev.length - 1;
      if (lastIndex >= 0 && prev[lastIndex].role === 'assistant') {
        return prev.slice(0, lastIndex);
      }
      return prev;
    });

    // Retry with the last user message
    setInput(lastUserMessage.content);
    await handleSubmit(new Event('submit') as any);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    // Reset error state
    setError(null);

    // Add user message with timestamp
    const userMessage = {
      role: 'user' as const,
      content: input,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setCurrentResponse('');

    try {
      console.log('Sending request with provider:', selectedProvider);
      // Create event source for streaming
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: input,
          config: {
            provider: selectedProvider,
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get response');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No reader available');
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
              if (data.error) {
                throw new Error(data.error);
              }
              if (data.token) {
                setCurrentResponse(prev => prev + data.token);
              }
              if (data.done) {
                // Add assistant message when done
                setMessages(prev => [
                  ...prev,
                  {
                    role: 'assistant',
                    content: data.text,
                    timestamp: Date.now()
                  }
                ]);
                setCurrentResponse('');
                break;
              }
            } catch (e) {
              console.error('Error parsing SSE data:', e);
              throw e;
            }
          }
        }
      }
    } catch (error) {
      console.error('Error:', error);
      setError(error instanceof Error ? error.message : 'An unexpected error occurred');
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: error instanceof Error ? error.message : 'Sorry, there was an error processing your message.',
          timestamp: Date.now()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Header with Provider Selector and Actions */}
      <div className="p-4 border-b bg-gray-50 dark:bg-gray-900">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Chat</h2>
          <div className="flex items-center gap-2">
            <label htmlFor="provider" className="text-sm font-medium">
              AI Provider:
            </label>
            <select
              id="provider"
              value={selectedProvider}
              onChange={(e) => setSelectedProvider(e.target.value as AIProvider)}
              className="p-2 border rounded-lg bg-white dark:bg-gray-800"
              disabled={isLoading}
            >
              {PROVIDERS.map((provider) => (
                <option key={provider.id} value={provider.id}>
                  {provider.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setShowQuickActions(!showQuickActions)}
            className="px-3 py-1 text-sm rounded-lg bg-blue-100 hover:bg-blue-200 dark:bg-blue-900 dark:hover:bg-blue-800 transition-colors"
          >
            Quick Actions
          </button>
          <button
            onClick={handleClearChat}
            className="px-3 py-1 text-sm rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-colors"
          >
            Clear Chat
          </button>
          <button
            onClick={handleRetry}
            disabled={messages.length === 0 || isLoading}
            className="px-3 py-1 text-sm rounded-lg bg-green-100 hover:bg-green-200 dark:bg-green-900 dark:hover:bg-green-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Retry Last
          </button>
        </div>

        {/* Quick Actions Dropdown */}
        {showQuickActions && (
          <div className="mt-2 p-2 bg-white dark:bg-gray-800 rounded-lg border grid grid-cols-2 gap-2">
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action.id}
                onClick={() => handleQuickAction(action.prompt)}
                className="p-2 text-sm text-left rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                {action.label}
              </button>
            ))}
          </div>
        )}

        {error && (
          <div className="mt-2 p-2 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 rounded">
            {error}
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {groupMessagesByDate(messages).map((group, groupIndex) => (
          <div key={groupIndex} className="space-y-4">
            <div className="sticky top-0 z-10 flex justify-center">
              <span className="bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full text-sm text-gray-500">
                {group.date}
              </span>
            </div>
            {group.messages.map((message, messageIndex) => (
              <div
                key={messageIndex}
                className={`flex ${
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div className="flex flex-col max-w-[80%] gap-1">
                  <div
                    className={`rounded-lg p-4 ${
                      message.role === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-200 dark:bg-gray-700'
                    }`}
                  >
                    {message.content}
                    {message.toolCalls?.map((toolCall, toolIndex) => (
                      <div key={toolIndex} className="mt-4">
                        <ToolRenderer toolCall={toolCall} />
                      </div>
                    ))}
                  </div>
                  <span className="text-xs text-gray-500 px-1">
                    {formatMessageTime(message.timestamp)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ))}
        {currentResponse && (
          <div className="flex justify-start">
            <div className="flex flex-col max-w-[80%] gap-1">
              <div className="rounded-lg p-4 bg-gray-200 dark:bg-gray-700">
                {currentResponse}
                <span className="animate-pulse">▊</span>
              </div>
              <span className="text-xs text-gray-500 px-1">
                {formatMessageTime(Date.now())}
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="p-4 border-t">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 p-2 border rounded-lg dark:bg-gray-800"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading}
            className={`px-4 py-2 rounded-lg ${
              isLoading
                ? 'bg-gray-400'
                : 'bg-blue-500 hover:bg-blue-600 active:bg-blue-700'
            } text-white transition-colors`}
          >
            {isLoading ? 'Sending...' : 'Send'}
          </button>
        </div>
      </form>
    </div>
  );
}