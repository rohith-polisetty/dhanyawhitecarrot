"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("recruiter@acme.dev");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    startTransition(async () => {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password
        })
      });

      const payload = (await response.json()) as { error?: string; companySlug?: string };

      if (!response.ok) {
        setError(payload.error ?? "Unable to log in.");
        return;
      }

      router.push("/recruiter");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="glass-panel w-full max-w-md p-6 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
        Recruiter Access
      </p>
      <h1 className="mt-3 text-4xl text-slate-950">Sign in to your workspace</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        Demo credentials are prefilled so you can explore the builder right away.
      </p>

      <div className="mt-8 space-y-4">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="field-shell w-full"
            autoComplete="email"
            suppressHydrationWarning
            required
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="field-shell w-full"
            autoComplete="current-password"
            suppressHydrationWarning
            required
          />
        </label>
      </div>

      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

      <button
        type="submit"
        disabled={isPending}
        className="mt-6 w-full rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-70"
        suppressHydrationWarning
      >
        {isPending ? "Signing in..." : "Sign In"}
      </button>
    </form>
  );
}
