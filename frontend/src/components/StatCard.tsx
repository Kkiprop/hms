interface StatCardProps {
  label: string;
  value: string | number;
  helper: string;
  tone?: "teal" | "coral" | "slate" | "amber";
}

const toneStyles = {
  teal: "from-teal/12 to-teal/0 text-teal",
  coral: "from-coral/12 to-coral/0 text-coral",
  slate: "from-slate-500/10 to-slate-500/0 text-slate-600",
  amber: "from-amber-500/14 to-amber-500/0 text-amber-700",
};

export function StatCard({ label, value, helper, tone = "teal" }: StatCardProps) {
  return (
    <div className={`panel relative overflow-hidden p-6`}>
      <div className={`absolute inset-x-0 top-0 h-20 bg-gradient-to-b ${toneStyles[tone]}`} />
      <div className="relative">
        <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{label}</p>
        <p className="mt-5 text-4xl font-semibold text-ink">{value}</p>
        <div className="mt-4 h-px bg-slate-100" />
        <p className="mt-4 text-sm leading-6 text-slate-500">{helper}</p>
      </div>
    </div>
  );
}
