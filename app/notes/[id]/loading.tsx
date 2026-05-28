export default function Loading() {
  return (
    <main className="min-h-screen bg-[#f5f7fb] p-4 lg:p-6">
      <div className="mx-auto max-w-4xl animate-pulse rounded-[36px] border border-slate-200 bg-white/85 p-8">
        <div className="h-4 w-24 rounded-full bg-slate-200" />
        <div className="mt-4 h-12 w-2/3 rounded-full bg-slate-200" />
        <div className="mt-8 h-5 w-full rounded-full bg-slate-200" />
        <div className="mt-3 h-5 w-11/12 rounded-full bg-slate-200" />
        <div className="mt-3 h-5 w-10/12 rounded-full bg-slate-200" />
      </div>
    </main>
  );
}
