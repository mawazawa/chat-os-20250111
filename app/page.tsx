'use client';

import { StreamingChatWindow } from "@/components/StreamingChatWindow";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <main className="container mx-auto px-4 py-8">
        {/* Chat Window Container */}
        <div className="max-w-7xl mx-auto rounded-lg shadow-lg overflow-hidden bg-white dark:bg-gray-800 min-h-[80vh]">
          <StreamingChatWindow defaultProvider="anthropic" />
        </div>
      </main>
    </div>
  );
}
