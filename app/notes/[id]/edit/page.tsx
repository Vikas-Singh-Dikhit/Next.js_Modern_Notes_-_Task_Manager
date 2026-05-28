import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { requireCurrentUser } from "@/lib/auth";
import { NoteForm } from "@/components/note-form";
import { getNoteById } from "@/lib/data/notes";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const user = await requireCurrentUser();
  const { id } = await params;
  const note = await getNoteById(id, user.id);

  return {
    title: note ? `Edit ${note.title} | QuickNotes` : "Edit Note | QuickNotes",
  };
}

export default async function EditNotePage({ params }: Props) {
  const user = await requireCurrentUser();
  const { id } = await params;
  const note = await getNoteById(id, user.id);

  if (!note || note.status === "trashed") {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb] p-4 lg:p-6">
      <div className="mx-auto max-w-4xl">
        <NoteForm mode="edit" note={note} />
      </div>
    </main>
  );
}
