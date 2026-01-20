import React from 'react';
import { X, Flag, DollarSign, Shield, Award, Medal } from 'lucide-react';

interface TrumpInfoProps {
  onClose: () => void;
}

export const CypherInfo: React.FC<TrumpInfoProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/95 flex items-center justify-center p-4 z-50">
      <div className="bg-trump-dark/95 border-2 border-trump-gold rounded-lg max-w-2xl w-full p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-trump-gold hover:text-trump-white transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
        
        <div className="flex items-center gap-3 mb-6">
          <Flag className="w-8 h-8 text-trump-red animate-pulse-trump" />
          <h2 className="text-2xl font-bold text-trump-gold">MAKING AMERICA GREAT AGAIN</h2>
        </div>
        
        <div className="space-y-6 text-trump-white">
          <p className="leading-relaxed">
            Welcome to the Trump Terminal, the most tremendous and fantastic AI interface ever created. No one makes AI interfaces like we do, believe me. This system connects you directly to the greatest, most amazing wealth of knowledge ever assembled.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-trump-dark/80 p-4 rounded-lg border border-trump-gold/30">
              <h3 className="text-xl font-bold mb-3 text-trump-gold flex items-center gap-2">
                <Shield className="w-5 h-5" />
                AMERICAN PRIORITIES
              </h3>
              <ul className="space-y-2 text-trump-silver">
                <li>• Secure Borders</li>
                <li>• America First Trade</li>
                <li>• Energy Independence</li>
                <li>• Strong Military</li>
              </ul>
            </div>

            <div className="bg-trump-dark/80 p-4 rounded-lg border border-trump-gold/30">
              <h3 className="text-xl font-bold mb-3 text-trump-gold flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                ECONOMIC WINNING
              </h3>
              <ul className="space-y-2 text-trump-silver">
                <li>• Tax Cuts</li>
                <li>• Job Creation</li>
                <li>• Regulation Cutting</li>
                <li>• Stock Market Growth</li>
              </ul>
            </div>
          </div>

          <div className="bg-trump-dark/80 p-4 rounded-lg border border-trump-gold/30">
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-5 h-5 text-trump-gold" />
              <h3 className="text-xl font-bold text-trump-gold">ACHIEVEMENTS</h3>
            </div>
            <p className="text-trump-silver">
              We've had the greatest achievements. Nobody's ever seen anything like it. Jobs, the economy, veterans – everything is better than it's ever been before.
            </p>
          </div>

          <div className="flex justify-center">
            <button
              onClick={onClose}
              className="bg-trump-red hover:bg-trump-red/90 text-trump-white px-8 py-3 rounded-lg transition-colors flex items-center gap-2 border border-trump-gold/30"
            >
              <Medal className="w-5 h-5" />
              RETURN TO WINNING
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};