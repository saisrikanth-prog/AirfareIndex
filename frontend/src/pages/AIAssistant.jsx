import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, Send, Sparkles, User, RefreshCw, HelpCircle, 
  Layers, ArrowRight, ShieldCheck, CheckCircle2, Terminal 
} from 'lucide-react';

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'assistant',
      text: "Hello! I am **AirfareIndex AI Assistant**, an aviation intelligence chatbot grounded in our empirical 350,153 flight dataset and dual TreeSHAP regression pipelines.\n\nAsk me anything about dynamic airline pricing curves, lead time booking rules, cabin multipliers, or machine learning explainability!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const quickPrompts = [
    "When is the optimal booking lead time for lowest airfare?",
    "Why do ticket prices surge exponentially inside 7 days?",
    "How does TreeSHAP explain my flight price estimate?",
    "What is the average price multiplier for Business class?",
    "How do Domestic India and Global regression models differ?",
    "Does choosing non-stop vs 1-stop always save money?"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (textToSend) => {
    const query = textToSend || inputText;
    if (!query || query.trim() === '' || isLoading) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: query.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query.trim() })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to get answer from AI Assistant');
      }

      const assistantMsg = {
        id: Date.now() + 1,
        sender: 'assistant',
        text: data.reply || data.answer || "I've analyzed your question against our aviation dataset.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error('Assistant error:', err);
      const errorMsg = {
        id: Date.now() + 1,
        sender: 'assistant',
        text: "I encountered an error querying the aviation knowledge base. Please ensure the Flask backend is active.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Basic formatting helper for bold and bullets
  const formatMessageText = (content) => {
    const lines = content.split('\n');
    return lines.map((line, idx) => {
      // Bold text replacement
      const parts = line.split(/(\*\*.*?\*\*)/g);
      const renderedParts = parts.map((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={pIdx} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
        }
        return part;
      });

      if (line.startsWith('• ') || line.startsWith('- ')) {
        return (
          <li key={idx} className="ml-4 list-disc text-slate-300 my-1">
            {renderedParts}
          </li>
        );
      }
      if (line.trim() === '') {
        return <div key={idx} className="h-2" />;
      }
      return <p key={idx} className="my-1 text-slate-300 leading-relaxed">{renderedParts}</p>;
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-aviation-800">
        <div>
          <div className="flex items-center space-x-2 text-electric-400 text-xs font-mono uppercase tracking-wider font-semibold mb-1">
            <Bot className="w-4 h-4" />
            <span>Grounded Aviation Conversational Intelligence</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            AirfareIndex AI Assistant
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Trained and grounded in real aviation pricing data, dynamic yield management algorithms, and machine learning models.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono text-tealAccent-400 bg-aviation-900 px-3.5 py-1.5 rounded-full border border-aviation-800 self-start sm:self-auto">
          <ShieldCheck className="w-4 h-4 text-tealAccent-400" />
          <span>Grounded in 350K+ Flight Records</span>
        </div>
      </div>

      {/* Suggested Quick Prompts */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-400 flex items-center space-x-1.5">
          <Sparkles className="w-3.5 h-3.5 text-electric-400" />
          <span>Ask one of our frequently analyzed aviation topics:</span>
        </span>
        <div className="flex flex-wrap gap-2">
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(prompt)}
              className="px-3 py-1.5 text-xs text-slate-300 bg-aviation-900/90 hover:bg-aviation-800 hover:text-white rounded-xl border border-aviation-800 hover:border-electric-500/40 transition-all text-left"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Window */}
      <div className="h-[460px] rounded-2xl bg-aviation-950/90 border border-aviation-800 shadow-card flex flex-col overflow-hidden">
        
        {/* Messages Scroll Area */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  isUser 
                    ? 'bg-electric-600 text-white' 
                    : 'bg-aviation-850 text-electric-400 border border-electric-500/30'
                }`}>
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Message Bubble */}
                <div className={`max-w-xl rounded-2xl p-4 text-xs sm:text-sm shadow-md ${
                  isUser
                    ? 'bg-gradient-to-r from-electric-600 to-electric-500 text-white rounded-tr-none'
                    : 'bg-aviation-900 border border-aviation-800 text-slate-200 rounded-tl-none'
                }`}>
                  <div className="font-sans leading-normal">
                    {formatMessageText(msg.text)}
                  </div>
                  <span className={`text-[10px] font-mono block mt-2 text-right ${
                    isUser ? 'text-electric-200' : 'text-slate-500'
                  }`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-xl bg-aviation-850 text-electric-400 border border-electric-500/30 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-aviation-900 border border-aviation-800 rounded-2xl rounded-tl-none p-4 text-xs text-slate-400 flex items-center space-x-2">
                <RefreshCw className="w-3.5 h-3.5 text-electric-400 animate-spin" />
                <span>Consulting dataset patterns and model weights...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-3 bg-aviation-900/90 border-t border-aviation-800 flex items-center space-x-2"
        >
          <input
            type="text"
            placeholder="Ask about booking lead time, airline spreads, TreeSHAP, class multipliers..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 rounded-xl bg-aviation-950 border border-aviation-750 text-white text-xs sm:text-sm placeholder-slate-500 focus:outline-none focus:border-electric-400"
          />
          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className="px-4 py-2.5 rounded-xl bg-electric-600 hover:bg-electric-500 text-white font-medium text-xs sm:text-sm flex items-center space-x-1.5 transition-colors disabled:opacity-40"
          >
            <span>Send</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>

      </div>
    </div>
  );
}
