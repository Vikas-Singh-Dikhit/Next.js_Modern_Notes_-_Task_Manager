import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NoteActions } from "@/components/note-actions";
import { requireCurrentUser } from "@/lib/auth";
import { COLOR_TAGS } from "@/lib/constants";
import { getNoteById } from "@/lib/data/notes";
import { formatDate } from "@/lib/utils";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const user = await requireCurrentUser();
  const { id } = await params;
  const note = await getNoteById(id, user.id);

  if (!note) {
    return {
      title: "Note Not Found | QuickNotes",
    };
  }

  return {
    title: `${note.title} | QuickNotes`,
    description: note.content.slice(0, 150),
  };
}

export default async function NoteDetailsPage({ params }: Props) {
  const user = await requireCurrentUser();
  const { id } = await params;
  const note = await getNoteById(id, user.id);

  if (!note) {
    notFound();
  }

  const color = COLOR_TAGS.find((item) => item.value === note.colorTag);

  return (
    <main className="min-h-screen bg-[#f5f7fb] p-4 lg:p-6">
      <section
        className={`mx-auto max-w-4xl rounded-[36px] border p-8 shadow-[0_30px_90px_rgba(15,23,42,0.1)] ${color?.cardClass ?? "bg-white border-slate-200"}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-700">
            <span
              className={`size-2.5 rounded-full ${color?.dotClass ?? "bg-slate-400"}`}
            />
            {color?.label ?? "Neutral"}
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-700">
              {note.category}
            </span>
            <span className="rounded-full bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-700">
              {note.status}
            </span>
            {note.isImportant ? (
              <span className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
                Important
              </span>
            ) : null}
          </div>
        </div>

        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
          {note.title}
        </h1>

        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-700">
          <p>Created {formatDate(note.createdAt)}</p>
          <p>Updated {formatDate(note.updatedAt)}</p>
        </div>

        {note.summary ? (
          <section className="mt-8 rounded-[30px] bg-white/70 p-6 text-base leading-8 text-slate-800">
            <p className="text-sm uppercase tracking-[0.22em] text-slate-500">
              Summary
            </p>
            <p className="mt-3 whitespace-pre-wrap text-slate-800">
              {note.summary}
            </p>
          </section>
        ) : null}

        <article className="mt-8 rounded-[30px] bg-white/70 p-6 text-base leading-8 whitespace-pre-wrap text-slate-800">
          {note.content}
        </article>

        <div className="mt-8">
          <NoteActions
            id={note.id}
            isImportant={note.isImportant}
            status={note.status}
          />
        </div>
      </section>
    </main>
  );
}
