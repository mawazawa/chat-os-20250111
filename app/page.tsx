'use client';

import AdvancedChatWindow from "@/components/AdvancedChatWindow";

export default function Home() {
  const handleMessage = async (message: string) => {
    try {
      console.log("Message sent:", message);

      // Example of using environment variables
      // Note: NEXT_PUBLIC_ prefix is required for client-side usage
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL;
      console.log('Base URL:', baseUrl);

      // For server-side API calls, you should create an API route
      // and make the call there instead of exposing API keys to the client
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        throw new Error('Failed to get AI response');
      }

      const data = await response.json();
      return data.response;
    } catch (error) {
      console.error('Error:', error);
      return "Sorry, there was an error processing your message.";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <main className="container mx-auto px-4 py-8">
        {/* Chat Window Container */}
        <div className="max-w-7xl mx-auto rounded-lg shadow-lg overflow-hidden bg-white dark:bg-gray-800">
          <AdvancedChatWindow onSendMessage={handleMessage} />
        </div>
      </main>
    </div>
  );
}
