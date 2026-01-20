import React from 'react';
import { X, Dice, Trophy, Diamond, MessageSquare } from 'lucide-react';

interface ArcadeInfoProps {
  onClose: () => void;
}

export const ArcadeInfo: React.FC<ArcadeInfoProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="bg-casino-black/95 border border-casino-gold/30 rounded-lg max-w-2xl w-full p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-casino-gold hover:text-casino-cream transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
        
        <h2 className="text-3xl font-bold mb-6 text-casino-gold font-casino">
          ROYAL CASINO TERMINAL
        </h2>
        
        <div className="space-y-6">
          <div className="bg-casino-gold/10 rounded-lg p-4 border border-casino-gold/20">
            <p className="text-casino-cream/90 font-casino text-lg leading-relaxed">
              Welcome to the most exclusive virtual casino experience. Where luxury meets technology, and every game is a chance for fortune.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-casino-gold/5 p-4 rounded-lg border border-casino-gold/20">
              <h3 className="text-xl font-bold mb-3 text-casino-gold font-casino flex items-center gap-2">
                <Dice className="w-5 h-5" />
                GAMES
              </h3>
              <ul className="space-y-2 text-casino-cream/80 text-lg font-casino">
                <li>♠️ Blackjack</li>
                <li>♦️ Slot Machine</li>
                <li>♣️ Poker</li>
                <li>♥️ Roulette</li>
              </ul>
            </div>

            <div className="bg-casino-gold/5 p-4 rounded-lg border border-casino-gold/20">
              <h3 className="text-xl font-bold mb-3 text-casino-gold font-casino flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                FEATURES
              </h3>
              <ul className="space-y-2 text-casino-cream/80 text-lg font-casino">
                <li>🎲 AI Dealer</li>
                <li>💰 Virtual Chips</li>
                <li>🏆 VIP Rewards</li>
                <li>💎 High Roller Club</li>
              </ul>
            </div>
          </div>

          <div className="bg-casino-gold/10 rounded-lg p-4 border border-casino-gold/20">
            <div className="flex items-center gap-2 mb-2">
              <Diamond className="w-5 h-5 text-casino-gold" />
              <h3 className="text-xl font-bold text-casino-gold font-casino">READY TO PLAY?</h3>
            </div>
            <p className="text-casino-cream/80 text-lg font-casino">
              Place your bets and let fortune favor the bold!
            </p>
          </div>

          <div className="flex justify-center">
            <button
              onClick={onClose}
              className="bg-casino-gold/50 hover:bg-casino-gold/70 text-white px-8 py-3 rounded-lg transition-colors font-casino flex items-center gap-2"
            >
              <MessageSquare className="w-5 h-5" />
              ENTER CASINO
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};