import React, { useState, useEffect } from 'react';
import { TypeAnimation } from 'react-type-animation';
import { Lock } from 'lucide-react';

interface WelcomeModalProps {
  onSubmit: (name: string) => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ onSubmit }) => {
  const [name, setName] = useState('');
  const [isTypingFinished, setIsTypingFinished] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSubmit(name.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-brand-dark/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 font-mono">
      <div className="bg-brand-dark border border-brand-accent/50 rounded-lg max-w-md w-full p-8 shadow-2xl shadow-brand-accent/10">
        <h2 className="text-2xl font-bold text-brand-accent mb-4 text-left text-glow">
          <TypeAnimation
            sequence={[
              '> Welcome to Dreams AI',
              1500,
              () => setIsTypingFinished(true),
            ]}
            wrapper="span"
            speed={40}
            repeat={0}
            cursor={true}
          />
        </h2>
        
        {isTypingFinished && (
          <div className="animate-fade-in">
            <p className="text-brand-light/80 mb-6 text-left">
              I am Dreams AI, your quantum-enhanced AI assistant. Before we begin our interaction, please tell me your name.
            </p>

            <div className="flex items-start gap-4 p-4 bg-black/30 rounded-lg border border-brand-accent/20 mb-6 text-left">
              <Lock className="w-5 h-5 text-brand-accent/70 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-brand-light">Your session is private and secure.</h3>
                <p className="text-brand-light/70 text-sm">
                  Everything shared here stays between us, creating your own personal AI workspace that others cannot access.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name..."
                className="w-full bg-black/50 border border-brand-accent/50 rounded-md px-4 py-3 text-brand-accent placeholder-brand-accent/70 focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/50 transition-all shadow-lg"
                autoFocus
              />
              <button
                type="submit"
                disabled={!name.trim()}
                className="w-full bg-brand-accent/90 hover:bg-brand-accent text-brand-dark font-bold px-6 py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Enter Your Private Terminal
              </button>
            </form>

            <p className="mt-6 text-sm text-brand-light/50">
              Your personal AI assistant awaits. All interactions are private and session-specific.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};