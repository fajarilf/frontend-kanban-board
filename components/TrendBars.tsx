// 14-day completed-per-day trend. Sequential single hue, columns capped at 24px,
// native title attribute as the minimal hover affordance for per-day values.
export function TrendBars({ data }: { data: { date: string; count: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="card p-4">
      <p className="text-xs uppercase tracking-wide text-muted mb-3">
        Completed, last 14 days
      </p>
      <div className="flex items-end gap-1.5 h-24">
        {data.map((d) => (
          <div
            key={d.date}
            className="flex-1 flex flex-col items-center justify-end h-full"
            title={`${d.date}: ${d.count} completed`}
          >
            <div
              className="w-full max-w-6 rounded-xs bg-action-blue"
              style={{ height: `${Math.max(3, (d.count / max) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-muted mt-2">
        <span>{data[0]?.date.slice(5)}</span>
        <span>{data[data.length - 1]?.date.slice(5)}</span>
      </div>
    </div>
  );
}
