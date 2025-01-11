"use client";

import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence, useDragControls } from "framer-motion";
import { Send, Loader2, FileIcon, PanelLeftOpen, Mic, Copy, X, ChevronLeft, MessageSquare, Palette, PenTool, Minimize2, Maximize2, Plus, Bug } from 'lucide-react';
import { nanoid } from "nanoid";
import { useDropzone } from "react-dropzone";
import Image from "next/image";

import "./AdvancedChatWindow.css";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

// Types
interface Message {
  id: string;
  content: string;
  sender: "user" | "ai";
  type: "text" | "file" | "poll";
  fileName?: string;
  pollOptions?: string[];
  pollResults?: number[];
}

interface ChatSession {
  id: string;
  name: string;
  messages: Message[];
  labels: string[];
}

interface AdvancedChatWindowProps {
  initialMessages?: Message[];
  onSendMessage: (message: string, file?: File) => Promise<string>;
  className?: string;
}

const themes = [
  { name: "Default", bg: "from-gray-900/10 to-gray-800/10" },
  { name: "Ocean", bg: "from-blue-900/10 to-blue-800/10" },
  { name: "Forest", bg: "from-green-900/10 to-green-800/10" },
  { name: "Sunset", bg: "from-orange-900/10 to-orange-800/10" },
  { name: "Lavender", bg: "from-purple-900/10 to-purple-800/10" },
];

export default function AdvancedChatWindow({
  initialMessages = [],
  onSendMessage,
  className,
}: AdvancedChatWindowProps) {
  // State
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([
    {
      id: "1",
      name: "Current Chat",
      messages: initialMessages,
      labels: ["General"],
    },
  ]);
  const [currentSessionId, setCurrentSessionId] = useState("1");
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isFileUploadOpen, setIsFileUploadOpen] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [currentTheme, setCurrentTheme] = useState(themes[0]);
  const [isListening, setIsListening] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isLedOn, setIsLedOn] = useState(false);
  const [debugMode, setDebugMode] = useState(false);

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatWindowRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragControls = useDragControls();

  // Sizing
  const [size, setSize] = useState({ width: 800, height: 600 });

  // Current session
  const currentSession = useMemo(
    () => chatSessions.find((s) => s.id === currentSessionId),
    [chatSessions, currentSessionId]
  );
  const messages = useMemo(() => (currentSession ? currentSession.messages : []), [
    currentSession,
  ]);

  // Scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);
  useEffect(scrollToBottom, [messages]);

  // LED blink effect
  useEffect(() => {
    const interval = setInterval(() => {
      setIsLedOn((prev) => !prev);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Send message callback
  const handleSend = useCallback(
    async (content: string, file?: File) => {
      if (content.trim() === "" && !file) return;
      const userMessage: Message = {
        id: nanoid(),
        content: file ? `Uploaded file: ${file.name}` : content,
        sender: "user",
        type: file ? "file" : "text",
        fileName: file?.name,
      };

      // Add user message
      setChatSessions((prev) =>
        prev.map((session) =>
          session.id === currentSessionId
            ? { ...session, messages: [...session.messages, userMessage] }
            : session
        )
      );
      setInput("");
      setIsLoading(true);
      setIsFileUploadOpen(false);
      setIsTyping(true);

      try {
        // onSendMessage returns AI response as string
        const aiResponse = await onSendMessage(content, file);
        const aiMessage: Message = {
          id: nanoid(),
          content: aiResponse,
          sender: "ai",
          type: "text",
        };

        // Add AI response
        setChatSessions((prev) =>
          prev.map((session) =>
            session.id === currentSessionId
              ? { ...session, messages: [...session.messages, aiMessage] }
              : session
          )
        );

        // Optional TTS
        if ("speechSynthesis" in window) {
          const utterance = new SpeechSynthesisUtterance(aiResponse);
          window.speechSynthesis.speak(utterance);
        }
      } catch (error) {
        console.error("Failed to get AI response:", error);
      } finally {
        setIsLoading(false);
        setIsTyping(false);
      }
    },
    [currentSessionId, onSendMessage]
  );

  // File upload
  const simulateFileUpload = useCallback(() => {
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  }, []);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        setUploadedFile(acceptedFiles[0]);
        simulateFileUpload();
      } else {
        setInput("File upload failed. Please try again.");
      }
    },
    [simulateFileUpload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
        ".docx",
      ],
      "text/plain": [".txt"],
    },
    multiple: false,
    noClick: true,
    noKeyboard: true,
  });

  // Copy to clipboard
  const copyToClipboard = () => {
    const chatHistory = messages.map((m) => `${m.sender}: ${m.content}`).join("\n");
    navigator.clipboard.writeText(chatHistory);
  };

  // Resize
  const handleResize = (e: React.MouseEvent) => {
    if (chatWindowRef.current) {
      const rect = chatWindowRef.current.getBoundingClientRect();
      const newWidth = e.clientX - rect.left;
      const newHeight = e.clientY - rect.top;
      setSize({ width: newWidth, height: newHeight });
    }
  };

  function debounce(func: Function, wait: number) {
    let timeout: NodeJS.Timeout;
    return (...args: any[]) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  }

  const debouncedHandleResize = useMemo(
    () =>
      debounce((e: React.MouseEvent) => {
        if (chatWindowRef.current) {
          const rect = chatWindowRef.current.getBoundingClientRect();
          const newWidth = e.clientX - rect.left;
          const newHeight = e.clientY - rect.top;
          setSize({ width: newWidth, height: newHeight });
        }
      }, 16),
    [chatWindowRef]
  );

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isResizing) {
        debouncedHandleResize(e as unknown as React.MouseEvent);
      }
    };
    const handleMouseUp = () => setIsResizing(false);
    if (isResizing) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing, debouncedHandleResize]);

  // Manage sessions
  const createNewSession = useCallback(() => {
    const newSession: ChatSession = {
      id: nanoid(),
      name: `Chat ${chatSessions.length + 1}`,
      messages: [],
      labels: ["New"],
    };
    setChatSessions((prev) => [...prev, newSession]);
    setCurrentSessionId(newSession.id);
  }, [chatSessions.length]);

  // Voice input
  const startListening = useCallback(() => {
    if ("webkitSpeechRecognition" in window) {
      const recognition = new (window as any).webkitSpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
      };
      recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
        setInput("Speech recognition failed. Please try again.");
      };
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } else {
      setInput("Speech recognition is not supported in your browser.");
    }
  }, []);

  // Poll creation
  const createPoll = () => {
    const pollMessage: Message = {
      id: nanoid(),
      content: "What do you think about this feature?",
      sender: "user",
      type: "poll",
      pollOptions: ["Great!", "Needs improvement", "Not useful"],
      pollResults: [0, 0, 0],
    };
    setChatSessions((prev) =>
      prev.map((session) =>
        session.id === currentSessionId
          ? { ...session, messages: [...session.messages, pollMessage] }
          : session
      )
    );
  };

  const handlePollVote = useCallback((messageId: string, optionIndex: number) => {
    setChatSessions((prev) =>
      prev.map((session) => ({
        ...session,
        messages: session.messages.map((message) =>
          message.id === messageId && message.type === "poll" && message.pollResults
            ? {
                ...message,
                pollResults: message.pollResults.map((count, idx) =>
                  idx === optionIndex ? count + 1 : count
                ),
              }
            : message
        ),
      }))
    );
  }, []);

  // Drawing
  const toggleDrawing = () => setIsDrawing(!isDrawing);
  function useDrawingMode(
    active: boolean,
    canvasRef: React.RefObject<HTMLCanvasElement>
  ) {
    useEffect(() => {
      if (!active || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      let drawing = false;
      let lastX = 0;
      let lastY = 0;

      const startDrawing = (e: MouseEvent) => {
        drawing = true;
        [lastX, lastY] = [e.offsetX, e.offsetY];
      };
      const draw = (e: MouseEvent) => {
        if (!drawing) return;
        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(e.offsetX, e.offsetY);
        ctx.stroke();
        [lastX, lastY] = [e.offsetX, e.offsetY];
      };
      const stopDrawing = () => (drawing = false);

      canvas.addEventListener("mousedown", startDrawing);
      canvas.addEventListener("mousemove", draw);
      canvas.addEventListener("mouseup", stopDrawing);
      canvas.addEventListener("mouseout", stopDrawing);
      return () => {
        canvas.removeEventListener("mousedown", startDrawing);
        canvas.removeEventListener("mousemove", draw);
        canvas.removeEventListener("mouseup", stopDrawing);
        canvas.removeEventListener("mouseout", stopDrawing);
      };
    }, [active, canvasRef]);
  }
  useDrawingMode(isDrawing, canvasRef);

  // Collapse
  const toggleCollapse = () => setIsCollapsed(!isCollapsed);

  // Debug
  const DebugPanel = () => (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="bg-gray-900/50 p-4 rounded-lg mt-4"
    >
      <h3 className="text-white font-bold mb-2">Debug Info</h3>
      <pre className="text-xs text-gray-300 overflow-auto max-h-40">
        {JSON.stringify(
          { size, isResizing, isTyping, uploadProgress, isListening, isDrawing },
          null,
          2
        )}
      </pre>
    </motion.div>
  );

  // Loading animation
  const LoadingIndicator = () => (
    <motion.div
      className="flex justify-center items-center h-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="dot-flashing" />
    </motion.div>
  );

  return (
    <TooltipProvider>
      <motion.div
        {...getRootProps()}
        ref={chatWindowRef}
        style={{ width: isCollapsed ? 300 : size.width, height: isCollapsed ? 60 : size.height }}
        className={cn(
          "relative flex rounded-xl overflow-hidden border border-gray-700/30 shadow-lg transition-all duration-300 ease-in-out",
          `bg-gradient-to-br ${currentTheme.bg}`,
          className
        )}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        drag
        dragControls={dragControls}
        dragMomentum={false}
      >
        <AnimatePresence>
          {isDragActive && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 flex items-center justify-center bg-blue-500/20 backdrop-blur-sm"
            >
              <div className="text-white text-2xl font-bold">Drop your file here</div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="absolute left-0 top-0 bottom-0 w-[300px] bg-gray-900/30 backdrop-blur-lg border-r border-gray-700/30 overflow-hidden z-10"
            >
              <div className="p-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-white">Chat History</h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsSidebarOpen(false)}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
                <Button
                  variant="outline"
                  onClick={createNewSession}
                  className="w-full mb-4"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  New Chat
                </Button>
                <ScrollArea className="h-[calc(100vh-150px)]">
                  {chatSessions.map((session) => (
                    <motion.div
                      key={session.id}
                      className={cn(
                        "p-2 rounded-lg cursor-pointer mb-2",
                        session.id === currentSessionId
                          ? "bg-blue-600/50 text-white"
                          : "hover:bg-gray-700/50 text-gray-300"
                      )}
                      onClick={() => setCurrentSessionId(session.id)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex justify-between items-center">
                        <span>{session.name}</span>
                        <div className="flex space-x-1">
                          {session.labels.map((label, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 text-xs rounded-full bg-gray-700/50 text-gray-300"
                            >
                              {label}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </ScrollArea>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toggle Sidebar */}
        <motion.div
          className="absolute -left-3 top-1/2 -translate-y-1/2 w-12 h-24 cursor-pointer z-20"
          initial={{ x: -5 }}
          animate={{ x: isSidebarOpen ? 0 : -5, opacity: 0.7 }}
          whileHover={{ x: isSidebarOpen ? -5 : 0, opacity: 1 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        >
          <motion.div
            className="absolute left-0 top-1/2 -translate-y-1/2 w-6 h-16 bg-gray-800/30 rounded-r-full"
            animate={{ x: [-1, 1, -1], rotate: isSidebarOpen ? -5 : 5 }}
            transition={{
              x: { repeat: Infinity, duration: 2, ease: "easeInOut" },
              rotate: { duration: 0.3 },
            }}
          >
            <ChevronLeft
              className="h-6 w-6 text-gray-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ transform: `rotate(${isSidebarOpen ? 180 : 0}deg)` }}
            />
          </motion.div>
        </motion.div>

        <div className="flex flex-col flex-grow">
          {/* Header */}
          <div
            className="flex items-center justify-between p-4 bg-gray-800/20 cursor-move"
            onPointerDown={(e) => dragControls.start(e)}
            onDoubleClick={toggleCollapse}
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="text-gray-400 hover:text-white"
            >
              <PanelLeftOpen className="h-5 w-5" />
            </Button>
            <h2 className="text-xl font-bold text-white">Chat Window</h2>
            <div className="flex items-center space-x-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={copyToClipboard}
                    className="text-gray-400 hover:text-white"
                  >
                    <Copy className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Copy chat history</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setCurrentTheme(themes[Math.floor(Math.random() * themes.length)])}
                    className="text-gray-400 hover:text-white"
                  >
                    <Palette className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Change theme</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleCollapse}
                    className="text-gray-400 hover:text-white"
                  >
                    {isCollapsed ? <Maximize2 className="h-5 w-5" /> : <Minimize2 className="h-5 w-5" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{isCollapsed ? "Expand" : "Collapse"} chat window</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDebugMode(!debugMode)}
                    className="text-gray-400 hover:text-white"
                  >
                    <Bug className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Toggle debug mode</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>

          {/* Collapsible Content */}
          {!isCollapsed && (
            <>
              {/* Messages */}
              <ScrollArea className="flex-grow p-4 space-y-4">
                <AnimatePresence initial={false}>
                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                      className={cn(
                        "flex items-end space-x-2",
                        message.sender === "user" ? "justify-end" : "justify-start"
                      )}
                    >
                      {message.sender === "user" && (
                        <Image
                          src="/placeholder-user.jpg"
                          alt="User Avatar"
                          width={40}
                          height={40}
                          className="rounded-full filter grayscale"
                        />
                      )}
                      <motion.div
                        className={cn(
                          "max-w-[80%] rounded-lg px-4 py-2 shadow-md",
                          message.sender === "user"
                            ? "bg-blue-600/50 text-white"
                            : "bg-gray-700/50 text-gray-100"
                        )}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        {message.type === "file" ? (
                          <div className="flex items-center space-x-2">
                            <FileIcon className="w-5 h-5" />
                            <span className="text-sm">{message.fileName}</span>
                          </div>
                        ) : message.type === "poll" ? (
                          <div>
                            <p className="font-semibold mb-2">
                              {message.content}
                            </p>
                            {message.pollOptions?.map((option, index) => (
                              <Button
                                key={index}
                                variant="outline"
                                size="sm"
                                onClick={() => handlePollVote(message.id, index)}
                                className="mr-2 mb-2"
                              >
                                {option} ({message.pollResults?.[index] || 0})
                              </Button>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm">{message.content}</p>
                        )}
                      </motion.div>
                      {message.sender === "ai" && (
                        <Image
                          src="/placeholder-ai.jpg"
                          alt="AI Avatar"
                          width={40}
                          height={40}
                          className="rounded-full filter grayscale"
                        />
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>

                {/* Loading + Typing */}
                {isLoading && <LoadingIndicator />}
                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center space-x-2"
                  >
                    <div className="bg-gray-700/50 rounded-full px-4 py-2">
                      <motion.div
                        className="flex space-x-1"
                        animate={{ y: [0, -5, 0] }}
                        transition={{ repeat: Infinity, duration: 0.6, ease: "easeInOut" }}
                      >
                        <div className="w-2 h-2 bg-gray-400 rounded-full" />
                        <div className="w-2 h-2 bg-gray-400 rounded-full" />
                        <div className="w-2 h-2 bg-gray-400 rounded-full" />
                      </motion.div>
                    </div>
                  </motion.div>
                )}
                <div ref={messagesEndRef} />
              </ScrollArea>

              {/* Drawing Canvas */}
              {isDrawing && (
                <div className="p-4 bg-gray-800/20">
                  <canvas
                    ref={canvasRef}
                    width={size.width - 40}
                    height={200}
                    className="bg-white rounded-lg"
                  />
                </div>
              )}

              {/* Input + File Upload */}
              <div className="p-4 bg-gray-800/20">
                <AnimatePresence>
                  {isFileUploadOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mb-4"
                    >
                      <div
                        {...getRootProps()}
                        className={cn(
                          "p-6 border-2 border-dashed rounded-xl text-center cursor-pointer transition-all duration-300 relative",
                          "bg-gradient-to-br from-gray-800/20 to-gray-700/20 backdrop-blur-xl hover:bg-gray-700/20",
                          "before:content-[''] before:absolute before:inset-0 before:bg-white/5 before:rounded-xl",
                          "after:content-[''] after:absolute after:inset-0 after:rounded-xl after:shadow-[inset_0_0_20px_rgba(255,255,255,0.1)]",
                          isDragActive ? "border-blue-500 bg-blue-500/20" : "border-gray-600/30"
                        )}
                      >
                        <input {...getInputProps()} />
                        {uploadedFile ? (
                          <div>
                            <p className="text-gray-300 mb-2">{uploadedFile.name}</p>
                            <div className="w-full bg-gray-700 rounded-full h-2.5">
                              <motion.div
                                className="bg-blue-600 h-2.5 rounded-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${uploadProgress}%` }}
                                transition={{ duration: 0.5 }}
                              />
                            </div>
                          </div>
                        ) : (
                          <p className="text-gray-300">Drag &amp; drop a file here, or click to select a file</p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend(input);
                  }}
                  className="flex space-x-2"
                >
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-gray-400 hover:text-white hover:bg-gray-700/50"
                        onClick={() => setIsFileUploadOpen(!isFileUploadOpen)}
                      >
                        <FileIcon className="w-5 h-5" style={{ border: "1px solid currentColor" }} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Upload file</p>
                    </TooltipContent>
                  </Tooltip>

                  <div className="relative flex-grow">
                    <Input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Type your message..."
                      className="w-full bg-gray-700/30 border-gray-600/30 text-white placeholder-gray-400 rounded-full focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className={`rounded-full ${isListening ? "bg-red-500" : "bg-gray-700/30"} border-gray-600/30 text-white hover:bg-gray-600/50`}
                        onClick={startListening}
                      >
                        <Mic className="h-5 w-5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Voice input</p>
                    </TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="rounded-full bg-gray-700/30 border-gray-600/30 text-white hover:bg-gray-600/50"
                        onClick={createPoll}
                      >
                        <MessageSquare className="h-5 w-5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Create poll</p>
                    </TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className={`rounded-full ${isDrawing ? "bg-green-500" : "bg-gray-700/30"} border-gray-600/30 text-white hover:bg-gray-600/50`}
                        onClick={toggleDrawing}
                      >
                        <PenTool className="h-5 w-5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{isDrawing ? "Stop drawing" : "Start drawing"}</p>
                    </TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="submit"
                        disabled={isLoading || input.trim() === ""}
                        className="rounded-full bg-blue-600/50 hover:bg-blue-500/50 text-white"
                      >
                        {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Send message</p>
                    </TooltipContent>
                  </Tooltip>
                </form>
              </div>
              {debugMode && <DebugPanel />}
            </>
          )}
        </div>

        {/* Resize handle */}
        <div
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize"
          onMouseDown={() => setIsResizing(true)}
        >
          <div className="absolute bottom-0 right-0 w-4 h-4 transition-opacity duration-200 opacity-0 hover:opacity-100">
            <div className="absolute bottom-0 right-0 w-3 h-0.5 bg-blue-500 rounded-full transform rotate-45 origin-bottom-right shadow-neon" />
            <div className="absolute bottom-0 right-0 w-0.5 bg-blue-500 rounded-full transform -rotate-45 origin-bottom-right shadow-neon" />
          </div>
        </div>

        {/* LED indicator */}
        <motion.div
          className="absolute bottom-2 left-2 w-2 h-2 rounded-full"
          animate={{
            backgroundColor: isLedOn ? "rgb(255, 0, 0)" : "rgba(255, 0, 0, 0.2)",
            boxShadow: isLedOn ? "0 0 10px rgb(255, 0, 0)" : "none"
          }}
          transition={{ duration: 0.3 }}
        />
      </motion.div>
    </TooltipProvider>
  );
}

