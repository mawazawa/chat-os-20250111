import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { format } from 'date-fns'
import { ScrollArea } from "@/components/ui/scroll-area"
import { ChevronDown, X } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface ChatSession {
  id: string
  date: Date
  summary: string
  labels: string[]
}

interface ChatHistoryPanelProps {
  isOpen: boolean
  onClose: () => void
  chatSessions: ChatSession[]
}

const labelColors: { [key: string]: string } = {
  'Witness Testimony': 'bg-blue-500',
  'Evidence': 'bg-green-500',
  'Asset Division': 'bg-yellow-500',
  'Parenting Plan': 'bg-purple-500',
  'Collaborative Plan': 'bg-pink-500',
  'Financial Plan': 'bg-indigo-500',
  'Mental Health': 'bg-red-500',
  'Journal': 'bg-teal-500',
}

export function ChatHistoryPanel({ isOpen, onClose, chatSessions }: ChatHistoryPanelProps) {
  const [expandedSessions, setExpandedSessions] = useState<string[]>([])

  const toggleSession = (id: string) => {
    setExpandedSessions(prev => 
      prev.includes(id) ? prev.filter(sessionId => sessionId !== id) : [...prev, id]
    )
  }

  const groupedSessions = chatSessions.reduce((acc, session) => {
    const key = format(session.date, 'MMMM yyyy')
    if (!acc[key]) {
      acc[key] = []
    }
    acc[key].push(session)
    return acc
  }, {} as Record<string, ChatSession[]>)

  return (
    <motion.div
      initial={{ x: -300 }}
      animate={{ x: isOpen ? 0 : -300 }}
      exit={{ x: -300 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={cn(
        "fixed left-0 top-0 h-full w-[300px]",
        "bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-xl",
        "border-r border-white/10",
        "before:content-[''] before:absolute before:inset-0 before:bg-gradient-to-br before:from-white/10 before:to-white/5",
        "after:content-[''] after:absolute after:inset-0 after:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]",
        "overflow-hidden z-50"
      )}
    >
      <div className="flex justify-between items-center p-4 border-b border-gray-700/30">
        <h2 className="text-xl font-bold text-white">Chat History</h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="text-gray-400 hover:text-white"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>
      <ScrollArea className="h-[calc(100%-64px)] p-4">
        <AnimatePresence>
          {Object.entries(groupedSessions).map(([month, sessions]) => (
            <motion.div
              key={month}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="mb-6"
            >
              <h3 className="text-sm font-semibold text-gray-400 mb-2">{month}</h3>
              {sessions.map((session) => (
                <motion.div 
                  key={session.id} 
                  className="bg-gray-700/40 rounded-lg p-3 mb-2 cursor-pointer hover:bg-gray-600/40 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div 
                    className="flex justify-between items-center mb-1"
                    onClick={() => toggleSession(session.id)}
                  >
                    <span className="text-xs text-gray-300">
                      {format(session.date, 'MMM d')}
                    </span>
                    <motion.div
                      animate={{ rotate: expandedSessions.includes(session.id) ? 180 : 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ChevronDown className="h-4 w-4 text-gray-400" />
                    </motion.div>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {session.labels.map((label, index) => (
                      <span 
                        key={index}
                        className={`text-xs px-2 py-0.5 rounded-full text-white ${labelColors[label] || 'bg-gray-500'} shadow-md transform hover:scale-105 transition-transform`}
                        style={{
                          textShadow: '0 1px 2px rgba(0,0,0,0.1)',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.2)'
                        }}
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                  <AnimatePresence>
                    {expandedSessions.includes(session.id) && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <p className="text-sm text-white mt-2">{session.summary}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </motion.div>
          ))}
        </AnimatePresence>
      </ScrollArea>
    </motion.div>
  )
}

