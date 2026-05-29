import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'parasiteGarden_settings';

const DEFAULT_SETTINGS = {
  fullscreen: false,
  musicVolume: 60,
  sfxVolume: 80,
  musicMuted: false,
  sfxMuted: false,
  growthSpeed: 800,
};

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* ignore */
  }
}

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(loadSettings);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setSettings((s) => ({
        ...s,
        fullscreen: Boolean(document.fullscreenElement),
      }));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const update = useCallback((patch) => {
    setSettings((s) => ({ ...s, ...patch }));
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        update({ fullscreen: true });
      } else {
        await document.exitFullscreen();
        update({ fullscreen: false });
      }
    } catch {
      update({ fullscreen: false });
    }
  }, [update]);

  const value = useMemo(
    () => ({
      settings,
      update,
      toggleFullscreen,
    }),
    [settings, update, toggleFullscreen],
  );

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
