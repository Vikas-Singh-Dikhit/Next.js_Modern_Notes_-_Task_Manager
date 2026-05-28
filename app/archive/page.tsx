import { DashboardShell } from "@/components/dashboard-shell";
import { requireCurrentUser } from "@/lib/auth";
import { getAllNotes } from "@/lib/data/notes";

export const dynamic = "force-dynamic";

export default async function ArchivePage() {
  const user = await requireCurrentUser();
  const notes = await getAllNotes(user.id, { status: "archived" });

  return <DashboardShell notes={notes} user={user} status="archived" />;
}
