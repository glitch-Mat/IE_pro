'use client';

import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import { useEffect, useState } from 'react';

interface PlaybackControlsProps {
  totalSteps: number;
  currentStepIndex: number;
  onScrub: (index: number) => void;
  disabled?: boolean;
}

export function PlaybackControls({ totalSteps, currentStepIndex, onScrub, disabled = false }: PlaybackControlsProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  // Handle auto-playback
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (isPlaying && currentStepIndex < totalSteps - 1) {
      timeout = setTimeout(() => {
        onScrub(currentStepIndex + 1);
      }, 400); // 400ms per step
    } else if (isPlaying && currentStepIndex >= totalSteps - 1) {
      setIsPlaying(false);
    }
    return () => clearTimeout(timeout);
  }, [isPlaying, currentStepIndex, totalSteps, onScrub]);

  if (totalSteps === 0) return null;

  return (
    <div className="w-full h-full flex flex-col justify-center items-center p-6 bg-[var(--color-clay-bg)] rounded-2xl" style={{ boxShadow: 'var(--shadow-clay-sm)' }}>
      
      {/* Slider */}
      <div className="w-full flex items-center space-x-4 mb-6">
        <span className="font-mono text-sm text-gray-400">Step {currentStepIndex + 1}</span>
        <input 
          type="range" 
          min={0} 
          max={Math.max(0, totalSteps - 1)} 
          value={currentStepIndex}
          onChange={(e) => onScrub(parseInt(e.target.value))}
          disabled={disabled}
          className="flex-1 accent-indigo-500 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
        />
        <span className="font-mono text-sm text-gray-400">Total {totalSteps}</span>
      </div>

      {/* Controls */}
      <div className="flex items-center space-x-6">
        <button 
          onClick={() => onScrub(Math.max(0, currentStepIndex - 1))}
          disabled={disabled || currentStepIndex === 0}
          className="p-3 rounded-full bg-[var(--color-clay-surface)] text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:text-white transition-all active:shadow-[var(--shadow-clay-pressed)]"
          style={{ boxShadow: 'var(--shadow-clay)' }}
        >
          <SkipBack className="w-5 h-5 fill-current" />
        </button>

        <button 
          onClick={() => setIsPlaying(!isPlaying)}
          disabled={disabled || currentStepIndex === totalSteps - 1}
          className="p-4 rounded-full bg-indigo-500 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-400 transition-all active:shadow-[var(--shadow-clay-pressed)]"
          style={{ boxShadow: 'var(--shadow-clay)' }}
        >
          {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
        </button>

        <button 
          onClick={() => onScrub(Math.min(totalSteps - 1, currentStepIndex + 1))}
          disabled={disabled || currentStepIndex === totalSteps - 1}
          className="p-3 rounded-full bg-[var(--color-clay-surface)] text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:text-white transition-all active:shadow-[var(--shadow-clay-pressed)]"
          style={{ boxShadow: 'var(--shadow-clay)' }}
        >
          <SkipForward className="w-5 h-5 fill-current" />
        </button>
      </div>

    </div>
  );
}
