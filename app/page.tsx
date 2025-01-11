'use client';

import AdvancedChatWindow from "@/components/AdvancedChatWindow";
import { type AIProvider } from "@/types/ai";

export default function Home() {
  const handleMessage = async (message: string, provider?: AIProvider) => {
    try {
      console.log("Message sent:", message, "Provider:", provider);

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          config: {
            provider
          }
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to get AI response');
      }

      const data = await response.json();
      return data.text; // API returns data.text, not data.response
    } catch (error) {
      console.error('Error:', error);
      throw error; // Let the chat window handle the error
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <main className="container mx-auto px-4 py-8">
        {/* Chat Window Container */}
        <div className="max-w-7xl mx-auto rounded-lg shadow-lg overflow-hidden bg-white dark:bg-gray-800">
          <AdvancedChatWindow
            onSendMessage={handleMessage}
            defaultProvider="openai"
          />
        </div>
      </main>
    </div>
  );
}
