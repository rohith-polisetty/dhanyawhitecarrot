import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlayCircle } from "lucide-react";
import { JobFilters } from "@/components/careers/job-filters";
import { JobCard } from "@/components/careers/job-card";
import { PageViewTracker } from "@/components/careers/page-view-tracker";
import { SectionRenderer } from "@/components/careers/section-renderer";
import { Navbar } from "@/components/shared/navbar";
import { getPublicCareersPage } from "@/lib/data/public";
import { getYouTubeEmbedUrl } from "@/lib/utils";
import { publicJobFiltersSchema } from "@/lib/validation";

type CareersPageProps = {
  params: Promise<{
    companySlug: string;
  }>;
  searchParams: Promise<{
    q?: string;
    location?: string;
    type?: string;
  }>;
};

export async function generateMetadata({ params }: CareersPageProps): Promise<Metadata> {
  const { companySlug } = await params;
  const data = await getPublicCareersPage(companySlug, {});

  if (!data) {
    return {
      title: "Careers Page Not Found"
    };
  }

  return {
    title: `${data.company.name} Careers`,
    description:
      data.company.tagline ||
      data.company.about ||
      `Explore open roles and team culture at ${data.company.name}.`
  };
}

export default async function CareersPage({ params, searchParams }: CareersPageProps) {
  const { companySlug } = await params;
  const rawFilters = await searchParams;
  const parsedFilters = publicJobFiltersSchema.safeParse(rawFilters);
  const filters = parsedFilters.success ? parsedFilters.data : {};
  const data = await getPublicCareersPage(companySlug, filters);

  if (!data) {
    notFound();
  }

  const embedUrl = getYouTubeEmbedUrl(data.company.cultureVideoUrl);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: data.company.name,
    description: data.company.about ?? data.company.tagline ?? undefined,
    url: `/${data.company.slug}/careers`,
    jobPosting: data.jobs.map((job) => ({
      "@type": "JobPosting",
      title: job.title,
      description: job.description,
      employmentType: job.type,
      jobLocationType: job.location.toLowerCase().includes("remote") ? "TELECOMMUTE" : undefined
    }))
  };

  return (
    <main className="min-h-screen px-4 py-5 sm:px-6 lg:px-8">
      <PageViewTracker companySlug={data.company.slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <Navbar
          brand={`${data.company.name} Careers`}
          eyebrow="Candidate Experience"
          actions={
            <Link
              href="#jobs"
              className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              Browse roles
            </Link>
          }
        />

        <header
          className="overflow-hidden rounded-[2rem] px-6 py-10 text-white sm:px-8 sm:py-14"
          style={{
            background:
              data.company.brandingConfig.bannerUrl
                ? `linear-gradient(120deg, ${data.company.brandingConfig.primaryColor}d9, ${data.company.brandingConfig.secondaryColor}d9), url(${data.company.brandingConfig.bannerUrl}) center/cover`
                : `linear-gradient(120deg, ${data.company.brandingConfig.primaryColor}, ${data.company.brandingConfig.secondaryColor})`
          }}
        >
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/70">
              {data.company.slug}
            </p>
            <h1 className="mt-4 text-5xl leading-none sm:text-6xl">{data.company.name}</h1>
            {data.company.tagline ? <p className="mt-5 text-xl text-white/85">{data.company.tagline}</p> : null}
            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/80">
              {data.company.about ?? "Explore the team, culture, and open positions."}
            </p>
          </div>
        </header>

        <section className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          <article className="glass-panel p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
              About the team
            </p>
            <h2 className="mt-2 text-3xl text-slate-950">Why people join and stay</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              {data.company.about ?? "This team cares about building thoughtful products and a strong candidate experience."}
            </p>
          </article>

          <article className="glass-panel p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
              Culture highlight
            </p>
            <h2 className="mt-2 text-3xl text-slate-950">See the team in motion</h2>
            {embedUrl ? (
              <div className="mt-5 aspect-video overflow-hidden rounded-[1.5rem]">
                <iframe
                  src={embedUrl}
                  title={`${data.company.name} culture video`}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="mt-5 rounded-[1.5rem] border border-slate-200 bg-[linear-gradient(135deg,#ffffff_0%,#f5ede4_100%)] p-8">
                <PlayCircle className="h-10 w-10 text-brand" />
                <p className="mt-4 text-sm leading-7 text-slate-600">
                  Add a culture video in the recruiter dashboard to make this section more vivid.
                </p>
              </div>
            )}
          </article>
        </section>

        {data.sections.length > 0 ? (
          <SectionRenderer
            sections={data.sections}
            accentColor={data.company.brandingConfig.secondaryColor}
          />
        ) : null}

        <section id="jobs" className="glass-panel p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                Open roles
              </p>
              <h2 className="mt-2 text-4xl text-slate-950">Find your next role</h2>
            </div>
            <span className="rounded-full bg-brand/10 px-4 py-2 text-sm font-semibold text-brand">
              {data.jobs.length} matching roles
            </span>
          </div>

          <div className="mt-5">
            <JobFilters locations={data.locations} jobTypes={data.jobTypes} />
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {data.jobs.length > 0 ? (
              data.jobs.map((job) => <JobCard key={job.id} job={job} />)
            ) : (
              <div className="rounded-[1.5rem] border border-dashed border-slate-300 px-6 py-10 text-center text-sm text-slate-500 md:col-span-2">
                No roles matched those filters. Try a different title, location, or job type.
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
