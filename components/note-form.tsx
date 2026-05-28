"use client";

import { useRouter } from "next/navigation";
import { startTransition, useMemo, useState, useTransition } from "react";

import { SparkIcon } from "@/components/icons";
import { useToast } from "@/components/providers/toast-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  DEFAULT_CATEGORY,
  DEFAULT_COLOR_TAG,
  COLOR_TAGS,
  NOTE_CATEGORIES,
  type ColorTag,
  type NoteCategory,
} from "@/lib/constants";
import type { NoteRecord } from "@/lib/data/notes";
import { cn } from "@/lib/utils";
import { noteSchema } from "@/lib/validations/note";

type NoteFormProps = {
  mode: "create" | "edit";
  note?: NoteRecord;
  compact?: boolean;
  onSuccess?: () => void;
};

type FormState = {
  title: string;
  content: string;
  summary: string;
  isImportant: boolean;
  colorTag: ColorTag;
  category: NoteCategory;
};

type AiSuggestion = {
  title: string;
  content: string;
  summary: string;
};

type CategorySuggestion = {
  category: "work" | "personal" | "ideas" | "tasks";
  confidence: number;
};

export function NoteForm({
  mode,
  note,
  compact = false,
  onSuccess,
}: NoteFormProps) {
  const router = useRouter();
  const { notify } = useToast();
  const [isPending, startSubmitTransition] = useTransition();
  const [isAiPending, startAiTransition] = useTransition();
  const [isCategoryPending, startCategoryTransition] = useTransition();
  const [values, setValues] = useState<FormState>({
    title: note?.title ?? "",
    content: note?.content ?? "",
    summary: note?.summary ?? "",
    isImportant: note?.isImportant ?? false,
    colorTag: (note?.colorTag as ColorTag | undefined) ?? DEFAULT_COLOR_TAG,
    category: (note?.category as NoteCategory | undefined) ?? DEFAULT_CATEGORY,
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormState, string>>
  >({});
  const [aiSuggestion, setAiSuggestion] = useState<AiSuggestion | null>(null);
  const [categorySuggestion, setCategorySuggestion] =
    useState<CategorySuggestion | null>(null);

  const payload = useMemo(
    () => ({
      title: values.title,
      content: values.content,
      summary: values.summary,
      isImportant: values.isImportant,
      colorTag: values.colorTag,
      category: values.category,
    }),
    [values],
  );

  function applyAiSuggestion() {
    if (!aiSuggestion) {
      return;
    }

    setValues((current) => ({
      ...current,
      title: aiSuggestion.title,
      content: aiSuggestion.content,
      summary: aiSuggestion.summary,
    }));
    setAiSuggestion(null);

    notify({
      title: "AI suggestions applied",
      description: "Review the updated draft, then save when it looks right.",
      tone: "success",
    });
  }

  function applyCategorySuggestion() {
    if (!categorySuggestion) {
      return;
    }

    setValues((current) => ({
      ...current,
      category: categorySuggestion.category,
    }));
    setCategorySuggestion(null);

    notify({
      title: "Category applied",
      description: `Note categorized as "${categorySuggestion.category}" based on AI analysis.`,
      tone: "success",
    });
  }

  async function handleCategorize() {
    startCategoryTransition(async () => {
      try {
        const response = await fetch("/api/ai/note-categorize", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: values.title,
            content: values.content,
          }),
        });

        const data = (await response.json()) as {
          error?: string;
          suggestion?: CategorySuggestion;
        };

        if (!response.ok || !data.suggestion) {
          throw new Error(data.error ?? "Unable to categorize note.");
        }

        setCategorySuggestion(data.suggestion);

        notify({
          title: "Category suggestion ready",
          description: `Suggested: ${data.suggestion.category} (${Math.round(data.suggestion.confidence * 100)}% confidence)`,
          tone: "success",
        });
      } catch (error) {
        notify({
          title: "Categorization unavailable",
          description:
            error instanceof Error
              ? error.message
              : "Unable to categorize note right now.",
          tone: "error",
        });
      }
    });
  }

  async function handleAiAssist() {
    startAiTransition(async () => {
      try {
        const response = await fetch("/api/ai/note-assist", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: values.title,
            content: values.content,
          }),
        });

        const data = (await response.json()) as {
          error?: string;
          suggestion?: AiSuggestion;
        };

        if (!response.ok || !data.suggestion) {
          throw new Error(data.error ?? "Unable to generate AI suggestions.");
        }

        setAiSuggestion(data.suggestion);

        notify({
          title: "AI draft ready",
          description:
            "Review the refined title, content, and summary before applying.",
          tone: "success",
        });
      } catch (error) {
        notify({
          title: "AI assist unavailable",
          description:
            error instanceof Error
              ? error.message
              : "Unable to generate AI suggestions right now.",
          tone: "error",
        });
      }
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = noteSchema.safeParse(payload);

    if (!result.success) {
      const nextErrors: Partial<Record<keyof FormState, string>> = {};

      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof FormState;
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }

      setErrors(nextErrors);
      notify({
        title: "Please review the form",
        description: "A few fields need attention before we can save the note.",
        tone: "error",
      });
      return;
    }

    setErrors({});

    startSubmitTransition(async () => {
      try {
        const response = await fetch(
          mode === "create" ? "/api/notes" : `/api/notes/${note?.id}`,
          {
            method: mode === "create" ? "POST" : "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(result.data),
          },
        );

        const data = (await response.json()) as {
          note?: NoteRecord;
          error?: string;
        };

        if (!response.ok || !data.note) {
          throw new Error(data.error ?? "Unable to save note.");
        }

        const savedNote = data.note;

        notify({
          title: mode === "create" ? "Note created" : "Changes saved",
          description:
            mode === "create"
              ? "Your note is now in the workspace."
              : "Your note has been updated successfully.",
          tone: "success",
        });

        if (onSuccess) {
          onSuccess();
        }

        startTransition(() => {
          router.refresh();
          router.push(`/notes/${savedNote.id}`);
        });
      } catch (error) {
        notify({
          title: "Something went wrong",
          description:
            error instanceof Error
              ? error.message
              : "Unable to save this note.",
          tone: "error",
        });
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "rounded-[32px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)]",
        compact && "border-0 bg-transparent p-0 shadow-none",
      )}
    >
      {!compact ? (
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
            Note editor
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-slate-950">
            {mode === "create" ? "Create note" : "Edit note"}
          </h1>
          <p className="mt-2 text-sm leading-7 text-slate-600">
            {mode === "create"
              ? "Capture an idea, task, or meeting detail with a clean structure."
              : "Refine your note and keep the details current."}
          </p>
        </div>
      ) : null}

      <div className="grid gap-5">
        <div className="rounded-[24px] border border-sky-100 bg-sky-50/70 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                AI note assistant
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Generate a sharper title, cleaner content, and a short summary
                from your draft.
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={handleAiAssist}
              disabled={
                isPending || isAiPending || values.content.trim().length < 12
              }
              icon={<SparkIcon className="size-4" />}
            >
              {isAiPending ? "Generating..." : "Improve with AI"}
            </Button>
          </div>

          {aiSuggestion ? (
            <div className="mt-4 rounded-[20px] border border-sky-100 bg-white/90 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">
                Suggested summary
              </p>
              <p className="mt-2 text-sm leading-7 text-slate-700">
                {aiSuggestion.summary}
              </p>
              <div className="mt-4 grid gap-3 rounded-[18px] bg-slate-50 p-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Suggested title
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {aiSuggestion.title}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Improved draft
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-7 text-slate-700">
                    {aiSuggestion.content}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button type="button" onClick={applyAiSuggestion}>
                  Apply AI suggestions
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setAiSuggestion(null)}
                >
                  Dismiss
                </Button>
              </div>
            </div>
          ) : null}
        </div>

        <label className="grid gap-2">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-slate-800">Title</span>
            <span className="text-xs text-slate-400">
              {values.title.length}/80
            </span>
          </div>
          <Input
            value={values.title}
            maxLength={80}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                title: event.target.value,
              }))
            }
            placeholder="Sprint kickoff highlights"
          />
          {errors.title ? (
            <p className="text-sm text-rose-500">{errors.title}</p>
          ) : null}
        </label>

        <label className="grid gap-2">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-slate-800">
              Content
            </span>
            <span className="text-xs text-slate-400">
              {values.content.length}/2000
            </span>
          </div>
          <Textarea
            value={values.content}
            maxLength={2000}
            rows={compact ? 6 : 10}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                content: event.target.value,
              }))
            }
            placeholder="Capture your note, checklist, or next steps here..."
          />
          {errors.content ? (
            <p className="text-sm text-rose-500">{errors.content}</p>
          ) : null}
        </label>

        <div className="grid gap-2">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-slate-800">
              Category
            </span>
            <Button
              type="button"
              variant="ghost"
              onClick={handleCategorize}
              disabled={
                isPending ||
                isCategoryPending ||
                values.content.trim().length < 12
              }
            >
              {isCategoryPending ? "Analyzing..." : "AI Suggest"}
            </Button>
          </div>

          {categorySuggestion ? (
            <div className="mb-3 rounded-[16px] border border-emerald-100 bg-emerald-50/70 p-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
                    Suggested category
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {categorySuggestion.category}
                  </p>
                  <p className="mt-1 text-xs text-emerald-600">
                    {Math.round(categorySuggestion.confidence * 100)}%
                    confidence
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={applyCategorySuggestion}
                  >
                    Apply
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setCategorySuggestion(null)}
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-3">
            {NOTE_CATEGORIES.map((category) => (
              <button
                key={category.value}
                type="button"
                onClick={() =>
                  setValues((current) => ({
                    ...current,
                    category: category.value,
                  }))
                }
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition",
                  values.category === category.value
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300",
                )}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-2">
          <span className="text-sm font-semibold text-slate-800">
            Color tag
          </span>
          <div className="flex flex-wrap gap-3">
            {COLOR_TAGS.map((tag) => (
              <button
                key={tag.value}
                type="button"
                onClick={() =>
                  setValues((current) => ({ ...current, colorTag: tag.value }))
                }
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition",
                  values.colorTag === tag.value
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300",
                )}
              >
                <span className={`size-2.5 rounded-full ${tag.dotClass}`} />
                {tag.label}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
          <input
            type="checkbox"
            checked={values.isImportant}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                isImportant: event.target.checked,
              }))
            }
            className="size-4 rounded border-slate-300"
          />
          <span className="text-sm font-medium text-slate-700">
            Mark as important
          </span>
        </label>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending
            ? mode === "create"
              ? "Creating..."
              : "Saving..."
            : mode === "create"
              ? "Create note"
              : "Save changes"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.push(note ? `/notes/${note.id}` : "/")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
