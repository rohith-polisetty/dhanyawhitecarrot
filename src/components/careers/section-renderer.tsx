import Link from "next/link";
import type { PublicCareersData } from "@/types/domain";

type SectionRendererProps = {
  sections: PublicCareersData["sections"];
  accentColor: string;
};

export function SectionRenderer({ sections, accentColor }: SectionRendererProps) {
  return (
    <div className="grid gap-5">
      {sections.map((section, index) => (
        <section
          key={section.id}
          className="glass-panel overflow-hidden"
          aria-labelledby={`section-${section.id}`}
        >
          <div className="grid gap-0 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="min-h-full bg-slate-950 p-6 text-white sm:p-8">
              <p className="text-xs uppercase tracking-[0.28em] text-white/55">
                Section {index + 1}
              </p>
              <h2 id={`section-${section.id}`} className="mt-4 text-3xl">
                {section.title}
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-white/75">
                {section.content.body}
              </p>
              {section.content.ctaLabel && section.content.ctaHref ? (
                <Link
                  href={section.content.ctaHref}
                  className="mt-6 inline-flex rounded-full px-5 py-3 text-sm font-semibold text-slate-950"
                  style={{ backgroundColor: accentColor }}
                >
                  {section.content.ctaLabel}
                </Link>
              ) : null}
            </div>
            <div className="bg-white p-6 sm:p-8">
              <div className="flex h-full min-h-[220px] items-end rounded-[1.75rem] border border-slate-200 bg-[linear-gradient(135deg,#ffffff_0%,#f5ede4_100%)] p-6">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                    Candidate Experience
                  </p>
                  <p className="mt-3 max-w-md text-base leading-7 text-slate-600">
                    Use these blocks to tell your company story, highlight working norms, and
                    guide candidates from curiosity to application.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

