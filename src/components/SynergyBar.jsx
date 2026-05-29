export default function SynergyBar({ synergies }) {
  if (!synergies?.length) return null;

  return (
    <div className="flex flex-wrap gap-2 py-2">
      {synergies.map((s) => (
        <span
          key={s.id}
          title={s.desc}
          className="pixel-badge border-[#5a3880] bg-[#181020] text-[#d0b0e8] py-0.5"
        >
          <span className="pixel-caption">{s.label}</span>
        </span>
      ))}
    </div>
  );
}
