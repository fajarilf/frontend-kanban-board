// Horizontal magnitude comparison. Bars cap at 24px thick, 4px rounded data-end,
// square at the baseline, value labeled at the tip — see dataviz skill mark specs.
export function BarChart({
  data,
  title,
}: {
  data: { label: string; value: number; color: string }[];
  title?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="card p-4">
      {title && <p className="text-xs uppercase tracking-wide text-muted mb-3">{title}</p>}
      <div className="flex flex-col gap-2">
        {data.map((d) => (
          <div key={d.label} className="flex items-center gap-3">
            <span className="text-xs text-slate w-24 shrink-0 truncate" title={d.label}>
              {d.label}
            </span>
            <div className="flex-1 h-3 bg-stone rounded-xs overflow-hidden">
              <div
                className="h-full rounded-xs"
                style={{ width: `${(d.value / max) * 100}%`, background: d.color }}
                title={`${d.label}: ${d.value}`}
              />
            </div>
            <span className="text-xs text-ink w-6 text-right shrink-0">{d.value}</span>
          </div>
        ))}
        {data.length === 0 && <p className="text-xs text-muted">No data yet.</p>}
      </div>
    </div>
  );
}
