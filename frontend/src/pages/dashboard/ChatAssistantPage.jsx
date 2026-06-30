import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Send, Plus, Mic, Paperclip, Globe, MessageSquare,
  Bot, User, Loader2, Trash2, Clock, ChevronRight
} from 'lucide-react';
import { streamChat, aiAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import toast from 'react-hot-toast';

const SUGGESTED_PROMPTS = [
  "Plan a 5-day Goa trip under ₹20,000",
  "What are the best hidden cafes in Manali?",
  "Create a Tokyo itinerary for foodies",
  "What should I pack for a Himalayan trek?",
  "Is Varanasi safe for solo female travelers?",
  "Suggest budget accommodation in Jaisalmer",
];

function ChatMessage({ message, isStreaming }) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} group`}
    >
      <div className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
        isUser
          ? 'bg-gradient-to-br from-indigo-400 to-purple-500'
          : 'bg-gradient-to-br from-indigo-600 to-violet-600 shadow-glow-sm'
      }`}>
        {isUser ? <User className="w-3.5 h-3.5 text-white" /> : <Bot className="w-3.5 h-3.5 text-white" />}
      </div>

      <div className={`max-w-[78%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div className={`rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-gradient-to-br from-indigo-500/20 to-purple-500/15 border border-indigo-500/20 text-white/90'
            : 'glass-card border border-white/08 text-white/85'
        }`}>
          {isUser ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div className="prose-dark text-sm">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
              {isStreaming && (
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="inline-block w-0.5 h-4 bg-indigo-400 ml-0.5 align-middle"
                />
              )}
            </div>
          )}
        </div>
        <span className="text-[10px] text-white/20 px-1">
          {new Date(message.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </motion.div>
  );
}

export default function ChatAssistantPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hey ${user?.name?.split(' ')[0] || 'there'}! ✈️ I'm your AI travel companion. I can help you plan trips, discover hidden gems, optimize budgets, and answer any travel question.\n\nWhat's your next adventure?`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    aiAPI.getChatHistory().then(data => setChatHistory(data.chats || [])).catch(() => {});
  }, []);

  // Voice input
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SR();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-IN';
      recognitionRef.current.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        setInput(prev => prev + transcript);
        setIsListening(false);
      };
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  const toggleVoice = () => {
    if (!recognitionRef.current) return toast.error('Voice input not supported in this browser.');
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const sendMessage = useCallback(async (text) => {
    const msgText = text || input.trim();
    if (!msgText || isLoading) return;

    setInput('');
    setIsLoading(true);

    const userMessage = { role: 'user', content: msgText, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);

    const assistantPlaceholder = { role: 'assistant', content: '', timestamp: new Date() };
    setMessages(prev => [...prev, assistantPlaceholder]);

    try {
      const apiMessages = [...messages, userMessage].map(m => ({ role: m.role, content: m.content }));

      await streamChat(
        apiMessages,
        null,
        currentChatId,
        (chunk) => {
          setMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              ...updated[updated.length - 1],
              content: updated[updated.length - 1].content + chunk,
            };
            return updated;
          });
        },
        async (fullContent) => {
          const saved = await aiAPI.saveChatMessage({
            chatId: currentChatId,
            messages: [userMessage, { role: 'assistant', content: fullContent, timestamp: new Date() }],
          });
          if (!currentChatId && saved.chat?._id) {
            setCurrentChatId(saved.chat._id);
          }
        }
      );
    } catch (err) {
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1].content = 'Sorry, I encountered an error. Please try again.';
        return updated;
      });
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [input, messages, isLoading, currentChatId]);

  const startNewChat = () => {
    setCurrentChatId(null);
    setMessages([{
      role: 'assistant',
      content: `Starting a fresh conversation! What would you like to plan? ✈️`,
      timestamp: new Date(),
    }]);
  };

  return (
    <div className="flex h-full">
      {/* Chat History Sidebar */}
      <div className="hidden lg:flex w-64 flex-col glass-dark border-r border-white/[0.05] p-4 gap-3">
        <button
          onClick={startNewChat}
          className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-indigo-500/15 border border-indigo-500/25 text-indigo-300 hover:bg-indigo-500/20 transition-all text-sm font-medium w-full"
        >
          <Plus className="w-4 h-4" /> New Chat
        </button>

        <div className="flex-1 overflow-y-auto space-y-1">
          {chatHistory.map(chat => (
            <button
              key={chat._id}
              onClick={() => aiAPI.getChatById(chat._id).then(d => {
                setCurrentChatId(chat._id);
                setMessages(d.chat.messages);
              })}
              className={`w-full flex items-start gap-2 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-all text-left group ${currentChatId === chat._id ? 'bg-white/5' : ''}`}
            >
              <MessageSquare className="w-3.5 h-3.5 text-white/30 flex-shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-white/70 group-hover:text-white truncate">{chat.title}</p>
                <p className="text-[10px] text-white/30 flex items-center gap-1 mt-0.5">
                  <Clock className="w-2.5 h-2.5" />
                  {new Date(chat.updatedAt).toLocaleDateString()}
                </p>
              </div>
            </button>
          ))}
          {chatHistory.length === 0 && (
            <p className="text-xs text-white/20 text-center py-4 px-2">Your chat history will appear here</p>
          )}
        </div>
      </div>

      {/* Main Chat */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-glow-sm">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">TravelMind Assistant</p>
              <p className="text-xs text-white/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Online · Groq LLaMA 3.3 powered
              </p>
            </div>
          </div>
          <button onClick={startNewChat} className="flex items-center gap-1.5 text-xs text-white/40 hover:text-white/70 transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5">
            <Plus className="w-3.5 h-3.5" /> New chat
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto chat-scroll px-6 py-6 space-y-5">
          <AnimatePresence>
            {messages.map((msg, i) => (
              <ChatMessage
                key={i}
                message={msg}
                isStreaming={isLoading && i === messages.length - 1 && msg.role === 'assistant'}
              />
            ))}
          </AnimatePresence>

          {/* Suggested prompts when only 1 message */}
          {messages.length === 1 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4"
            >
              {SUGGESTED_PROMPTS.map((prompt, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  onClick={() => sendMessage(prompt)}
                  className="text-left px-4 py-3 rounded-xl glass-card border border-white/08 hover:border-white/15 transition-all text-sm text-white/60 hover:text-white/80 group"
                >
                  <Globe className="w-3.5 h-3.5 text-indigo-400 mb-1.5" />
                  {prompt}
                </motion.button>
              ))}
            </motion.div>
          )}

          {isLoading && messages[messages.length - 1]?.content === '' && (
            <div className="flex items-center gap-2 text-white/30 text-sm">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
              AI is thinking...
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="px-6 pb-6 pt-3 border-t border-white/[0.05]">
          <div className="glass-card rounded-2xl border border-white/10 overflow-hidden focus-within:border-indigo-500/30 transition-all">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Ask me anything about travel... (Enter to send)"
              rows={1}
              className="w-full bg-transparent px-4 pt-3.5 pb-2 text-sm text-white/80 placeholder-white/25 focus:outline-none resize-none"
              style={{ minHeight: '48px', maxHeight: '140px' }}
              onInput={e => {
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 140) + 'px';
              }}
            />
            <div className="flex items-center justify-between px-3 pb-2.5">
              <div className="flex items-center gap-1">
                <button
                  onClick={toggleVoice}
                  className={`p-1.5 rounded-lg transition-all ${isListening ? 'text-red-400 bg-red-500/15 animate-pulse' : 'text-white/30 hover:text-white/60 hover:bg-white/5'}`}
                  title="Voice input"
                >
                  <Mic className="w-4 h-4" />
                </button>
              </div>
              <motion.button
                onClick={() => sendMessage()}
                disabled={!input.trim() || isLoading}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium px-4 py-1.5 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-glow-sm"
              >
                {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                {!isLoading && 'Send'}
              </motion.button>
            </div>
          </div>
          <p className="text-[10px] text-white/20 text-center mt-2">
            TravelMind AI can make mistakes. Verify important info. · Powered by Groq LLaMA 3.3
          </p>
        </div>
      </div>
    </div>
  );
}
