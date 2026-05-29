import { useEffect } from 'react';
import { useSettings } from '../context/SettingsContext.jsx';
import { audioManager } from '../audio/audioManager.js';

export default function SettingsPanel({ onClose, closeLabel = 'Schließen' }) {
  const { settings, update, toggleFullscreen } = useSettings();

  useEffect(() => {
    audioManager.syncSettings(settings);
  }, [settings]);

  return (
    <div className="space-y-6 font-retro">
      <div>
        <h2 className="pixel-title-sm">EINSTELLUNGEN</h2>
        <p className="text-[var(--color-muted)] text-lg mt-2">Audio · Anzeige · Growth-Tempo</p>
      </div>

      <SettingRow label="Vollbild">
        <button
          type="button"
          onClick={toggleFullscreen}
          className={[
            'pixel-btn w-full',
            settings.fullscreen ? 'pixel-btn-primary' : '',
          ].join(' ')}
        >
          {settings.fullscreen ? 'AN — BEENDEN' : 'AUS — AKTIVIEREN'}
        </button>
        <p className="pixel-caption text-[var(--color-muted)] mt-2">
          F11 FALLS BLOCKIERT
        </p>
      </SettingRow>

      <SettingRow label="Musik">
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-lg">
            <input
              type="checkbox"
              checked={settings.musicMuted}
              onChange={(e) => update({ musicMuted: e.target.checked })}
            />
            STUMM
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={settings.musicVolume}
            disabled={settings.musicMuted}
            onChange={(e) => update({ musicVolume: Number(e.target.value) })}
            className="w-full accent-[var(--color-toxic)]"
          />
          <span className="text-lg text-[var(--color-muted)]">{settings.musicVolume}%</span>
        </div>
      </SettingRow>

      <SettingRow label="Soundeffekte">
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-lg">
            <input
              type="checkbox"
              checked={settings.sfxMuted}
              onChange={(e) => update({ sfxMuted: e.target.checked })}
            />
            STUMM
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={settings.sfxVolume}
            disabled={settings.sfxMuted}
            onChange={(e) => update({ sfxVolume: Number(e.target.value) })}
            className="w-full accent-[var(--color-spore)]"
          />
          <span className="text-lg text-[var(--color-muted)]">{settings.sfxVolume}%</span>
        </div>
      </SettingRow>

      <SettingRow label="Growth-Tempo">
        <div className="flex gap-2">
          {[400, 800, 1200].map((ms) => (
            <button
              key={ms}
              type="button"
              onClick={() => update({ growthSpeed: ms })}
              className={[
                'pixel-btn flex-1 py-2',
                settings.growthSpeed === ms ? 'pixel-btn-primary' : '',
              ].join(' ')}
            >
              {ms === 400 ? 'FAST' : ms === 800 ? 'NORM' : 'SLOW'}
            </button>
          ))}
        </div>
      </SettingRow>

      <button type="button" onClick={onClose} className="pixel-btn w-full">
        {closeLabel.toUpperCase()}
      </button>
    </div>
  );
}

function SettingRow({ label, children }) {
  return (
    <div className="border-b-2 border-[var(--color-border-dim)] pb-4">
      <h3 className="pixel-label text-[var(--color-toxic)] mb-2">{label}</h3>
      {children}
    </div>
  );
}
