"use client";

import { useRouter } from "next/navigation";
import { startTransition, useTransition } from "react";

import { ArchiveIcon, EditIcon, RestoreIcon, StarIcon, TrashIcon } from "@/components/icons";
import { useToast } from "@/components/providers/toast-provider";
import { Button } from "@/components/ui/button";
import type { NoteStatus } from "@/lib/constants";

type NoteActionsProps = {
  id: string;
  isImportant: boolean;
  status: NoteStatus;
};

const STATUS_ROUTE: Record<NoteStatus, string> = {
  active: "/",
  archived: "/archive",
  trashed: "/trash",
};

export function NoteActions({ id, isImportant, status }: NoteActionsProps) {
  const router = useRouter();
  const { notify } = useToast();
  const [isPending, startActionTransition] = useTransition();

  function refreshAndNavigate(url?: string) {
    startTransition(() => {
      router.refresh();
      if (url) {
        router.push(url);
      }
    });
  }

  async function updateStatus(nextStatus: NoteStatus, toneTitle: string, description: string) {
    startActionTransition(async () => {
      try {
        const response = await fetch(`/api/notes/${id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: nextStatus }),
        });

        const data = (await response.json()) as { error?: string };

        if (!response.ok) {
          throw new Error(data.error ?? "Unable to update note.");
        }

        notify({
          title: toneTitle,
          description,
          tone: "success",
        });
        refreshAndNavigate(nextStatus === "active" ? `/notes/${id}` : STATUS_ROUTE[nextStatus]);
      } catch (error) {
        notify({
          title: "Update failed",
          description:
            error instanceof Error ? error.message : "Unable to update note.",
          tone: "error",
        });
      }
    });
  }

  async function handleDeletePermanently() {
    const confirmed = window.confirm("Delete this note permanently?");

    if (!confirmed) {
      return;
    }

    startActionTransition(async () => {
      try {
        const response = await fetch(`/api/notes/${id}`, {
          method: "DELETE",
        });

        const data = (await response.json()) as { error?: string };

        if (!response.ok) {
          throw new Error(data.error ?? "Unable to delete note.");
        }

        notify({
          title: "Note deleted permanently",
          description: "The note has been removed from your workspace for good.",
          tone: "success",
        });
        refreshAndNavigate("/trash");
      } catch (error) {
        notify({
          title: "Delete failed",
          description:
            error instanceof Error ? error.message : "Unable to delete note.",
          tone: "error",
        });
      }
    });
  }

  async function handleToggleImportant() {
    startActionTransition(async () => {
      try {
        const response = await fetch(`/api/notes/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ isImportant: !isImportant }),
        });

        const data = (await response.json()) as { error?: string };

        if (!response.ok) {
          throw new Error(data.error ?? "Unable to update importance.");
        }

        notify({
          title: !isImportant ? "Pinned as important" : "Removed from important",
          description: "Your dashboard has been refreshed with the latest status.",
          tone: "success",
        });
        refreshAndNavigate();
      } catch (error) {
        notify({
          title: "Update failed",
          description:
            error instanceof Error ? error.message : "Unable to update note.",
          tone: "error",
        });
      }
    });
  }

  return (
    <div className="flex flex-wrap gap-3">
      {status !== "trashed" ? (
        <Button
          variant="secondary"
          onClick={() => router.push(`/notes/${id}/edit`)}
          icon={<EditIcon className="size-4" />}
        >
          Edit
        </Button>
      ) : null}

      {status !== "trashed" ? (
        <Button
          variant="secondary"
          onClick={handleToggleImportant}
          disabled={isPending}
          icon={<StarIcon className="size-4" />}
        >
          {isImportant ? "Unmark important" : "Mark important"}
        </Button>
      ) : null}

      {status === "active" ? (
        <Button
          variant="secondary"
          onClick={() =>
            updateStatus(
              "archived",
              "Moved to archive",
              "The note is now out of your active workspace."
            )
          }
          disabled={isPending}
          icon={<ArchiveIcon className="size-4" />}
        >
          Archive
        </Button>
      ) : null}

      {status !== "trashed" ? (
        <Button
          variant="danger"
          onClick={() =>
            updateStatus("trashed", "Moved to trash", "You can restore this note later from trash.")
          }
          disabled={isPending}
          icon={<TrashIcon className="size-4" />}
        >
          Move to trash
        </Button>
      ) : null}

      {status === "archived" || status === "trashed" ? (
        <Button
          variant="secondary"
          onClick={() =>
            updateStatus("active", "Restored to active", "The note is back in your main workspace.")
          }
          disabled={isPending}
          icon={<RestoreIcon className="size-4" />}
        >
          Restore
        </Button>
      ) : null}

      {status === "trashed" ? (
        <Button
          variant="danger"
          onClick={handleDeletePermanently}
          disabled={isPending}
          icon={<TrashIcon className="size-4" />}
        >
          Delete permanently
        </Button>
      ) : null}
    </div>
  );
}
