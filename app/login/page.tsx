import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth-form";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Login | QuickNotes",
  description: "Sign in to your QuickNotes workspace.",
};

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/");
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4 lg:p-6">
      <div className="w-full max-w-lg">
        <AuthForm mode="login" />
        <p className="mt-6 text-center text-sm text-slate-600">
          New here?{" "}
          <Link href="/signup" className="font-semibold text-slate-950">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}
