import { audioManager } from '../audio/audioManager.js';
import SettingsButton from './SettingsButton.jsx';

export default function MainMenu({ onStart, onSettings, onTitle }) {
  return (
    <div className="pixel-screen relative min-h-screen flex flex-col items-center justify-center px-6">
      <div className="absolute top-4 right-4">
        <SettingsButton onClick={onSettings} />
      </div>
      <h1 className="pixel-title mb-4">PARASITE GARDEN</h1>
      <p className="pixel-subtitle mb-10 max-w-sm text-center">
        Roguelite · baue deinen parasitären Garten
      </p>
      <nav className="flex flex-col gap-3 w-full max-w-xs">
        <button
          type="button"
          className="pixel-btn pixel-btn-primary w-full"
          onClick={() => {
            audioManager.resume();
            audioManager.playClick();
            onStart();
          }}
        >
          SPIEL STARTEN
        </button>
        <button
          type="button"
          className="pixel-btn w-full"
          onClick={() => {
            audioManager.playClick();
            onSettings();
          }}
        >
          EINSTELLUNGEN
        </button>
        <button type="button" className="pixel-btn pixel-btn-ghost w-full" onClick={onTitle}>
          TITEL
        </button>
      </nav>
    </div>
  );
}
