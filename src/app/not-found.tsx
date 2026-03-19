import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="glass-panel max-w-xl p-8 text-center">
        <p className="text-sm uppercase tracking-[0.24em] text-slate-500">404</p>
        <h1 className="mt-4 text-4xl text-slate-950">This page could not be found.</h1>
        <p className="mt-3 text-slate-600">
          The careers page may still be in draft mode or the URL may be incorrect.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Back Home
        </Link>
      </div>
    </main>
  );
}

