import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Sparkles, HelpCircle, ArrowRight, Gauge, Info } from 'lucide-react';
import { ChatMessage } from '../types';

export default function SentiBot() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init_1',
      sender: 'ai',
      text: `### Welcome to CryptoNex SentiBot AI
I am your **Gemini-powered Cryptofinance Intelligence Agent**. I monitor global spot indices, on-chain transactions, regulatory frameworks, and geopolitical sentiment indexes to deliver professional intelligence summaries.

How can I assist your market analysis today? You can write any custom prompt or use one of the quantitative presets below.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Preset prompts
  const presets = [
    { title: 'BTC Signals', query: 'What is the current technical signal and sentiment of Bitcoin (BTC) based on macro onchain flow?' },
    { title: 'Regulatory Impact', query: 'Summarize the recent regulatory standards shifts and general stablecoin settlements adoption.' },
    { title: 'Altcoin Outlook', query: 'What underlying triggers are shaping Ethereum (ETH) and Solana (SOL) active addresses?' }
  ];

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: 'user_' + Math.random().toString(36).substring(2, 9),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend })
      });

      const data = await response.json();
      
      const aiMsg: ChatMessage = {
        id: 'ai_' + Math.random().toString(36).substring(2, 9),
        sender: 'ai',
        text: data.reply || "I am currently unable to synchronize with the market databases. Try again in a brief moment.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (e: any) {
      const errorMsg: ChatMessage = {
        id: 'error_' + Math.random().toString(36).substring(2, 9),
        sender: 'ai',
        text: `⚠ **Connection Interrupt**: Could not connect to the back-end analytical core: ${e.message}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Top Banner introducing SentiBot */}
      <div className="bg-[#181a20] border border-[#2b2f36] rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-500">
            <Bot className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base text-[#eaecef] font-sans font-bold flex items-center gap-2">
              SentiBot AI Assistant
              <span className="text-[9px] bg-yellow-500/15 text-yellow-500 border border-yellow-500/25 px-1.5 py-0.5 rounded font-mono font-semibold">Gemini API Active</span>
            </h2>
            <p className="text-[11px] text-[#848e9c]">Real-time sentiment analyzer for tickers, fund accumulation, and geopolitical announcements.</p>
          </div>
        </div>

        {/* Sentiment brief index dial */}
        <div className="flex items-center gap-3 bg-[#0b0e11] px-4 py-2 border border-[#2b2f36] rounded-xl font-mono text-xs">
          <Gauge className="w-4 h-4 text-yellow-500 animate-pulse" />
          <div>
            <div className="flex items-center gap-1.5 justify-between">
              <span className="text-[#848e9c]">AGGREGATE INTENT:</span>
              <span className="text-green-500 font-bold uppercase ml-1">72% BULLISH</span>
            </div>
            <div className="w-32 bg-[#2b2f36] h-1 rounded-full mt-1.5 overflow-hidden">
              <div className="bg-green-500 h-full rounded-full" style={{ width: '72%' }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Main chat window split with stats sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Chat window panel - grid span-3 */}
        <div className="lg:col-span-3 bg-[#181a20] border border-[#2b2f36] rounded-3xl overflow-hidden shadow-2xl h-[580px] flex flex-col justify-between">
          
          {/* Messages feed area */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#0b0e11]/20">
            {messages.map((msg) => {
              const isAi = msg.sender === 'ai';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3.5 max-w-4/5 ${
                    isAi ? 'mr-auto' : 'ml-auto flex-row-reverse'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                    isAi 
                      ? 'bg-yellow-500/10 border-yellow-500/25 text-yellow-500' 
                      : 'bg-[#2b2f36] border-[#2b2f36] text-slate-350'
                  }`}>
                    {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  <div className={`p-4 rounded-2xl text-xs leading-relaxed space-y-2 border ${
                    isAi 
                      ? 'bg-[#181a20] border-[#2b2f36] text-[#eaecef]' 
                      : 'bg-yellow-500/10 border-yellow-500/25 text-[#eaecef] font-medium'
                  }`}>
                    {/* Render basic custom styled markdown summary results */}
                    <div className="prose prose-invert max-w-none text-xs leading-relaxed">
                      {msg.text.split('\n').map((line, lidx) => {
                        let styledLine = line;
                        // Bold parsing
                        if (styledLine.startsWith('### ')) {
                          return <h4 key={lidx} className="text-[#eaecef] font-bold text-sm mb-1.5 mt-2">{styledLine.replace('### ', '')}</h4>;
                        }
                        if (styledLine.startsWith('* ')) {
                          return <li key={lidx} className="ml-4 list-disc text-[#848e9c]">{styledLine.replace('* ', '')}</li>;
                        }
                        // Replace simple markdown bolding **text** with standard React node
                        if (styledLine.includes('**')) {
                          const parts = styledLine.split('**');
                          return (
                            <p key={lidx}>
                              {parts.map((part, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="text-yellow-500 font-bold">{part}</strong> : part)}
                            </p>
                          );
                        }
                        return <p key={lidx} className="mb-1">{styledLine}</p>;
                      })}
                    </div>
                    <span className="text-[9px] text-[#848e9c] font-mono block text-right mt-1.5">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Loading animator */}
            {loading && (
              <div className="flex gap-3 mr-auto items-center">
                <div className="w-8 h-8 rounded-lg bg-yellow-500/10 border border-yellow-500/25 text-yellow-500 flex items-center justify-center animate-spin">
                  ⏳
                </div>
                <div className="p-3.5 rounded-2xl bg-[#181a20] border border-[#2b2f36] text-xs text-[#848e9c] flex items-center gap-2">
                  <span className="animate-pulse">SentiBot analytics model is computing live ratios...</span>
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-ping"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-ping delay-150"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-ping delay-300"></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Form write input field */}
          <div className="p-4 border-t border-[#2b2f36] bg-[#181a20]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(input);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about sentiments (e.g. 'Is there high buy support for Bitcoin?')..."
                className="flex-1 bg-[#0b0e11] border border-[#2b2f36] rounded-xl px-4 py-3 text-xs text-[#eaecef] placeholder-slate-500 focus:outline-none focus:border-yellow-500 transition-colors"
                disabled={loading}
              />
              <button
                type="submit"
                className="p-3 bg-yellow-500 hover:bg-yellow-600 text-black rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-50"
                disabled={loading}
              >
                <Send className="w-4.5 h-4.5" />
              </button>
            </form>
          </div>

        </div>

        {/* Sidebar help, guidelines & presets column */}
        <div className="space-y-4">
          
          {/* Presets List */}
          <div className="bg-[#181a20] border border-[#2b2f36] rounded-2xl p-4.5 shadow-xl space-y-3">
            <h3 className="text-xs text-[#eaecef] font-sans font-bold flex items-center gap-1.5 border-b border-[#2b2f36] pb-2">
              <HelpCircle className="w-4 h-4 text-yellow-500 animate-pulse" />
              Intelligence Presets
            </h3>
            <p className="text-[11px] text-[#848e9c] leading-normal mb-1">
              Select any pre-structured market queries below to execute Instant SentiBot analysis checks:
            </p>

            <div className="space-y-2">
              {presets.map((p) => (
                <button
                  key={p.title}
                  onClick={() => handleSendMessage(p.query)}
                  className="w-full text-left p-2.5 rounded-xl bg-[#0b0e11] hover:bg-[#0b0e11] border border-[#2b2f36]/60 hover:border-yellow-500/25 transition-all text-[11px] text-[#848e9c] hover:text-yellow-500 flex items-center justify-between group cursor-pointer"
                >
                  <span className="font-mono font-semibold">{p.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-yellow-500 transition-colors" />
                </button>
              ))}
            </div>
          </div>

          {/* Prompt Guidelines briefing card */}
          <div className="bg-[#181a20] border border-[#2b2f36] rounded-2xl p-4.5 shadow-xl space-y-2.5 text-[11px] leading-relaxed">
            <h3 className="text-xs text-[#eaecef] font-sans font-bold flex items-center gap-1.5 border-b border-[#2b2f36] pb-1.5">
              <Info className="w-4 h-4 text-yellow-500" />
              System Capabilities
            </h3>
            
            <p className="text-[#848e9c] font-sans">
              SentiBot utilizes advanced generative text modeling parsed via the official Google GenAI schema, allowing deep correlation parsing.
            </p>

            <div className="flex items-center gap-1.5 text-[#848e9c] bg-[#0b0e11] p-2 rounded-lg border border-[#2b2f36]/60">
              <Sparkles className="w-4 h-4 text-yellow-500" />
              <span className="font-sans">Translates massive onchain records instantly.</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
