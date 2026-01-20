import React, { useRef } from 'react';
import { Element } from 'react-scroll';
import { HomePage } from './HomePage';
import { Protocol } from './Protocol';
import { AILab } from './AILab';

export const IntegratedHome: React.FC = () => {
  const protocolRef = useRef<HTMLDivElement>(null);
  const labRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex flex-col">
      {/* Home Section */}
      <Element name="home">
        <HomePage />
      </Element>

      {/* Protocol Section */}
      <Element name="protocol" className="min-h-screen bg-gradient-to-b from-xai-dark/95 to-xai-dark/90 border-t border-xai-medium/20 pt-20">
        <div ref={protocolRef} className="max-w-7xl mx-auto px-4 py-12">
          <h2 className="text-4xl font-bold mb-12 text-transparent bg-clip-text bg-gradient-to-r from-xai-accent via-xai-accent/90 to-xai-accent text-center">
            Protocol Interface
          </h2>
          <Protocol />
        </div>
      </Element>

      {/* Laboratory Section */}
      <Element name="lab" className="min-h-screen bg-gradient-to-b from-xai-dark/90 to-xai-dark/95 border-t border-xai-medium/20 pt-20">
        <div ref={labRef} className="max-w-7xl mx-auto px-4 py-12">
          <h2 className="text-4xl font-bold mb-12 text-transparent bg-clip-text bg-gradient-to-r from-xai-accent via-xai-accent/90 to-xai-accent text-center">
            AI Laboratory
          </h2>
          <AILab />
        </div>
      </Element>
    </div>
  );
};