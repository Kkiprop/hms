interface TimelineItem {
  source?: string;
  label: string;
  date: string;
  detail: string;
  actor?: string | null;
}

export function EHRTimeline({ items }: { items: TimelineItem[] }) {
  return (
    <div className="panel p-6">
      <h3 className="font-display text-2xl text-ink">Patient History Timeline</h3>
      <div className="mt-6 space-y-4">
        {items.map((item) => (
          <div key={`${item.label}-${item.date}-${item.source ?? "timeline"}`} className="grid gap-2 rounded-3xl border border-slate-100 bg-slate-50/80 p-4 md:grid-cols-[140px_1fr]">
            <div className="text-sm font-semibold text-teal">{item.date}</div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium text-ink">{item.label}</p>
                {item.source ? <span className="rounded-full bg-white px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">{item.source}</span> : null}
              </div>
              <p className="text-sm text-slate-600">{item.detail}</p>
              {item.actor ? <p className="mt-2 text-xs uppercase tracking-[0.14em] text-slate-400">Recorded by {item.actor}</p> : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
