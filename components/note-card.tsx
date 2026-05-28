import Link from "next/link";

import { EditIcon, StarIcon } from "@/components/icons";
import { COLOR_TAGS, NOTE_CATEGORIES } from "@/lib/constants";
import type { NoteRecord } from "@/lib/data/notes";
import { formatDate, truncateText } from "@/lib/utils";

export function NoteCard({ note }: { note: NoteRecord }) {
  const color = COLOR_TAGS.find((item) => item.value === note.colorTag);
  const category = NOTE_CATEGORIES.find((item) => item.value === note.category);

  return (
    <article
      className={`group flex h-full min-h-[250px] flex-col rounded-[30px] border p-5 shadow-[0_24px_60px_rgba(15,23,42,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_70px_rgba(15,23,42,0.14)] ${color?.cardClass ?? "bg-white border-slate-200"}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/65 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-700">
          <span
            className={`size-2 rounded-full ${color?.dotClass ?? "bg-slate-400"}`}
          />
          {color?.label ?? "Neutral"}
        </div>
        {note.isImportant ? (
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-slate-950 text-amber-300 shadow-[0_14px_30px_rgba(15,23,42,0.18)]">
            <StarIcon className="size-4" />
          </span>
        ) : null}
      </div>

      <Link href={`/notes/${note.id}`} className="mt-5 block flex-1">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
          {category?.label ?? note.category}
        </p>
        <h3 className="text-2xl font-semibold leading-tight text-slate-950">
          {truncateText(note.title, 62)}
        </h3>
        <p className="mt-4 text-sm leading-7 text-slate-700">
          {note.summary
            ? truncateText(note.summary, 170)
            : truncateText(note.content, 170)}
        </p>
      </Link>

      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="text-sm font-medium text-slate-700">
          {formatDate(note.createdAt)}
        </p>
        {note.status !== "trashed" ? (
          <Link
            href={`/notes/${note.id}/edit`}
            className="inline-flex size-11 items-center justify-center rounded-full bg-slate-950 shadow-[0_14px_30px_rgba(15,23,42,0.18)] transition hover:scale-105 hover:bg-slate-800"
            style={{ color: "#fff" }}
            aria-label={`Edit ${note.title}`}
          >
            <EditIcon className="size-4 text-white" />
          </Link>
        ) : null}
      </div>
    </article>
  );
}
