import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Mic, Send, Bot, User } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { motion, AnimatePresence } from 'motion/react';
import moment from 'moment-hijri';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
}

export default function SmartTab() {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'مرحباً بك في المساعد الذكي! اسألني عن أي تاريخ هجري أو مناسبة إسلامية.',
      sender: 'bot'
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('التعرف على الصوت غير مدعوم في متصفحك');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'ar-SA';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleAsk = async () => {
    if (!query.trim()) return;
    
    const userMsg: Message = { id: Date.now().toString(), text: query, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setQuery('');
    setLoading(true);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const arMoment = moment();
      arMoment.locale('ar-SA');
      const todayH = arMoment.format('iD iMMMM iYYYY');
      
      const enMoment = moment();
      enMoment.locale('en');
      const todayG = enMoment.format('D MMMM YYYY');
      
      const prompt = `
        أنت مساعد ذكي متخصص في التقويم الهجري والمناسبات الإسلامية واسمك "محول التاريخ الذكي".
        تاريخ اليوم الهجري هو ${todayH}. تاريخ اليوم الميلادي هو ${todayG}.
        أجب على سؤال المستخدم بدقة عالية وبشكل مختصر وودود باللغة العربية.
        إذا كان السؤال عن تحويل تاريخ، قم بالتحويل بدقة.
        
        سؤال المستخدم: ${userMsg.text}
      `;

      const res = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: res.text || 'عذراً، لم أتمكن من فهم السؤال.',
        sender: 'bot'
      };
      
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: 'حدث خطأ أثناء الاتصال بالمساعد الذكي. يرجى التحقق من اتصالك بالإنترنت والمحاولة مرة أخرى.',
        sender: 'bot'
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 max-w-md mx-auto h-[calc(100vh-5rem)] flex flex-col">
      <div className="mt-4 mb-6">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 flex items-center gap-3">
          <div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 rounded-xl">
            <Sparkles className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          المساعد الذكي
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 font-medium">اسألني أي سؤال عن التواريخ الهجرية والمناسبات الإسلامية</p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pb-4 px-1 scrollbar-hide">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div 
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`flex gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                msg.sender === 'user' 
                  ? 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300' 
                  : 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400'
              }`}>
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              
              <div className={`p-4 rounded-2xl max-w-[80%] ${
                msg.sender === 'user' 
                  ? 'bg-emerald-600 text-white rounded-tl-none shadow-md shadow-emerald-600/20' 
                  : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tr-none border border-slate-100 dark:border-slate-700 shadow-sm'
              }`}>
                <p className="leading-relaxed whitespace-pre-wrap text-sm font-medium">{msg.text}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {loading && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl rounded-tr-none w-2/3 border border-slate-100 dark:border-slate-700 shadow-sm">
              <div className="flex gap-1.5 items-center h-5">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="bg-white dark:bg-slate-800 p-2 rounded-3xl border border-slate-200 dark:border-slate-700 flex items-center gap-2 shadow-lg shadow-slate-200/50 dark:shadow-none mt-2">
        <button 
          onClick={startListening}
          className={`p-3 transition-colors rounded-full ${isListening ? 'bg-red-100 text-red-500 animate-pulse' : 'text-slate-400 hover:text-emerald-500 bg-slate-50 dark:bg-slate-900'}`}
        >
          <Mic className="w-5 h-5" />
        </button>
        <input 
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
          placeholder={isListening ? "جاري الاستماع..." : "متى يصادف 1 رمضان 1448؟"}
          className="flex-1 bg-transparent border-none outline-none text-slate-800 dark:text-slate-200 font-medium px-2"
        />
        <button 
          onClick={handleAsk}
          disabled={loading || !query.trim()}
          className="p-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-white rounded-full transition-colors shadow-md shadow-emerald-600/20"
        >
          <Send className="w-5 h-5 rtl:-scale-x-100" />
        </button>
      </div>
    </div>
  );
}
