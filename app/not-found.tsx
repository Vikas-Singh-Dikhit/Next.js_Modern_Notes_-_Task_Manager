import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f7fb] p-6">
      <section className="w-full max-w-xl rounded-[36px] border border-white/70 bg-white/90 p-10 text-center shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
          404
        </p>
        <h1 className="mt-4 text-4xl font-semibold text-slate-950">
          Note not found
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          The note you&apos;re looking for may have been deleted or the link may be out
          of date.
        </p>
        <div className="mt-6">
          <Link href="/">
            <Button>Back to dashboard</Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
