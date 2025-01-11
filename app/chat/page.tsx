/**
 * Dedicated chat demo page featuring the full-screen chat interface
 * Provides a standalone environment for testing the AI chat functionality
 * @module app/chat/page
 */

'use client';

import { StreamingChatWindow } from '@/components/StreamingChatWindow';
import Link from 'next/link';

/**
 * Chat demo page component with navigation and full-height chat window
 * Features a header with back navigation and a responsive layout
 */
export default function ChatPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header - Navigation and branding */}
      <header className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <Link
              href="/"
              className="text-xl font-bold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              ← Back to Home
            </Link>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
              AI Chat Demo
            </h1>
          </div>
        </div>
      </header>

      {/* Main content - Chat interface */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto rounded-lg shadow-lg overflow-hidden bg-white dark:bg-gray-800 min-h-[80vh]">
          <StreamingChatWindow defaultProvider="anthropic" />
        </div>
      </main>
    </div>
  );
}