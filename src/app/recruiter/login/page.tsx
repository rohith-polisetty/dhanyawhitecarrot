import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/components/recruiter/login-form";

export default function RecruiterLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="glass-panel hidden p-10 lg:block">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
            What you can do here
          </p>
          <h2 className="mt-4 text-5xl leading-none text-slate-950">
            Shape a branded careers experience without touching production code.
          </h2>
          <ul className="mt-8 space-y-4 text-sm leading-7 text-slate-600">
            <li>Update logo, banner imagery, colors, and culture video</li>
            <li>Edit About Us, Life at Company, and custom story sections</li>
            <li>Create jobs, filter them publicly, and preview before publishing</li>
          </ul>
          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-slate-700 transition hover:text-slate-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </section>

        <div className="flex items-center justify-center">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
