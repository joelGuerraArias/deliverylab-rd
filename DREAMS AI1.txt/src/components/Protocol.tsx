import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { ChatMessage } from './ChatMessage';
import { useUserStore } from '../services/userContext';
import { searchWeb } from '../services/searchService';

export const Protocol: React.FC = () => {
  const [messages, setMessages] = useState<Array<{type: 'user' | 'ai', content: string}>>([]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<null | HTMLDivElement>(null);
  const { name, addToHistory } = useUserStore();

  useEffect(() => {
    const initialGreeting = `Hello, ${name}. Welcome to the Dreams AI Search Terminal. Please enter your query below.`;
    if (messages.length === 0) {
      setMessages([{ type: 'ai', content: initialGreeting }]);
      addToHistory('ai', initialGreeting);
    }
  }, [addToHistory, name, messages.length]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;

    const userMessageContent = input;
    setInput('');
    const userMessage: { type: 'user'; content: string } = { type: 'user', content: userMessageContent };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    addToHistory('user', userMessageContent);
    
    setIsProcessing(true);
    
    try {
      const searchResult = await searchWeb(userMessageContent);
      const aiResponse: { type: 'ai'; content: string } = { type: 'ai', content: searchResult };
      
      setMessages([...newMessages, aiResponse]);
      addToHistory('ai', searchResult);
    } catch (error) {
      console.error('Error getting search response:', error);
      setMessages(prev => [
        ...prev, 
        { 
          type: 'ai', 
          content: "I apologize, but there's a distortion in the signal. Please try again."
        }
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  return (
    <div className="w-full h-full flex flex-col font-mono bg-brand-dark text-brand-accent">
      <div className="flex-grow flex flex-col p-4 max-w-4xl mx-auto w-full">
        <div className="flex-grow overflow-y-auto space-y-6 pr-4">
          {messages.map((message, index) => (
            <ChatMessage key={index} type={message.type} content={message.content} />
          ))}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSubmit} className="mt-6 shrink-0">
          <div className="relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Search the web..."
              disabled={isProcessing}
              className="w-full bg-black/50 border border-brand-accent/50 rounded-md px-4 py-3 text-brand-accent placeholder-brand-accent/70 focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/50 transition-all shadow-lg font-mono"
              autoFocus
            />
            <button
              type="submit"
              disabled={isProcessing || !input.trim()}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-accent/80 hover:text-brand-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </button>
          </div>
          <p className="text-xs text-brand-accent/60 text-center mt-2 font-mono">
            Suggestions: "Latest AI research", "Web3 market analysis", "Quantum computing breakthroughs"
          </p>
        </form>
      </div>
    </div>
  );
};