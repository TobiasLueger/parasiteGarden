export default function SettingsButton({ onClick, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={['pixel-btn pixel-btn-ghost p-2 min-w-0', className].join(' ')}
      title="Einstellungen"
      aria-label="Einstellungen"
    >
      <span
        className="inline-flex items-center justify-center min-w-8 min-h-8 w-8 h-8 text-[32px] leading-none"
        aria-hidden
      >
        ⚙
      </span>
    </button>
  );
}
