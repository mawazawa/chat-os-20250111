"use client";

import React, { useState } from "react";
import { nanoid } from "nanoid";
import { Loader2 } from "lucide-react";
import { type AIProvider } from "@/types/ai";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";

interface Message {
  id: string;
  content: string;
  sender: "user" | "ai";
  type: "text";
}

interface AdvancedChatWindowProps {
  initialMessages?: Message[];
  onSendMessage?: (message: string, provider?: AIProvider) => Promise<string>;
  className?: string;
  defaultProvider?: AIProvider;
}

export default function AdvancedChatWindow({
  initialMessages = [],
  onSendMessage,
  className,
  defaultProvider = "openai",
}: AdvancedChatWindowProps) {
  // State
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<AIProvider>(defaultProvider);
  const [isProviderLoading, setIsProviderLoading] = useState(false);

  // Handle message submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    console.log('🚀 Submitting message:', inputValue);
    console.log('📱 Selected provider:', selectedProvider);

    const newMessage: Message = {
      id: nanoid(),
      content: inputValue,
      sender: "user",
      type: "text",
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputValue("");

    try {
      setIsLoading(true);

      // If onSendMessage prop is provided, use it
      if (onSendMessage) {
        console.log('🔄 Using onSendMessage prop');
        const response = await onSendMessage(inputValue, selectedProvider);
        const aiMessage: Message = {
          id: nanoid(),
          content: response,
          sender: "ai",
          type: "text",
        };
        setMessages((prev) => [...prev, aiMessage]);
      } else {
        // Otherwise, call our API endpoint
        console.log('🔄 Calling API endpoint directly');
        const payload = {
          message: inputValue,
          config: {
            provider: selectedProvider,
          },
        };
        console.log('📦 Request payload:', payload);

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        console.log('📥 Response status:', response.status);
        const responseData = await response.json();
        console.log('📥 Response data:', responseData);

        if (!response.ok) {
          throw new Error(responseData.error || "Failed to send message");
        }

        const aiMessage: Message = {
          id: nanoid(),
          content: responseData.text,
          sender: "ai",
          type: "text",
        };

        setMessages((prev) => [...prev, aiMessage]);
      }
    } catch (error) {
      console.error("❌ Error sending message:", error);
      // Add error message to chat
      const errorMessage: Message = {
        id: nanoid(),
        content: error instanceof Error ? error.message : "Failed to send message",
        sender: "ai",
        type: "text",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Add provider options
  const providers: { value: AIProvider; label: string }[] = [
    { value: "openai", label: "OpenAI" },
    { value: "anthropic", label: "Anthropic" },
    { value: "gemini", label: "Google Gemini" },
    { value: "perplexity", label: "Perplexity" },
  ];

  // Handle provider change
  const handleProviderChange = async (provider: AIProvider) => {
    setIsProviderLoading(true);
    try {
      setSelectedProvider(provider);
      // You could add additional logic here like fetching provider-specific settings
    } catch (error) {
      console.error("Failed to change provider:", error);
    } finally {
      setIsProviderLoading(false);
    }
  };

  return (
    <div className="flex flex-col space-y-4">
      <div className="flex items-center space-x-2 px-4 py-2 border-b border-gray-700/30">
        <Select
          value={selectedProvider}
          onValueChange={handleProviderChange}
          disabled={isProviderLoading}
        >
          <SelectTrigger className="w-[180px] bg-transparent border-gray-700/30">
            <SelectValue placeholder="Select Provider" />
          </SelectTrigger>
          <SelectContent>
            {providers.map((provider) => (
              <SelectItem
                key={provider.value}
                value={provider.value}
                className="cursor-pointer"
              >
                <span>{provider.label}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {isProviderLoading && (
          <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.sender === "user" ? "justify-end" : "justify-start"
            } mb-4`}
          >
            <div
              className={`max-w-[70%] rounded-lg p-3 ${
                message.sender === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-700 text-gray-100"
              }`}
            >
              {message.content}
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-700/30">
        <div className="flex space-x-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 bg-gray-700/30 border border-gray-600/30 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              "Send"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

