import { DashboardShell } from "@/components/dashboard-shell";
import { SetupNotice } from "@/components/setup-notice";
import { requireCurrentUser } from "@/lib/auth";
import { getAllNotes } from "@/lib/data/notes";
import { isMongoConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  if (!isMongoConfigured()) {
    return (
      <main className="min-h-screen bg-[#f5f7fb] p-4 lg:p-6">
        <div className="mx-auto max-w-5xl">
          <SetupNotice />
        </div>
      </main>
    );
  }

  const user = await requireCurrentUser();
  const notes = await getAllNotes(user.id, { status: "active" });
  return <DashboardShell notes={notes} user={user} status="active" />;
}
