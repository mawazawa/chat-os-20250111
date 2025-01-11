'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"

interface Message {
  id: string
  content: string
  sender: 'user' | 'ai'
  type: 'text' | 'pdf'
  fileName?: string
}

interface SidebarHistoryProps {
  messages: Message[]
  isOpen: boolean
  onClose: () => void
  onMessageClick: (message: Message) => void
}

export function SidebarHistory({ messages, isOpen, onClose, onMessageClick }: SidebarHistoryProps) {
  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: isOpen ? 0 : '100%' }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="fixed top-0 right-0 w-80 h-full bg-gray-800 shadow-lg z-50"
    >
      <div className="flex justify-between items-center p-4 border-b border-gray-700">
        <h2 className="text-xl font-bold text-white">Chat History</h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="text-gray-400 hover:text-white"
        >
          <X className="h-6 w-6" />
        </Button>
      </div>
      <ScrollArea className="h-[calc(100vh-64px)] p-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className="mb-4 p-2 rounded cursor-pointer hover:bg-gray-700 transition-colors"
            onClick={() => onMessageClick(message)}
          >
            <p className="text-sm text-gray-300">{message.sender === 'user' ? 'You' : 'AI'}</p>
            <p className="text-white truncate">
              {message.type === 'pdf' ? `PDF: ${message.fileName}` : message.content}
            </p>
          </div>
        ))}
      </ScrollArea>
    </motion.div>
  )
}

