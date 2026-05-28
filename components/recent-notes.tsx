import Link from "next/link";

import { ArrowRightIcon } from "@/components/icons";
import { COLOR_TAGS, NOTE_CATEGORIES } from "@/lib/constants";
import type { NoteRecord } from "@/lib/data/notes";
import { formatDate, truncateText } from "@/lib/utils";

export function RecentNotes({ notes }: { notes: NoteRecord[] }) {
  if (!notes.length) {
    return (
      <div className="rounded-[28px] border border-white/70 bg-white/85 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
        <p className="text-lg font-semibold text-slate-900">Recent notes</p>
        <p className="mt-3 text-sm text-slate-500">
          Your most recent notes will appear here.
        </p>
      </div>
    );
  }

  return (
    <section className="rounded-[28px] border border-white/70 bg-white/85 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
      <div>
        <p className="text-lg font-semibold text-slate-950">Recent notes</p>
        <p className="mt-1 text-sm text-slate-500">
          The latest updates in your workspace.
        </p>
      </div>

      <div className="mt-5 space-y-3">
        {notes.map((note) => {
          const color = COLOR_TAGS.find((item) => item.value === note.colorTag);
          const category = NOTE_CATEGORIES.find((item) => item.value === note.category);

          return (
            <Link
              key={note.id}
              href={`/notes/${note.id}`}
              className="flex items-center justify-between gap-4 rounded-3xl border border-slate-100 bg-slate-50/80 px-4 py-4 transition hover:-translate-y-0.5 hover:border-slate-200 hover:bg-white"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`size-3 rounded-full ${color?.dotClass ?? "bg-slate-300"}`}
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {note.title}
                  </p>
                  <p className="truncate text-xs uppercase tracking-[0.18em] text-slate-400">
                    {category?.label ?? note.category}
                  </p>
                  <p className="truncate text-sm text-slate-500">
                    {truncateText(note.content, 54)}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2 text-sm text-slate-400">
                <span>{formatDate(note.createdAt)}</span>
                <ArrowRightIcon className="size-4" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
