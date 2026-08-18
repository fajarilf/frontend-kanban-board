export function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <div className="card p-4">
      <p className="text-xs uppercase tracking-wide text-muted mb-1">{label}</p>
      <p className="font-display text-3xl">{value}</p>
      {sub && <p className="text-xs text-slate mt-1">{sub}</p>}
    </div>
  );
}
