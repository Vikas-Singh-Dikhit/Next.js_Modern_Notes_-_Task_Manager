"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { useToast } from "@/components/providers/toast-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type AuthFormProps = {
  mode: "login" | "signup";
};

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { notify } = useToast();
  const [isPending, startTransition] = useTransition();
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
  });

  function updateValue(key: "name" | "email" | "password", value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      try {
        const response = await fetch(
          mode === "login" ? "/api/auth/login" : "/api/auth/signup",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(
              mode === "login"
                ? {
                    email: values.email,
                    password: values.password,
                  }
                : values,
            ),
          },
        );

        const data = (await response.json()) as { error?: string };

        if (!response.ok) {
          throw new Error(data.error ?? "Authentication failed.");
        }

        notify({
          title: mode === "login" ? "Welcome back" : "Account created",
          description:
            mode === "login"
              ? "Your notes are ready."
              : "Your workspace is ready to use.",
          tone: "success",
        });

        router.refresh();
        router.push("/");
      } catch (error) {
        notify({
          title: mode === "login" ? "Login failed" : "Signup failed",
          description:
            error instanceof Error ? error.message : "Authentication failed.",
          tone: "error",
        });
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[32px] border border-white/70 bg-white/90 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)]"
    >
      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">
        {mode === "login" ? "Sign in" : "Create account"}
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">
        {mode === "login"
          ? "Welcome back to QuickNotes"
          : "Start your private workspace"}
      </h1>
      <p className="mt-3 text-sm leading-7 text-slate-600">
        {mode === "login"
          ? "Access your notes, archived work, and saved ideas."
          : "Create an account to keep notes separated by user, category, and status."}
      </p>

      <div className="mt-8 grid gap-5">
        {mode === "signup" ? (
          <label className="grid gap-2">
            <span className="text-sm font-semibold text-slate-800">Name</span>
            <Input
              value={values.name}
              onChange={(event) => updateValue("name", event.target.value)}
              placeholder="Enter your name"
            />
          </label>
        ) : null}

        <label className="grid gap-2">
          <span className="text-sm font-semibold text-slate-800">Email</span>
          <Input
            type="email"
            value={values.email}
            onChange={(event) => updateValue("email", event.target.value)}
            placeholder="you@example.com"
          />
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-semibold text-slate-800">Password</span>
          <Input
            type="password"
            value={values.password}
            onChange={(event) => updateValue("password", event.target.value)}
            placeholder="Minimum 8 characters"
          />
        </label>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending
            ? mode === "login"
              ? "Signing in..."
              : "Creating account..."
            : mode === "login"
              ? "Sign in"
              : "Create account"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.push(mode === "login" ? "/signup" : "/login")}
        >
          {mode === "login" ? "Need an account?" : "Already have an account?"}
        </Button>
      </div>
    </form>
  );
}
