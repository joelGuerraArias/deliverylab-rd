import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const ComingSoonPage: React.FC = () => {
  return (
    <div className="pt-24 pb-12 px-4 md:px-8 lg:px-12 text-center">
      <h2 className="text-4xl font-bold mb-8 text-brand-light text-center">
        Feature Under Development
      </h2>
      <div className="flex flex-col items-center justify-center h-full min-h-[calc(100vh-350px)] bg-brand-dark rounded-xl border border-brand-light/30 shadow-xl overflow-hidden">
        <div className="p-6">
          <div className="w-16 h-16 rounded-full bg-brand-light/10 mb-6 flex items-center justify-center border border-brand-light/20 shadow-lg mx-auto">
            <AlertTriangle className="w-10 h-10 text-brand-light" />
          </div>
          <div className="max-w-2xl mx-auto">
            <h3 className="text-3xl font-bold text-brand-light mb-4">COMING SOON</h3>
            <p className="text-brand-light/80 max-w-2xl mx-auto mb-6">
              This area is currently under construction. Our team is working hard to bring you this feature.
            </p>
            <div className="bg-brand-dark/50 p-6 rounded-lg border border-brand-light/20 shadow-lg">
              <p className="text-brand-light/60">
                Please check back later for updates. We appreciate your patience.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};