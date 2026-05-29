import { useEffect } from 'react';
import SettingsPanel from './SettingsPanel.jsx';

export default function SettingsScreen({ onBack }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onBack();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onBack]);

  return (
    <div className="min-h-screen bg-zinc-950 px-6 py-10 flex flex-col items-center">
      <div className="w-full max-w-md">
        <SettingsPanel onClose={onBack} closeLabel="Zurück zum Menü" />
      </div>
    </div>
  );
}
