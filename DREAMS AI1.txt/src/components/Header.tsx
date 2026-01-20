import React from 'react';
import { Info, Share2, Terminal, Command } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';

interface HeaderProps {
  onInfoClick: () => void;
  userName?: string | null;
}

export const Header: React.FC<HeaderProps> = ({ onInfoClick }) => {
  return (
    <header className="fixed top-6 left-0 right-0 z-50 mx-auto w-[90%] max-w-6xl">
      <div className="bg-brand-dark/80 backdrop-blur-md rounded-full shadow-lg px-6 py-3 flex justify-between items-center border border-brand-light/20">
        <div className="flex items-center gap-3">
          <RouterLink to="/" className="flex items-center gap-3 cursor-pointer">
            <img 
              src="https://pbs.twimg.com/profile_images/1921292119206920193/UeiOjx-k_400x400.jpg"
              alt="Dreams AI Logo" 
              className="w-6 h-6 rounded-full"
            />
            <h1 className="text-xl font-bold tracking-wider text-brand-light/90">Dreams AI</h1>
          </RouterLink>
        </div>
        <nav className="flex items-center space-x-6 text-sm font-medium">
          <RouterLink
            to="/protocol"
            className="hover:text-brand-light transition-colors text-brand-light/90 cursor-pointer"
          >
            <span>Terminal</span>
          </RouterLink>
          <RouterLink
            to="/laboratory"
            className="hover:text-brand-light transition-colors text-brand-light/90 cursor-pointer"
          >
            <span>Creation</span>
          </RouterLink>
          <a
            href="https://dexscreener.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-brand-accent transition-colors text-brand-light/90 cursor-pointer"
          >
            <span className="text-brand-accent">$DREAMS</span>
          </a>
          <button 
            onClick={onInfoClick}
            className="hover:text-brand-light transition-colors text-brand-light/90"
          >
            <span>Info</span>
          </button>
          <a
            href="https://x.com/DreamsAI"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-brand-light transition-colors text-brand-light/90"
          >
            <span>Connect</span>
          </a>
        </nav>
      </div>
    </header>
  );
}