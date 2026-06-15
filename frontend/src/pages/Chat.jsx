import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import GlassCard from '../components/GlassCard';
import { 
  Send, 
  Trash2, 
  Sparkles, 
  User, 
  AlertCircle,
  HelpCircle,
  Clock,
  MapPin,
  FileText,
  Stethoscope
} from 'lucide-react';

export default function Chat() {
  const { user } = useAuth();
  
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(true);
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState(null);

  const messagesEndRef = useRef(null);

  // Suggested Prompts
  const suggestions = [
    { text: '⏰ What are the visiting hours?', icon: Clock },
    { text: '📍 Where is cardiology located?', icon: MapPin },
    { text: '💳 Do you accept Blue Cross insurance?', icon: FileText },
    { text: '📅 How do I schedule an appointment?', icon: HelpCircle }
  ];

  // Auto Scroll to Bottom on message updates
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, typing]);

  // Load chat session on mount
  useEffect(() => {
    const fetchChatSession = async () => {
      try {
        const res = await api.get('/chat/history');
        if (res.data.success) {
          setMessages(res.data.data.messages || []);
        }
      } catch (err) {
        console.error('Error fetching chat history:', err.message);
        setError('Failed to fetch chat logs. Refresh or retry.');
      } finally {
        setLoading(false);
      }
    };

    fetchChatSession();
  }, []);

  const handleSend = async (textToSend) => {
    const query = textToSend || inputValue;
    if (!query || query.trim() === '') return;

    if (!textToSend) {
      setInputValue('');
    }

    // 1. Temporarily append user's message locally for instantaneous feedback
    const tempUserMsg = { sender: 'user', text: query, timestamp: new Date() };
    setMessages(prev => [...prev, tempUserMsg]);
    setTyping(true);
    setError(null);

    try {
      // 2. Transmit to AI backend routes
      const res = await api.post('/chat', { text: query });
      if (res.data.success) {
        // Update history with full db data (to synchronize exact timestamps)
        setMessages(res.data.data.messages);
      }
    } catch (err) {
      console.error('Chat error:', err.message);
      setError('Connection interrupted. Please resubmit query.');
    } finally {
      setTyping(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Are you sure you want to clear your current AI chat session?')) return;
    
    setLoading(true);
    try {
      const res = await api.delete('/chat/clear');
      if (res.data.success) {
        setMessages([]);
      }
    } catch (err) {
      console.error('Clear chat error:', err.message);
      setError('Clear operation failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassCard hoverEffect={false} className="h-[calc(100vh-10rem)] md:h-[calc(100vh-6.5rem)] flex flex-col p-4 border border-white/40 dark:border-slate-800">
      
      {/* 1. Chat Header */}
      <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800 pb-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-blue to-brand-purple text-white flex items-center justify-center font-bold text-sm shadow-md shadow-brand-blue/20">
            A
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-white font-sans flex items-center gap-1.5">
              <span>Consult Aura AI</span>
              <Sparkles className="w-3.5 h-3.5 text-brand-purple dark:text-brand-accent" />
            </h2>
            <span className="text-[10px] text-emerald-500 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Aura Medical Support Active
            </span>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            onClick={handleClear}
            className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-500/10 dark:text-slate-500 dark:hover:text-red-400 transition-all active:scale-95 border border-transparent hover:border-red-500/20"
            title="Clear Chat Logs"
          >
            <Trash2 className="w-4.5 h-4.5" />
          </button>
        )}
      </div>

      {/* 2. Messages Stream */}
      <div className="flex-1 overflow-y-auto pr-2 space-y-4 min-h-0">
        {loading ? (
          <div className="flex flex-col gap-4 py-8">
            {[1, 2].map(i => (
              <div key={i} className="flex gap-3 max-w-[70%] odd:self-end even:self-start">
                <div className="w-full h-12 rounded-2xl animate-shimmer"></div>
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-4 text-center max-w-sm mx-auto select-none">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-blue/15 to-brand-purple/15 border border-brand-indigo/10 flex items-center justify-center text-brand-purple dark:text-brand-accent">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white font-sans">Aura Health Support</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-sans font-light leading-relaxed">
                I can assist you with directions, clinic operations, billing estimates, and schedules. Ask away or tap a suggestion chip below!
              </p>
            </div>

            {/* Suggestions layout */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full mt-4 font-sans text-xs">
              {suggestions.map((sug, idx) => {
                const SvgIcon = sug.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSend(sug.text.substring(2))} // slice off the emoji
                    className="p-3 rounded-xl border border-slate-200/50 dark:border-slate-800 bg-white/40 dark:bg-slate-900/10 hover:bg-slate-100/50 dark:hover:bg-slate-800/40 text-left text-slate-600 dark:text-slate-300 transition-all font-light hover:scale-[1.01] active:scale-95"
                  >
                    {sug.text}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4 font-sans text-xs sm:text-sm">
            {messages.map((msg, idx) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={idx}
                  className={`flex gap-3 max-w-[85%] sm:max-w-[75%] ${isUser ? 'self-end flex-row-reverse' : 'self-start'}`}
                >
                  {/* Avatar bubble */}
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                    isUser 
                      ? 'bg-brand-indigo/10 border border-brand-indigo/20 text-brand-indigo dark:text-brand-accent'
                      : 'bg-brand-blue/10 border border-brand-blue/20 text-brand-blue'
                  }`}>
                    {isUser ? <User className="w-3.5 h-3.5" /> : 'A'}
                  </div>

                  {/* Text bubble */}
                  <div className="flex flex-col">
                    <div className={`p-3.5 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? 'bg-gradient-to-r from-brand-blue to-brand-indigo text-white rounded-tr-none shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 rounded-tl-none border border-slate-200/20 dark:border-slate-800/30'
                    }`}>
                      {msg.text}
                    </div>
                    {/* Timestamp */}
                    <span className={`text-[9px] text-slate-400 mt-1 ${isUser ? 'text-right' : 'text-left'}`}>
                      {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Pulsating dots typing indicator */}
            {typing && (
              <div className="flex gap-3 self-start max-w-[75%]">
                <div className="w-8 h-8 rounded-xl bg-brand-blue/10 border border-brand-blue/20 text-brand-blue flex items-center justify-center text-xs font-bold">
                  A
                </div>
                <div className="p-4 rounded-2xl rounded-tl-none bg-slate-100 dark:bg-slate-800/80 text-slate-400 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            )}

            {/* Error notifications */}
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 text-xs self-center">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
                <button onClick={() => handleSend()} className="underline font-bold ml-2">Retry</button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* 3. Safety Warning Banner */}
      <div className="mt-4 px-3 py-2 rounded-xl bg-slate-100/60 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400 font-sans font-light leading-relaxed flex items-start gap-2">
        <AlertCircle className="w-3.5 h-3.5 text-brand-indigo mt-0.5 flex-shrink-0" />
        <p>
          <strong>Safety Advisory</strong>: Aura provides administrative directions and general scheduling metrics. Aura is not a medical professional. For diagnosis, consultations, or severe pain emergencies, please book an appointment or visit emergency care immediately.
        </p>
      </div>

      {/* 4. Chat Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="mt-3 flex gap-2 font-sans text-xs sm:text-sm"
      >
        <input
          type="text"
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          placeholder="Message Aura AI support (e.g. appointment timings)..."
          className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md text-slate-800 dark:text-white placeholder:text-slate-400 outline-none focus:border-brand-indigo transition-colors"
          disabled={typing || loading}
        />
        <button
          type="submit"
          disabled={!inputValue.trim() || typing || loading}
          className="p-3.5 rounded-xl text-white bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-95 disabled:opacity-40 transition-all flex items-center justify-center active:scale-95 shadow-md shadow-brand-blue/10"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

    </GlassCard>
  );
}
