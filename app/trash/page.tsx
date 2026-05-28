import { DashboardShell } from "@/components/dashboard-shell";
import { requireCurrentUser } from "@/lib/auth";
import { getAllNotes } from "@/lib/data/notes";

export const dynamic = "force-dynamic";

export default async function TrashPage() {
  const user = await requireCurrentUser();
  const notes = await getAllNotes(user.id, { status: "trashed" });

  return <DashboardShell notes={notes} user={user} status="trashed" />;
}
