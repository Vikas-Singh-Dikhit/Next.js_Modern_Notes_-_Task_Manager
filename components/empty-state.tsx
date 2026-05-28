import Link from "next/link";

import { Button } from "@/components/ui/button";

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[32px] border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center shadow-[0_20px_60px_rgba(15,23,42,0.05)]">
      <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-slate-100 text-xl">
        *
      </div>
      <h3 className="mt-5 text-2xl font-semibold text-slate-950">{title}</h3>
      <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-600">
        {description}
      </p>
      <div className="mt-6">
        <Link href="/notes/new">
          <Button>Create your first note</Button>
        </Link>
      </div>
    </div>
  );
}
