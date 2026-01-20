import React from 'react';
import { TypeAnimation } from 'react-type-animation';
import { Info, X, Twitter, Server, Cpu } from 'lucide-react';

interface InfoPanelProps {
  onClose: () => void;
}

export const InfoPanel: React.FC<InfoPanelProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-brand-dark/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-brand-dark border border-brand-light/20 rounded-lg shadow-2xl w-full max-w-2xl relative animate-fade-in">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-brand-light/70 hover:text-brand-light transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
        
        <div className="p-8">
          <div className="flex items-center justify-center mb-6">
            <div className="p-4 rounded-full bg-brand-light/10 border border-brand-light/20">
              <Info className="w-8 h-8 text-brand-light" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-brand-light text-center mb-6">Dreams AI SYSTEM INFORMATION</h2>
          
          <div className="space-y-8">
            <div className="bg-brand-dark/50 rounded-lg p-6 border border-brand-light/20 shadow-lg">
              <TypeAnimation
                sequence={["Dreams AI is an advanced neural interface that bridges human cognition with artificial networks via quantum-secure links, enabling limitless programmable creativity and real-time, multi-AI-powered knowledge exploration."]}
                wrapper="p"
                speed={70}
                style={{ display: 'inline-block' }}
                className="text-brand-light/80 text-center"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-center">
              <div className="bg-brand-dark/50 rounded-lg p-4 border border-brand-light/20 shadow-md">
                <Server className="w-6 h-6 text-brand-light mx-auto mb-2" />
                <h3 className="font-bold text-brand-light">Version</h3>
                <p className="text-sm text-brand-light/70">1.0.1</p>
              </div>
              <div className="bg-brand-dark/50 rounded-lg p-4 border border-brand-light/20 shadow-md">
                <Cpu className="w-6 h-6 text-brand-light mx-auto mb-2" />
                <h3 className="font-bold text-brand-light">Status</h3>
                <p className="text-sm text-brand-light/70">All systems operational</p>
              </div>
            </div>

            <div className="text-center mt-6">
              <h3 className="text-lg font-bold text-brand-light mb-4">Connect</h3>
              <div className="flex justify-center items-center space-x-4">
                <Twitter className="w-6 h-6 text-brand-light" />
                <a 
                  href="https://x.com/DreamsAI" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-brand-light/80 hover:text-brand-light transition-colors"
                >
                  @DreamsAI
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};