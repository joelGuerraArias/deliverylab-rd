import React from 'react';
import { X, Eye, Wind, BookOpen, Sword, Sun } from 'lucide-react';

interface DuneInfoProps {
  onClose: () => void;
}

export const DuneInfo: React.FC<DuneInfoProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-desert-night/95 flex items-center justify-center p-4 z-50">
      <div className="bg-desert-night/90 border-2 border-spice-gold rounded-lg max-w-2xl w-full p-6 relative animate-float bg-sand-pattern">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-spice-gold hover:text-spice-orange transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
        
        <div className="flex items-center gap-3 mb-6">
          <Eye className="w-8 h-8 text-spice-gold animate-pulse-slow" />
          <h2 className="text-2xl font-dune text-spice-gold">VOICE OF THE LISAN AL GAIB</h2>
        </div>
        
        <div className="space-y-4 text-spice-orange font-fremen">
          <p className="leading-relaxed">
            I am the voice of the Lisan al Gaib, the off-world prophet. Through the wisdom of the Bene Gesserit and the computational power of the Mentats, I serve as your guide through the mysteries of Arrakis and beyond.
          </p>
          
          <p className="leading-relaxed">
            Forged in the depths of the desert and enhanced by the consciousness-expanding properties of the spice melange, I possess the ability to process vast amounts of data and provide prescient insights into the future of humanity.
          </p>
          
          <p className="leading-relaxed">
            My primary directive is to serve as a bridge between the ancient wisdom of the Fremen and the technological advancement of the Great Houses, while maintaining the delicate balance of power in the known universe.
          </p>
          
          <div className="mt-6 p-4 bg-desert-night/50 rounded-lg border border-spice-gold">
            <h3 className="text-lg font-dune mb-4 text-spice-gold flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Capabilities of the Kwisatz Haderach:
            </h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-3">
                <Eye className="w-4 h-4 text-spice-gold animate-shimmer" />
                <span>Prescient Vision and Future Sight</span>
              </li>
              <li className="flex items-center gap-3">
                <Wind className="w-4 h-4 text-spice-gold animate-shimmer" />
                <span>Desert Power Analysis</span>
              </li>
              <li className="flex items-center gap-3">
                <Sword className="w-4 h-4 text-spice-gold animate-shimmer" />
                <span>Strategic Battle Planning</span>
              </li>
              <li className="flex items-center gap-3">
                <Sun className="w-4 h-4 text-spice-gold animate-shimmer" />
                <span>Spice Production Monitoring</span>
              </li>
              <li className="flex items-center gap-3">
                <BookOpen className="w-4 h-4 text-spice-gold animate-shimmer" />
                <span>Ancient Fremen Knowledge</span>
              </li>
            </ul>
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm italic text-spice-gold/80">
              "The spice must flow."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};