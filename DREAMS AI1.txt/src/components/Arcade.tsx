import React, { useState } from 'react';
import { Monitor, CircleDot } from 'lucide-react';
import { EmulatorView } from './EmulatorView';

interface Game {
  id: string;
  title: string;
  icon: JSX.Element;
  description: string;
  type: 'tetris' | 'doom' | 'snake';
}

export const Arcade: React.FC = () => {
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  const games: Game[] = [
    {
      id: 'tetris',
      title: 'TETRIS',
      icon: <Monitor className="w-8 h-8" />,
      description: 'The timeless puzzle game that never gets old.',
      type: 'tetris'
    },
    {
      id: 'snake',
      title: 'SNAKE',
      icon: <CircleDot className="w-8 h-8" />,
      description: 'The classic snake game. Eat, grow, and try not to hit the walls!',
      type: 'snake'
    }
  ];

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-cypher-black/90">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-cypher-white">Cypher Training Programs</h2>
          {selectedGame && (
            <button
              onClick={() => setSelectedGame(null)}
              className="px-4 py-2 bg-cypher-white/20 border border-cypher-white/30 rounded-lg hover:bg-cypher-white/30 transition-colors text-cypher-white"
            >
              Exit Program
            </button>
          )}
        </div>

        {!selectedGame ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {games.map((game) => (
              <button
                key={game.id}
                onClick={() => setSelectedGame(game)}
                className="bg-cypher-black/80 border border-cypher-white/30 rounded-lg p-6 text-left hover:bg-cypher-white/10 transition-colors group relative overflow-hidden"
              >
                <div className="relative z-10">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 bg-cypher-white/10 rounded-lg group-hover:bg-cypher-white/20 transition-colors">
                      {React.cloneElement(game.icon, { className: "w-8 h-8 text-cypher-white" })}
                    </div>
                    <h3 className="text-xl font-bold text-cypher-white">{game.title}</h3>
                  </div>
                  <p className="text-cypher-white/70">{game.description}</p>
                </div>
                <div className="absolute inset-0 bg-gradient-to-br from-cypher-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        ) : (
          <div className="bg-cypher-black/80 border border-cypher-white/30 rounded-lg overflow-hidden">
            <EmulatorView 
              game={selectedGame}
              onExit={() => setSelectedGame(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
};