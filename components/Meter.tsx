// Single ratio against a limit — track is a lighter step of the same ramp as the fill.
export function Meter({ label, done, total }: { label: string; done: number; total: number }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-xs text-slate mb-1">
        <span>{label}</span>
        <span>
          {done} / {total} ({pct}%)
        </span>
      </div>
      <div className="h-3 rounded-pill bg-[#cde2fb] overflow-hidden">
        <div
          className="h-full rounded-pill bg-action-blue transition-[width]"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
