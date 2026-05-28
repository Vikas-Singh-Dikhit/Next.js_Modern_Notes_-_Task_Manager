import type { Metadata } from "next";

import { NoteForm } from "@/components/note-form";
import { requireCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Create Note | QuickNotes",
  description: "Create a new note inside QuickNotes.",
};

export default async function CreateNotePage() {
  await requireCurrentUser();

  return (
    <main className="min-h-screen bg-[#f5f7fb] p-4 lg:p-6">
      <div className="mx-auto max-w-4xl">
        <NoteForm mode="create" />
      </div>
    </main>
  );
}
