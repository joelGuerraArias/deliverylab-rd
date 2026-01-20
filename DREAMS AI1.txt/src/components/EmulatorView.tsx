import React from 'react';
import { Tetris } from '../games/Tetris';
import { Doom } from '../games/Doom';
import { Snake } from '../games/Snake';

interface Game {
  id: string;
  title: string;
  type: 'tetris' | 'doom' | 'snake';
}

interface EmulatorViewProps {
  game: Game;
  onExit: () => void;
}

export const EmulatorView: React.FC<EmulatorViewProps> = ({ game }) => {
  if (game.type === 'tetris') {
    return (
      <div className="p-4 bg-cypher-black/90">
        <Tetris />
      </div>
    );
  }

  if (game.type === 'doom') {
    return (
      <div className="p-4 bg-cypher-black/90">
        <Doom />
      </div>
    );
  }

  if (game.type === 'snake') {
    return (
      <div className="p-4 bg-cypher-black/90">
        <Snake />
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="aspect-video bg-cypher-black relative">
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-cypher-white">
            Program initialization in progress...
          </p>
        </div>
      </div>

      <div className="p-4 bg-cypher-white/10 border-t border-cypher-white/30">
        <h4 className="font-bold mb-2 text-cypher-white">Program Controls</h4>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h5 className="font-semibold mb-1 text-cypher-white">Movement</h5>
            <ul className="text-cypher-white/70 space-y-1">
              <li>↑ - Up</li>
              <li>↓ - Down</li>
              <li>← - Left</li>
              <li>→ - Right</li>
            </ul>
          </div>
          <div>
            <h5 className="font-semibold mb-1 text-cypher-white">Actions</h5>
            <ul className="text-cypher-white/70 space-y-1">
              <li>P - Pause</li>
              <li>Space - Action</li>
              <li>Enter - Start</li>
              <li>Esc - Exit</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};