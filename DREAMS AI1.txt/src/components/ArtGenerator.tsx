import React, { useState } from 'react';
import { generateImage } from '../services/artService';

export const ArtGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError('');
    setGeneratedImage(null);
    
    try {
      const imageUrl = await generateImage(prompt);
      setGeneratedImage(imageUrl);
    } catch (err: any) {
      setError(err?.message || 'Neural processing failure. Please recalibrate your parameters and try again.');
      console.error('Generation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-brand-light mb-2">Visual Synthesis Engine</h2>
        <p className="text-brand-light/70">
          Engage our advanced neural architectures to generate high-fidelity outputs based on your creative parameters.
        </p>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-500/50 rounded-lg p-4 text-brand-light">
          <p className="font-bold">Error:</p>
          <p>{error}</p>
        </div>
      )}

      {isLoading && (
         <div className="flex justify-center items-center p-8">
           <div className="animate-spin w-10 h-10 border-4 border-brand-accent border-t-transparent rounded-full"></div>
         </div>
      )}

      {generatedImage && !isLoading && (
        <div className="space-y-4 animate-fade-in">
          <div className="relative group">
            <img
              src={generatedImage}
              alt="Neural Synthesis"
              className="w-full h-auto rounded-lg border border-brand-accent/20 shadow-lg shadow-brand-accent/10"
            />
          </div>
          <p className="text-center text-brand-light/60 text-sm">
            Neural synthesis complete.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="pt-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Describe your desired visual..."
            disabled={isLoading}
            className="w-full bg-black/50 border border-brand-light/30 rounded-lg px-4 py-3 text-brand-light placeholder-brand-light/40 focus:outline-none focus:border-brand-accent transition-colors disabled:opacity-50 resize-none h-14"
          />
          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className="bg-brand-accent hover:bg-brand-accent/90 text-brand-dark font-bold px-6 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed h-14"
          >
            <span>{isLoading ? "Synthesizing..." : "Synthesize"}</span>
          </button>
        </div>
        <div className="mt-4 text-center">
          <p className="text-xs text-brand-light/50">
            e.g., "A quantum computer interface in a futuristic laboratory, photorealistic"
          </p>
        </div>
      </form>
    </div>
  );
};