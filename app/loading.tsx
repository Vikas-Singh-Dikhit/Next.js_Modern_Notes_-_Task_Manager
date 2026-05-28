function CardSkeleton() {
  return (
    <div className="min-h-[250px] animate-pulse rounded-[30px] border border-slate-200 bg-white/70 p-5">
      <div className="h-6 w-24 rounded-full bg-slate-200" />
      <div className="mt-8 h-8 w-3/4 rounded-full bg-slate-200" />
      <div className="mt-4 h-4 w-full rounded-full bg-slate-200" />
      <div className="mt-3 h-4 w-5/6 rounded-full bg-slate-200" />
      <div className="mt-12 h-4 w-32 rounded-full bg-slate-200" />
    </div>
  );
}

export default function Loading() {
  return (
    <div className="min-h-screen bg-[#f5f7fb] p-4 lg:p-6">
      <div className="grid gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
        <div className="animate-pulse rounded-[32px] border border-slate-200 bg-white/80 p-6">
          <div className="h-4 w-24 rounded-full bg-slate-200" />
          <div className="mt-4 h-10 w-4/5 rounded-2xl bg-slate-200" />
          <div className="mt-8 h-12 w-full rounded-2xl bg-slate-200" />
        </div>
        <div className="rounded-[36px] border border-slate-200 bg-white/60 p-8">
          <div className="h-5 w-28 animate-pulse rounded-full bg-slate-200" />
          <div className="mt-4 h-14 w-2/3 animate-pulse rounded-[28px] bg-slate-200" />
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        </div>
      </div>
    </div>
  );
}
