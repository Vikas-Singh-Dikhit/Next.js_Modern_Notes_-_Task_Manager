import Link from "next/link";

import { ArchiveIcon, DocumentIcon, FolderIcon, SparkIcon, TrashIcon } from "@/components/icons";
import { LogoutButton } from "@/components/logout-button";
import { NOTE_CATEGORIES, type NoteStatus } from "@/lib/constants";
import type { AuthUser } from "@/lib/auth";

type SidebarProps = {
  user: AuthUser;
  currentStatus: NoteStatus;
};

function navClasses(isActive: boolean) {
  return isActive
    ? "flex items-center gap-3 rounded-2xl bg-slate-100 px-4 py-3 text-sm font-medium text-slate-900"
    : "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-50 hover:text-slate-900";
}

export function Sidebar({ user, currentStatus }: SidebarProps) {
  return (
    <aside className="flex w-full flex-col gap-8 rounded-[32px] border border-white/70 bg-white/80 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur xl:w-[280px]">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
          QuickNotes
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
          Your calm workspace for notes and tasks
        </h1>
        <p className="mt-4 text-sm leading-6 text-slate-600">
          Signed in as <span className="font-semibold text-slate-900">{user.name}</span>
        </p>
      </div>

      <Link
        href="/notes/new"
        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold !text-white transition hover:-translate-y-0.5 hover:bg-slate-800"
      >
        Create note
      </Link>

      <nav className="space-y-3">
        <Link href="/" className={navClasses(currentStatus === "active")}>
          <DocumentIcon className="size-4" />
          Active notes
        </Link>
        <Link href="/archive" className={navClasses(currentStatus === "archived")}>
          <ArchiveIcon className="size-4" />
          Archive
        </Link>
        <Link href="/trash" className={navClasses(currentStatus === "trashed")}>
          <TrashIcon className="size-4" />
          Trash
        </Link>
      </nav>

      <div className="rounded-[28px] bg-[linear-gradient(180deg,#f8fafc_0%,#eef2ff_100%)] p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <FolderIcon className="size-4" />
          Categories
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {NOTE_CATEGORIES.map((category) => (
            <span
              key={category.value}
              className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm"
            >
              {category.label}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-auto rounded-[28px] bg-[linear-gradient(180deg,#f8fafc_0%,#eef2ff_100%)] p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <SparkIcon className="size-4" />
          Built for clarity
        </div>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Capture ideas, organize them by category, and move finished work into archive instead of losing it.
        </p>
        <LogoutButton className="mt-4 w-full justify-center" />
      </div>
    </aside>
  );
}
