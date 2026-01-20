import React, { useState, useRef, useEffect } from 'react';
import { Send, Flag } from 'lucide-react';
import { searchWeb } from '../services/searchService';
import { ChatMessage } from './ChatMessage';
import { useUserStore } from '../services/userContext';

interface TerminalProps {
  userName?: string | null;
}

export const Terminal: React.FC<TerminalProps> = ({ userName }) => {
  const [messages, setMessages] = useState<Array<{type: 'user' | 'ai', content: string}>>([]);
  const [input, setInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const messagesEndRef = useRef<null | HTMLDivElement>(null);
  const chatContainerRef = useRef<null | HTMLDivElement>(null);
  const { addToHistory } = useUserStore();

  useEffect(() => {
    if (userName) {
      const initialGreeting = `Welcome, ${userName}. This is Donald Trump, 45th President of the United States. I'm tremendous at answering questions. Nobody answers questions better than me, believe me. What would you like to know?`;
      setMessages([{ type: 'ai', content: initialGreeting }]);
      addToHistory('ai', initialGreeting);
    }
  }, [userName]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSearching) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { type: 'user', content: userMessage }]);
    addToHistory('user', userMessage);
    
    setIsSearching(true);
    try {
      const searchResult = await searchWeb(userMessage);
      setMessages(prev => [...prev, { type: 'ai', content: searchResult }]);
      addToHistory('ai', searchResult);
    } catch (error) {
      console.error('Search error:', error);
      const errorMessage = "That's fake news. Let me tell you, nobody knows more about this than me. We're looking into it, and we'll have a tremendous response very soon.";
      setMessages(prev => [...prev, { type: 'ai', content: errorMessage }]);
      addToHistory('ai', errorMessage);
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <>
      <div 
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 relative z-10 max-h-[calc(100vh-8rem)]"
        style={{ scrollbarGutter: 'stable' }}
      >
        {messages.map((message, index) => (
          <ChatMessage key={index} type={message.type} content={message.content} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="border-t border-trump-gold/20 p-4 bg-trump-dark/95 relative z-10 shadow-inner">
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me a question. I have the best answers, believe me... (Press Enter to send)"
                disabled={isSearching}
                className="w-full bg-trump-dark/80 border border-trump-gold/30 rounded-lg px-4 py-3 text-trump-white placeholder-trump-silver/50 focus:outline-none focus:border-trump-gold transition-colors disabled:opacity-50 resize-none h-[52px] leading-6 shadow-inner font-trump"
                style={{ minHeight: '52px', maxHeight: '150px' }}
              />
              {isSearching && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <Flag className="w-5 h-5 text-trump-red animate-pulse-trump" />
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={isSearching || !input.trim()}
              className="bg-trump-red hover:bg-trump-red/90 text-trump-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed h-[52px] border border-trump-gold/30 shadow-sm"
            >
              <Send className="w-5 h-5" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
          <div className="mt-2 text-center">
            <p className="text-xs text-trump-silver/70 font-trump">
              Ask me: "What is your plan for America?" or "Tell me about the economy"
            </p>
          </div>
        </div>
      </form>
    </>
  );
};