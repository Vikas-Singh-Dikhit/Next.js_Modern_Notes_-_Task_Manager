export function SetupNotice() {
  return (
    <section className="rounded-[32px] border border-amber-200 bg-amber-50/80 p-8 shadow-[0_20px_60px_rgba(217,119,6,0.12)]">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
        Environment setup required
      </p>
      <h2 className="mt-3 text-3xl font-semibold text-slate-950">
        Add your MongoDB URI and auth secret to start QuickNotes
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-700">
        Create a <code>.env.local</code> file and set <code>MONGODB_URI</code>{" "}
        and
        <code> AUTH_SECRET</code>. The example values are included in
        <code> .env.example</code>.
      </p>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-700">
        Optional: add <code>GROQ_API_KEY</code> to enable AI note suggestions
        for title, cleanup, and summaries.
      </p>
    </section>
  );
}
