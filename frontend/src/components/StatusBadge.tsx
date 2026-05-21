import clsx from "clsx";

const toneMap: Record<string, string> = {
  booked: "bg-sky-100 text-sky-700",
  waiting: "bg-amber-100 text-amber-700",
  in_progress: "bg-emerald-100 text-emerald-700",
  completed: "bg-slate-200 text-slate-700",
  cancelled: "bg-rose-100 text-rose-700",
  paid: "bg-emerald-100 text-emerald-700",
  partial: "bg-amber-100 text-amber-700",
  issued: "bg-sky-100 text-sky-700",
};

export function StatusBadge({ value }: { value: string }) {
  return <span className={clsx("rounded-full px-3 py-1 text-xs font-semibold capitalize", toneMap[value] ?? "bg-slate-100 text-slate-700")}>{value.replace(/_/g, " ")}</span>;
}
