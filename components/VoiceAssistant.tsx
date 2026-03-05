import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, MessageSquare, Send, User, Loader2, AlertCircle } from 'lucide-react';
import { Language, translations } from '../translations';
import { CropAnalysisResult } from '../types';
import { queryGroq, GroqMessage } from '../services/groqService';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
}

interface VoiceAssistantProps {
  lang: Language;
  lastResult: CropAnalysisResult | null;
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ lang, lastResult }) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const t = translations[lang];

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initial greeting
  useEffect(() => {
    if (messages.length === 0) {
      const greeting = lang === 'ta' 
        ? "வணக்கம் விவசாயி! நான் உங்கள் உதவியாளர். இன்று உங்கள் பயிர்களைப் பற்றி என்ன தெரிந்து கொள்ள விரும்புகிறீர்கள்?"
        : "Hello Farmer! I am your assistant. What would you like to know about your crops today?";
      
      const initialMsg: Message = {
        id: 'initial-greeting',
        text: greeting,
        sender: 'assistant',
        timestamp: new Date()
      };
      setMessages([initialMsg]);
    }
  }, [lang]);

  const speak = useCallback((text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'ta' ? 'ta-IN' : 'en-US';
    
    const voices = window.speechSynthesis.getVoices();
    if (lang === 'ta') {
      const tamilVoice = voices.find(v => v.lang.includes('ta-IN')) || voices.find(v => v.lang.includes('ta'));
      if (tamilVoice) utterance.voice = tamilVoice;
    } else {
      const englishVoice = voices.find(v => v.lang.includes('en-US')) || voices.find(v => v.lang.includes('en'));
      if (englishVoice) utterance.voice = englishVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, [lang]);

  const handleResponse = useCallback(async (text: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const systemPrompt = `You are a proactive, supportive Agricultural Assistant for farmers. 
      You speak ${lang === 'ta' ? 'Tamil' : 'English'}.
      Current Crop Context: ${lastResult ? JSON.stringify(lastResult) : 'No scan data available yet'}.
      Current Weather: Sunny, 28°C, Humidity 65%, 10% chance of rain.
      Provide concise, practical advice for the farmer. 
      If scan data is available, refer to it. 
      If the user asks about weather, provide a helpful forecast for farming based on the current weather.
      Be encouraging and use a supportive tone.
      Always respond in ${lang === 'ta' ? 'Tamil' : 'English'}.`;

      const groqMessages: GroqMessage[] = [
        { role: 'system', content: systemPrompt },
        ...messages.slice(-5).map(m => ({ 
          role: m.sender === 'user' ? 'user' : 'assistant' as const, 
          content: m.text 
        })),
        { role: 'user', content: text }
      ];

      const responseText = await queryGroq(groqMessages);

      const assistantMsg: Message = {
        id: Math.random().toString(36).substr(2, 9),
        text: responseText,
        sender: 'assistant',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMsg]);
      speak(responseText);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
      
      // Fallback response
      const fallbackText = lang === 'ta' 
        ? "மன்னிக்கவும், என்னால் இப்போது பதிலளிக்க முடியவில்லை. தயவுசெய்து பிறகு முயற்சிக்கவும்."
        : "Sorry, I am unable to respond right now. Please try again later.";
      
      const assistantMsg: Message = {
        id: Math.random().toString(36).substr(2, 9),
        text: fallbackText,
        sender: 'assistant',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMsg]);
      speak(fallbackText);
    } finally {
      setIsLoading(false);
    }
  }, [lang, lastResult, speak, messages]);

  const sendMessage = (text: string) => {
    if (!text.trim() || isLoading) return;
    const userMsg: Message = {
      id: Math.random().toString(36).substr(2, 9),
      text: text,
      sender: 'user',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setInputText("");
    handleResponse(text);
  };

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech Recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'ta' ? 'ta-IN' : 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      sendMessage(text);
    };

    recognition.start();
  };

  return (
    <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 flex flex-col h-[600px] overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-2xl ${isListening ? 'bg-red-50 text-red-600 animate-pulse' : 'bg-emerald-50 text-emerald-600'}`}>
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">{lang === 'ta' ? 'விவசாய உதவியாளர்' : 'Agri Assistant'}</h3>
            <div className="flex items-center gap-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">GroqCloud Intelligence</p>
              <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
              <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">{lang === 'ta' ? 'தமிழ்' : 'English'}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isSpeaking && <Volume2 className="w-4 h-4 text-emerald-600 animate-bounce" />}
          <div className={`w-2 h-2 rounded-full ${isListening ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`}></div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-3 max-w-[85%] ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${msg.sender === 'user' ? 'bg-slate-900 text-white' : 'bg-emerald-600 text-white'}`}>
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </div>
              <div className={`p-4 rounded-2xl shadow-sm border ${
                msg.sender === 'user' 
                  ? 'bg-white border-slate-100 rounded-tr-none' 
                  : 'bg-emerald-50 border-emerald-100 rounded-tl-none'
              }`}>
                <p className={`text-sm leading-relaxed ${msg.sender === 'user' ? 'text-slate-600' : 'text-slate-800 font-medium'}`}>
                  {msg.text}
                </p>
                <span className="text-[8px] font-bold text-slate-400 uppercase mt-2 block">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex gap-3 items-center bg-emerald-50 border border-emerald-100 p-4 rounded-2xl rounded-tl-none">
              <Loader2 className="w-4 h-4 text-emerald-600 animate-spin" />
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Thinking...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="flex justify-center">
            <div className="flex gap-2 items-center bg-red-50 border border-red-100 p-3 rounded-xl text-red-600">
              <AlertCircle className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-wider">{error}</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Quick Suggestions */}
      <div className="px-6 py-2 bg-slate-50/50 flex gap-2 overflow-x-auto no-scrollbar border-t border-slate-100">
        {[
          { ta: "பயிர் நிலை", en: "Crop Status" },
          { ta: "ஆரோக்கியம்", en: "Health Check" },
          { ta: "வானிலை", en: "Weather" },
          { ta: "உதவி", en: "Help" }
        ].map((btn, idx) => (
          <button
            key={idx}
            onClick={() => sendMessage(lang === 'ta' ? btn.ta : btn.en)}
            className="whitespace-nowrap px-4 py-2 bg-white border border-slate-200 rounded-full text-[10px] font-bold text-slate-600 hover:border-emerald-500 hover:text-emerald-600 transition-all shadow-sm"
          >
            {lang === 'ta' ? btn.ta : btn.en}
          </button>
        ))}
      </div>

      {/* Input Area */}
      <div className="p-6 bg-white border-t border-slate-100">
        <div className="flex items-center gap-3">
          <button 
            onClick={startListening}
            disabled={isListening || isSpeaking}
            className={`p-4 rounded-2xl transition-all ${
              isListening 
                ? 'bg-red-100 text-red-600' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          
          <div className="flex-1 relative">
            <input 
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage(inputText)}
              placeholder={lang === 'ta' ? "இங்கே தட்டச்சு செய்க..." : "Type your message..."}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            />
            <button 
              onClick={() => sendMessage(inputText)}
              disabled={!inputText.trim()}
              className="absolute right-2 top-2 p-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:opacity-50 disabled:hover:bg-emerald-600 transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceAssistant;
