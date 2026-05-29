import { useEffect } from 'react';
import { audioManager } from '../audio/audioManager.js';
import SettingsButton from './SettingsButton.jsx';

export default function TitleScreen({ onContinue, onOpenSettings }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onContinue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onContinue]);

  return (
    <div className="pixel-screen relative min-h-screen w-full">
      {onOpenSettings && (
        <div className="absolute top-4 right-4 z-10">
          <SettingsButton onClick={onOpenSettings} />
        </div>
      )}
      <button
        type="button"
        onClick={() => {
          audioManager.resume();
          audioManager.playClick();
          onContinue();
        }}
        className="min-h-screen w-full flex flex-col items-center justify-center text-center px-6 cursor-pointer group"
      >
        <h1 className="pixel-title text-center max-w-lg animate-pulse-glow group-hover:text-[#c8e8a0]">
          PARASITE
          <br />
          GARDEN
        </h1>
        <p className="mt-8 pixel-subtitle max-w-md relative z-10">
          Kaufe Organismen · platziere sie im Garten · lasse Synergien eskalieren
        </p>
        <p className="mt-10 pixel-phase text-[var(--color-muted)] animate-pulse-glow group-hover:text-[var(--color-spore)] relative z-10">
          ▶ KLICK / ENTER
        </p>
      </button>
    </div>
  );
}
