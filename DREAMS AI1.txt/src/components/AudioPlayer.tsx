import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export const AudioPlayer: React.FC = () => {
  const [audio] = useState(new Audio('https://soundimage.org/wp-content/uploads/2016/07/Space-Ambience.mp3'));
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    audio.loop = true;
    audio.volume = 0.3;
    return () => {
      audio.pause();
    };
  }, [audio]);

  const togglePlay = () => {
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <button
      onClick={togglePlay}
      className="fixed bottom-4 right-4 z-50 bg-gradient-to-r from-xai-medium/20 to-xai-dark/20 p-3 rounded-full hover:from-xai-medium/30 hover:to-xai-dark/30 transition-colors shadow-md border border-xai-purple/30 backdrop-blur-sm"
      title={isPlaying ? 'Mute' : 'Play Ambient Audio'}
    >
      {isPlaying ? <Volume2 className="w-5 h-5 text-xai-purple" /> : <VolumeX className="w-5 h-5 text-xai-light" />}
    </button>
  );
};