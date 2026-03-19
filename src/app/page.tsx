import Link from "next/link";
import { ArrowRight, Building2, Eye, LayoutTemplate, SearchCheck } from "lucide-react";
import { Navbar } from "@/components/shared/navbar";

const features = [
  {
    title: "Brand once, publish everywhere",
    description: "Customize colors, logo, banner imagery, and culture content for every tenant.",
    icon: LayoutTemplate
  },
  {
    title: "Candidate-friendly discovery",
    description: "Serve searchable, SEO-friendly careers pages with clean filtering and mobile polish.",
    icon: SearchCheck
  },
  {
    title: "Preview before going live",
    description: "Recruiters can iterate safely with draft mode, previews, and lightweight analytics.",
    icon: Eye
  }
];

export default function HomePage() {
  return (
    <main className="min-h-screen px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <Navbar
          brand="Careers Page Builder"
          eyebrow="Multi-tenant SaaS"
          actions={
            <div className="flex items-center gap-3">
              <Link
                href="/recruiter/login"
                className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-white"
              >
                Recruiter Login
              </Link>
              <Link
                href="/acme/careers"
                className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Demo Careers Page
              </Link>
            </div>
          }
        />

        <section className="glass-panel overflow-hidden">
          <div className="grid gap-8 px-6 py-8 sm:px-8 sm:py-10 lg:grid-cols-[1.1fr_0.9fr] lg:px-12 lg:py-14">
            <div className="space-y-6">
              <div className="inline-flex items-center rounded-full border border-brand/20 bg-brand/10 px-4 py-2 text-sm font-medium text-brand">
                Production-minded hiring pages for growing teams
              </div>
              <h1 className="max-w-3xl text-5xl leading-none text-slate-950 sm:text-6xl">
                Build polished careers pages that feel like your product, not a template.
              </h1>
              <p className="max-w-2xl text-lg text-slate-600">
                This app gives each company its own tenant, recruiter workspace, branded public
                page, and job publishing workflow with clean architecture under the hood.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  href="/recruiter"
                  className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
                >
                  Open Recruiter Builder
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/acme/careers"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-slate-400"
                >
                  Browse Demo Jobs
                </Link>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 p-6 text-white shadow-panel">
              <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-brand/35 via-white/10 to-accent/35 blur-3xl" />
              <div className="relative space-y-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
                    <Building2 className="h-6 w-6 text-amber-300" />
                  </div>
                  <div>
                    <p className="text-sm uppercase tracking-[0.3em] text-white/50">Tenant</p>
                    <p className="text-xl font-semibold">Acme Labs</p>
                  </div>
                </div>
                <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
                  <p className="text-sm text-white/60">Recruiter dashboard includes</p>
                  <ul className="mt-4 space-y-3 text-sm text-white/85">
                    <li>Branding controls with logo, banner, colors, and video</li>
                    <li>Section builder with add, remove, reorder, and preview</li>
                    <li>Job creation and editing with publish controls</li>
                    <li>SEO-friendly careers pages and basic page-view analytics</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-3">
          {features.map((feature) => (
            <article key={feature.title} className="glass-panel p-6">
              <feature.icon className="h-6 w-6 text-brand" />
              <h2 className="mt-5 text-2xl text-slate-950">{feature.title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{feature.description}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}

