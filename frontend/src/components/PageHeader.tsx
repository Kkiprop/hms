import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle: string;
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="text-sm uppercase tracking-[0.28em] text-teal/70">Hospital Operations</p>
        <h1 className="font-display text-4xl text-ink">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}
