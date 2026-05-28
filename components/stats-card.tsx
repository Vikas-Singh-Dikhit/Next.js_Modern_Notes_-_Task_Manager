type StatsCardProps = {
  label: string;
  value: string;
  caption: string;
};

export function StatsCard({ label, value, caption }: StatsCardProps) {
  return (
    <article className="rounded-[28px] border border-white/70 bg-white/85 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-4 text-4xl font-semibold tracking-tight text-slate-950">
        {value}
      </p>
      <p className="mt-2 text-sm text-slate-600">{caption}</p>
    </article>
  );
}
