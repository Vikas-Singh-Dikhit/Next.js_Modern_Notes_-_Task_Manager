"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { EmptyState } from "@/components/empty-state";
import { NoteCard } from "@/components/note-card";
import { NoteForm } from "@/components/note-form";
import { PlusIcon, SearchIcon, SparkIcon } from "@/components/icons";
import { RecentNotes } from "@/components/recent-notes";
import { Sidebar } from "@/components/sidebar";
import { StatsCard } from "@/components/stats-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/providers/toast-provider";
import type { AuthUser } from "@/lib/auth";
import { NOTE_CATEGORIES, type NoteStatus } from "@/lib/constants";
import type { NoteRecord } from "@/lib/data/notes";

const STATUS_COPY: Record<
  NoteStatus,
  {
    eyebrow: string;
    title: string;
    description: string;
    emptyTitle: string;
    emptyDescription: string;
  }
> = {
  active: {
    eyebrow: "Dashboard",
    title: "Notes and tasks in one focused view",
    description:
      "Review your active work, filter by category, and keep the important notes close to the top of your day.",
    emptyTitle: "No active notes match this view",
    emptyDescription:
      "Try another category or search term, or create a fresh note to get started.",
  },
  archived: {
    eyebrow: "Archive",
    title: "A calm shelf for completed or paused work",
    description:
      "Archive keeps older notes accessible without cluttering your main workspace.",
    emptyTitle: "No archived notes yet",
    emptyDescription:
      "Archived notes will appear here when you move finished work out of the active list.",
  },
  trashed: {
    eyebrow: "Trash",
    title: "A safety net before permanent delete",
    description:
      "Restore notes you still need, or remove them permanently once you're sure.",
    emptyTitle: "Trash is empty",
    emptyDescription:
      "Notes moved to trash will stay here until you restore or permanently delete them.",
  },
};

export function DashboardShell({
  notes,
  user,
  status,
}: {
  notes: NoteRecord[];
  user: AuthUser;
  status: NoteStatus;
}) {
  const [query, setQuery] = useState("");
  const [importantOnly, setImportantOnly] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [category, setCategory] = useState<"all" | NoteRecord["category"]>(
    "all",
  );
  const [, startTransition] = useTransition();
  const router = useRouter();
  const { notify } = useToast();
  const copy = STATUS_COPY[status];

  const filteredNotes = useMemo(() => {
    const lowered = query.trim().toLowerCase();

    return notes.filter((note) => {
      const matchesQuery =
        lowered.length === 0 ||
        note.title.toLowerCase().includes(lowered) ||
        note.content.toLowerCase().includes(lowered);

      const matchesCategory = category === "all" || note.category === category;

      return (
        matchesQuery &&
        matchesCategory &&
        (importantOnly ? note.isImportant : true)
      );
    });
  }, [category, importantOnly, notes, query]);

  const importantCount = notes.filter((note) => note.isImportant).length;

  async function handleSummarizeAll() {
    setIsSummarizing(true);

    try {
      let cursor = 0;
      let updated = 0;
      let total = 0;

      while (true) {
        const response = await fetch("/api/ai/notes-summarize", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ cursor }),
        });
        const data = (await response.json()) as {
          error?: string;
          updated?: number;
          total?: number;
          nextCursor?: number | null;
          hasMore?: boolean;
        };

        if (!response.ok || data.error) {
          throw new Error(data.error ?? "Unable to summarize notes right now.");
        }

        updated += data.updated ?? 0;
        total = data.total ?? total;

        if (!data.hasMore || data.nextCursor == null) {
          break;
        }

        cursor = data.nextCursor;
      }

      notify({
        title: "Notes summarized",
        description: `${updated} of ${total} notes were updated with summaries.`,
        tone: "success",
      });

      startTransition(() => {
        router.refresh();
      });
    } catch (error) {
      notify({
        title: "Summary failed",
        description:
          error instanceof Error
            ? error.message
            : "Unable to summarize notes right now.",
        tone: "error",
      });
    } finally {
      setIsSummarizing(false);
    }
  }

  return (
    <>
      <div className="flex min-h-screen flex-col gap-6 p-4 lg:p-6 xl:flex-row">
        <Sidebar user={user} currentStatus={status} />

        <main className="flex-1">
          <div className="rounded-[36px] border border-white/70 bg-white/60 p-5 shadow-[0_30px_120px_rgba(15,23,42,0.08)] backdrop-blur lg:p-8">
            <section className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">
                  {copy.eyebrow}
                </p>
                <h2 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                  {copy.title}
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                  {copy.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  variant="secondary"
                  onClick={() => setImportantOnly((value) => !value)}
                >
                  {importantOnly ? "Show all notes" : "Filter important"}
                </Button>
                {status === "active" ? (
                  <Button
                    variant="secondary"
                    onClick={handleSummarizeAll}
                    icon={<SparkIcon className="size-4" />}
                    disabled={isSummarizing}
                  >
                    {isSummarizing ? "Summarizing..." : "Auto summarize all"}
                  </Button>
                ) : null}
                {status === "active" ? (
                  <Button
                    onClick={() => setIsModalOpen(true)}
                    icon={<PlusIcon className="size-4" />}
                  >
                    Quick create
                  </Button>
                ) : null}
              </div>
            </section>

            <section className="mt-8 grid gap-4 lg:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr]">
              <div className="rounded-[28px] border border-white/70 bg-white/85 p-4 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
                <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <SearchIcon className="size-4 text-slate-400" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="border-0 bg-transparent p-0 shadow-none focus:ring-0"
                    placeholder="Search notes, ideas, or task details"
                  />
                </label>
              </div>
              <div className="rounded-[28px] border border-white/70 bg-white/85 p-4 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  <span>Category</span>
                  <select
                    value={category}
                    onChange={(event) =>
                      setCategory(
                        event.target.value as "all" | NoteRecord["category"],
                      )
                    }
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-200/70"
                  >
                    <option value="all">All categories</option>
                    {NOTE_CATEGORIES.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <StatsCard
                label="Total notes"
                value={String(notes.length).padStart(2, "0")}
                caption="Everything in your workspace."
              />
              <StatsCard
                label="Important"
                value={String(importantCount).padStart(2, "0")}
                caption="Priority notes you pinned."
              />
            </section>

            <section className="mt-8 grid gap-6 2xl:grid-cols-[minmax(0,1.2fr)_420px]">
              <div>
                <div className="mb-4">
                  <h3 className="text-2xl font-semibold text-slate-950">
                    All notes
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {filteredNotes.length} result
                    {filteredNotes.length === 1 ? "" : "s"} in view
                  </p>
                </div>

                {filteredNotes.length ? (
                  <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
                    {filteredNotes.map((note) => (
                      <NoteCard key={note.id} note={note} />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title={copy.emptyTitle}
                    description={copy.emptyDescription}
                  />
                )}
              </div>

              <RecentNotes notes={notes.slice(0, 4)} />
            </section>
          </div>
        </main>
      </div>

      {status === "active" ? (
        <Modal
          open={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Quick create"
          description="Add a new note without leaving the dashboard."
        >
          <NoteForm
            mode="create"
            compact
            onSuccess={() => setIsModalOpen(false)}
          />
        </Modal>
      ) : null}
    </>
  );
}
