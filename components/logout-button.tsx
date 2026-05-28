"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { useToast } from "@/components/providers/toast-provider";
import { Button } from "@/components/ui/button";

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();
  const { notify } = useToast();
  const [isPending, startTransition] = useTransition();

  function handleLogout() {
    startTransition(async () => {
      try {
        const response = await fetch("/api/auth/logout", { method: "POST" });

        if (!response.ok) {
          throw new Error("Unable to log out right now.");
        }

        notify({
          title: "Signed out",
          description: "Your session has been closed safely.",
          tone: "success",
        });

        router.refresh();
        router.push("/login");
      } catch (error) {
        notify({
          title: "Logout failed",
          description:
            error instanceof Error ? error.message : "Unable to log out right now.",
          tone: "error",
        });
      }
    });
  }

  return (
    <Button
      type="button"
      variant="secondary"
      className={className}
      onClick={handleLogout}
      disabled={isPending}
    >
      {isPending ? "Signing out..." : "Sign out"}
    </Button>
  );
}
