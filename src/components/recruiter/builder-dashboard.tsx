"use client";

import Link from "next/link";
import { JobType, SectionType } from "@prisma/client";
import { ArrowDown, ArrowUp, BarChart3, Eye, Globe, LogOut, Plus, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { JobCard } from "@/components/careers/job-card";
import { SectionRenderer } from "@/components/careers/section-renderer";
import { Navbar } from "@/components/shared/navbar";
import { formatJobType, getYouTubeEmbedUrl } from "@/lib/utils";
import type { RecruiterDashboardData } from "@/types/domain";

type BuilderDashboardProps = {
  initialData: RecruiterDashboardData;
  recruiterEmail: string;
};

type EditableSection = RecruiterDashboardData["sections"][number];
type EditableJob = RecruiterDashboardData["jobs"][number];

function makeSection(): EditableSection {
  return {
    id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    companyId: "",
    type: SectionType.CUSTOM,
    title: "New custom section",
    order: 999,
    isVisible: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    content: { body: "Add section content here.", ctaLabel: "", ctaHref: "" }
  };
}

function makeJob(companyId: string): EditableJob {
  return {
    id: `draft-job-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    companyId,
    title: "",
    location: "",
    type: JobType.FULL_TIME,
    description: "",
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date()
  };
}

function ensureSections(sections: RecruiterDashboardData["sections"]) {
  const ordered = [...sections].sort((a, b) => a.order - b.order);
  if (!ordered.some((section) => section.type === SectionType.ABOUT)) {
    ordered.unshift({
      ...makeSection(),
      type: SectionType.ABOUT,
      title: "About Us",
      order: 1,
      content: { body: "Tell candidates what your company does and why it matters." }
    });
  }

  if (!ordered.some((section) => section.type === SectionType.LIFE)) {
    ordered.splice(1, 0, {
      ...makeSection(),
      type: SectionType.LIFE,
      title: "Life at Company",
      order: 2,
      content: { body: "Describe how your team works, learns, and grows together." }
    });
  }

  return ordered.map((section, index) => ({ ...section, order: index + 1 }));
}

async function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Unable to read file."));
    reader.readAsDataURL(file);
  });
}

export function BuilderDashboard({ initialData, recruiterEmail }: BuilderDashboardProps) {
  const router = useRouter();
  const [company, setCompany] = useState({
    name: initialData.company.name,
    tagline: initialData.company.tagline ?? "",
    about: initialData.company.about ?? "",
    cultureVideoUrl: initialData.company.cultureVideoUrl ?? "",
    isPublished: initialData.company.isPublished,
    brandingConfig: {
      primaryColor: initialData.company.brandingConfig.primaryColor,
      secondaryColor: initialData.company.brandingConfig.secondaryColor,
      logoUrl: initialData.company.brandingConfig.logoUrl ?? "",
      bannerUrl: initialData.company.brandingConfig.bannerUrl ?? ""
    }
  });
  const [sections, setSections] = useState<EditableSection[]>(ensureSections(initialData.sections));
  const [jobs, setJobs] = useState<EditableJob[]>(initialData.jobs);
  const [draftJob, setDraftJob] = useState<EditableJob>(makeJob(initialData.company.id));
  const [tab, setTab] = useState<"editor" | "preview">("editor");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const publicUrl = `/${initialData.company.slug}/careers`;
  const embedUrl = getYouTubeEmbedUrl(company.cultureVideoUrl);

  function note(text: string) {
    setMessage(text);
    window.clearTimeout((window as Window & { __builderMsg?: number }).__builderMsg);
    (window as Window & { __builderMsg?: number }).__builderMsg = window.setTimeout(() => setMessage(""), 3000);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/recruiter/login");
    router.refresh();
  }

  function moveSection(index: number, direction: -1 | 1) {
    setSections((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= current.length) {
        return current;
      }
      [next[index], next[target]] = [next[target], next[index]];
      return next.map((section, position) => ({ ...section, order: position + 1 }));
    });
  }

  function updateSection(index: number, key: "title" | "body" | "ctaLabel" | "ctaHref" | "isVisible", value: string | boolean) {
    setSections((current) =>
      current.map((section, position) =>
        position !== index
          ? section
          : {
              ...section,
              ...(key === "title" ? { title: value as string } : {}),
              ...(key === "isVisible" ? { isVisible: value as boolean } : {}),
              ...(key === "body" || key === "ctaLabel" || key === "ctaHref"
                ? {
                    content: {
                      ...section.content,
                      ...(key === "body" ? { body: value as string } : {}),
                      ...(key === "ctaLabel" ? { ctaLabel: value as string } : {}),
                      ...(key === "ctaHref" ? { ctaHref: value as string } : {})
                    }
                  }
                : {})
            }
      )
    );
  }

  function saveCompany() {
    startTransition(async () => {
      const response = await fetch("/api/recruiter/company", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(company)
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        note(payload.error ?? "Unable to save company profile.");
        return;
      }
      note(company.isPublished ? "Company page published." : "Company draft saved.");
      router.refresh();
    });
  }

  function saveSections() {
    startTransition(async () => {
      const response = await fetch("/api/recruiter/sections", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sections: sections.map((section, index) => ({
            type: section.type,
            title: section.title,
            order: index + 1,
            isVisible: section.isVisible,
            content: section.content
          }))
        })
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        note(payload.error ?? "Unable to save sections.");
        return;
      }
      note("Sections saved.");
      router.refresh();
    });
  }

  function createJobRecord() {
    startTransition(async () => {
      const response = await fetch("/api/recruiter/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draftJob)
      });
      const payload = (await response.json()) as { error?: string; job?: EditableJob };
      if (!response.ok || !payload.job) {
        note(payload.error ?? "Unable to create job.");
        return;
      }
      setJobs((current) => [payload.job as EditableJob, ...current]);
      setDraftJob(makeJob(initialData.company.id));
      note("Job created.");
    });
  }

  function saveJobRecord(job: EditableJob) {
    startTransition(async () => {
      const response = await fetch(`/api/recruiter/jobs/${job.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(job)
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        note(payload.error ?? "Unable to save job.");
        return;
      }
      note(`Saved ${job.title}.`);
      router.refresh();
    });
  }

  function deleteJobRecord(jobId: string) {
    startTransition(async () => {
      const response = await fetch(`/api/recruiter/jobs/${jobId}`, { method: "DELETE" });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        note(payload.error ?? "Unable to delete job.");
        return;
      }
      setJobs((current) => current.filter((job) => job.id !== jobId));
      note("Job deleted.");
    });
  }

  async function handleImageUpload(
    event: React.ChangeEvent<HTMLInputElement>,
    field: "logoUrl" | "bannerUrl"
  ) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const result = await readFileAsDataUrl(file);
    setCompany((current) => ({
      ...current,
      brandingConfig: {
        ...current.brandingConfig,
        [field]: result
      }
    }));
    note(field === "logoUrl" ? "Logo attached to draft." : "Banner attached to draft.");
  }

  return (
    <main className="min-h-screen px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <Navbar
          brand={company.name}
          eyebrow="Recruiter Workspace"
          actions={
            <div className="flex flex-wrap gap-3">
              <Link href={publicUrl} target="_blank" className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700">
                <span className="inline-flex items-center gap-2"><Globe className="h-4 w-4" />View public page</span>
              </Link>
              <button type="button" onClick={handleLogout} className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white">
                <span className="inline-flex items-center gap-2"><LogOut className="h-4 w-4" />Log out</span>
              </button>
            </div>
          }
        />

        <section className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="grid gap-5">
            <div className="glass-panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Overview</p>
                  <h1 className="mt-2 text-4xl text-slate-950">Careers Page Builder</h1>
                  <p className="mt-2 text-sm text-slate-600">Signed in as {recruiterEmail}. Save changes, preview them, then publish when ready.</p>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setTab("editor")} className={`rounded-full px-4 py-2 text-sm font-medium ${tab === "editor" ? "bg-brand text-white" : "border border-slate-300 bg-white text-slate-700"}`}>Editor</button>
                  <button type="button" onClick={() => setTab("preview")} className={`rounded-full px-4 py-2 text-sm font-medium ${tab === "preview" ? "bg-brand text-white" : "border border-slate-300 bg-white text-slate-700"}`}>Preview</button>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <MetricCard label="Total views" value={String(initialData.analytics.totalViews)} icon={<BarChart3 className="h-5 w-5 text-brand" />} />
                <MetricCard label="Last 7 days" value={String(initialData.analytics.last7DaysViews)} icon={<Eye className="h-5 w-5 text-brand" />} />
                <MetricCard label="Status" value={company.isPublished ? "Published" : "Draft"} icon={<Globe className="h-5 w-5 text-brand" />} />
              </div>
            </div>

            {tab === "editor" ? (
              <>
                <div className="glass-panel p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Branding</p>
                      <h2 className="mt-2 text-3xl text-slate-950">Company profile</h2>
                    </div>
                    <button type="button" onClick={saveCompany} disabled={isPending} className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-70">
                      <span className="inline-flex items-center gap-2"><Save className="h-4 w-4" />Save company</span>
                    </button>
                  </div>

                  <div className="mt-6 grid gap-4 lg:grid-cols-2">
                    <Field label="Company name"><input value={company.name} onChange={(event) => setCompany((current) => ({ ...current, name: event.target.value }))} className="field-shell w-full" /></Field>
                    <Field label="Tagline"><input value={company.tagline} onChange={(event) => setCompany((current) => ({ ...current, tagline: event.target.value }))} className="field-shell w-full" /></Field>
                    <Field label="About summary" wide><textarea value={company.about} onChange={(event) => setCompany((current) => ({ ...current, about: event.target.value }))} className="field-shell min-h-[120px] w-full" /></Field>
                    <Field label="Culture video URL"><input value={company.cultureVideoUrl} onChange={(event) => setCompany((current) => ({ ...current, cultureVideoUrl: event.target.value }))} className="field-shell w-full" /></Field>
                    <Field label="Publishing mode">
                      <select value={company.isPublished ? "published" : "draft"} onChange={(event) => setCompany((current) => ({ ...current, isPublished: event.target.value === "published" }))} className="field-shell w-full">
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                      </select>
                    </Field>
                    <Field label="Primary color">
                      <div className="field-shell flex items-center gap-3">
                        <input type="color" value={company.brandingConfig.primaryColor} onChange={(event) => setCompany((current) => ({ ...current, brandingConfig: { ...current.brandingConfig, primaryColor: event.target.value } }))} className="h-10 w-12 rounded-xl" />
                        <input value={company.brandingConfig.primaryColor} onChange={(event) => setCompany((current) => ({ ...current, brandingConfig: { ...current.brandingConfig, primaryColor: event.target.value } }))} className="w-full border-0 bg-transparent p-0 outline-none" />
                      </div>
                    </Field>
                    <Field label="Secondary color">
                      <div className="field-shell flex items-center gap-3">
                        <input type="color" value={company.brandingConfig.secondaryColor} onChange={(event) => setCompany((current) => ({ ...current, brandingConfig: { ...current.brandingConfig, secondaryColor: event.target.value } }))} className="h-10 w-12 rounded-xl" />
                        <input value={company.brandingConfig.secondaryColor} onChange={(event) => setCompany((current) => ({ ...current, brandingConfig: { ...current.brandingConfig, secondaryColor: event.target.value } }))} className="w-full border-0 bg-transparent p-0 outline-none" />
                      </div>
                    </Field>
                    <Field label="Logo URL">
                      <div className="space-y-3">
                        <input value={company.brandingConfig.logoUrl} onChange={(event) => setCompany((current) => ({ ...current, brandingConfig: { ...current.brandingConfig, logoUrl: event.target.value } }))} className="field-shell w-full" />
                        <input type="file" accept="image/*" onChange={(event) => handleImageUpload(event, "logoUrl")} className="block w-full text-sm text-slate-600" />
                      </div>
                    </Field>
                    <Field label="Banner image URL">
                      <div className="space-y-3">
                        <input value={company.brandingConfig.bannerUrl} onChange={(event) => setCompany((current) => ({ ...current, brandingConfig: { ...current.brandingConfig, bannerUrl: event.target.value } }))} className="field-shell w-full" />
                        <input type="file" accept="image/*" onChange={(event) => handleImageUpload(event, "bannerUrl")} className="block w-full text-sm text-slate-600" />
                      </div>
                    </Field>
                  </div>
                </div>

                <div className="glass-panel p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Sections</p>
                      <h2 className="mt-2 text-3xl text-slate-950">Story blocks</h2>
                    </div>
                    <div className="flex gap-3">
                      <button type="button" onClick={() => setSections((current) => [...current, makeSection()])} className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700">
                        <span className="inline-flex items-center gap-2"><Plus className="h-4 w-4" />Add section</span>
                      </button>
                      <button type="button" onClick={saveSections} disabled={isPending} className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-70">
                        <span className="inline-flex items-center gap-2"><Save className="h-4 w-4" />Save sections</span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    {sections.map((section, index) => (
                      <article key={section.id} className="rounded-[1.5rem] border border-slate-200 bg-white p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">{section.type}</span>
                          <div className="flex items-center gap-2">
                            <button type="button" onClick={() => moveSection(index, -1)} className="rounded-full border border-slate-300 p-2"><ArrowUp className="h-4 w-4" /></button>
                            <button type="button" onClick={() => moveSection(index, 1)} className="rounded-full border border-slate-300 p-2"><ArrowDown className="h-4 w-4" /></button>
                            {section.type === SectionType.CUSTOM ? (
                              <button type="button" onClick={() => setSections((current) => current.filter((_, position) => position !== index).map((item, position) => ({ ...item, order: position + 1 })))} className="rounded-full border border-red-200 p-2 text-red-600"><Trash2 className="h-4 w-4" /></button>
                            ) : null}
                          </div>
                        </div>
                        <div className="mt-4 grid gap-4 lg:grid-cols-2">
                          <Field label="Section title"><input value={section.title} onChange={(event) => updateSection(index, "title", event.target.value)} className="field-shell w-full" /></Field>
                          <Field label="CTA label"><input value={section.content.ctaLabel ?? ""} onChange={(event) => updateSection(index, "ctaLabel", event.target.value)} className="field-shell w-full" /></Field>
                          <Field label="Body copy" wide><textarea value={section.content.body} onChange={(event) => updateSection(index, "body", event.target.value)} className="field-shell min-h-[110px] w-full" /></Field>
                          <Field label="CTA URL"><input value={section.content.ctaHref ?? ""} onChange={(event) => updateSection(index, "ctaHref", event.target.value)} className="field-shell w-full" /></Field>
                          <label className="inline-flex items-center gap-3 text-sm font-medium text-slate-700">
                            <input type="checkbox" checked={section.isVisible} onChange={(event) => updateSection(index, "isVisible", event.target.checked)} />
                            Section visible
                          </label>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>

                <div className="glass-panel p-5">
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Jobs</p>
                  <h2 className="mt-2 text-3xl text-slate-950">Open roles</h2>

                  <article className="mt-6 rounded-[1.5rem] border border-dashed border-slate-300 bg-white/60 p-4">
                    <div className="grid gap-4 lg:grid-cols-2">
                      <Field label="Title"><input value={draftJob.title} onChange={(event) => setDraftJob((current) => ({ ...current, title: event.target.value }))} className="field-shell w-full" /></Field>
                      <Field label="Location"><input value={draftJob.location} onChange={(event) => setDraftJob((current) => ({ ...current, location: event.target.value }))} className="field-shell w-full" /></Field>
                      <Field label="Job type">
                        <select value={draftJob.type} onChange={(event) => setDraftJob((current) => ({ ...current, type: event.target.value as JobType }))} className="field-shell w-full">
                          {Object.values(JobType).map((jobType) => <option key={jobType} value={jobType}>{formatJobType(jobType)}</option>)}
                        </select>
                      </Field>
                      <label className="inline-flex items-center gap-3 text-sm font-medium text-slate-700"><input type="checkbox" checked={draftJob.isPublished} onChange={(event) => setDraftJob((current) => ({ ...current, isPublished: event.target.checked }))} />Publish immediately</label>
                      <Field label="Description" wide><textarea value={draftJob.description} onChange={(event) => setDraftJob((current) => ({ ...current, description: event.target.value }))} className="field-shell min-h-[120px] w-full" /></Field>
                    </div>
                    <button type="button" onClick={createJobRecord} disabled={isPending} className="mt-4 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-70">Create job</button>
                  </article>

                  <div className="mt-6 space-y-4">
                    {jobs.map((job) => (
                      <article key={job.id} className="rounded-[1.5rem] border border-slate-200 bg-white p-4">
                        <div className="grid gap-4 lg:grid-cols-2">
                          <Field label="Title"><input value={job.title} onChange={(event) => setJobs((current) => current.map((item) => item.id === job.id ? { ...item, title: event.target.value } : item))} className="field-shell w-full" /></Field>
                          <Field label="Location"><input value={job.location} onChange={(event) => setJobs((current) => current.map((item) => item.id === job.id ? { ...item, location: event.target.value } : item))} className="field-shell w-full" /></Field>
                          <Field label="Job type">
                            <select value={job.type} onChange={(event) => setJobs((current) => current.map((item) => item.id === job.id ? { ...item, type: event.target.value as JobType } : item))} className="field-shell w-full">
                              {Object.values(JobType).map((jobType) => <option key={jobType} value={jobType}>{formatJobType(jobType)}</option>)}
                            </select>
                          </Field>
                          <label className="inline-flex items-center gap-3 text-sm font-medium text-slate-700"><input type="checkbox" checked={job.isPublished} onChange={(event) => setJobs((current) => current.map((item) => item.id === job.id ? { ...item, isPublished: event.target.checked } : item))} />Published on public page</label>
                          <Field label="Description" wide><textarea value={job.description} onChange={(event) => setJobs((current) => current.map((item) => item.id === job.id ? { ...item, description: event.target.value } : item))} className="field-shell min-h-[110px] w-full" /></Field>
                        </div>
                        <div className="mt-4 flex gap-3">
                          <button type="button" onClick={() => saveJobRecord(job)} disabled={isPending} className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white disabled:opacity-70">Save role</button>
                          <button type="button" onClick={() => deleteJobRecord(job.id)} disabled={isPending} className="rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 disabled:opacity-70">Delete</button>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="glass-panel overflow-hidden p-0">
                <div className="px-5 py-4">
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Preview</p>
                  <h2 className="mt-2 text-3xl text-slate-950">Live candidate experience</h2>
                </div>
                <div
                  className="px-6 py-10 text-white"
                  style={{
                    background:
                      company.brandingConfig.bannerUrl
                        ? `linear-gradient(120deg, ${company.brandingConfig.primaryColor}d9, ${company.brandingConfig.secondaryColor}d9), url(${company.brandingConfig.bannerUrl}) center/cover`
                        : `linear-gradient(120deg, ${company.brandingConfig.primaryColor}, ${company.brandingConfig.secondaryColor})`
                  }}
                >
                  <p className="text-xs uppercase tracking-[0.28em] text-white/70">Draft preview</p>
                  <h3 className="mt-4 text-5xl leading-none">{company.name}</h3>
                  {company.tagline ? <p className="mt-4 text-lg text-white/85">{company.tagline}</p> : null}
                  {company.about ? <p className="mt-4 max-w-2xl text-sm leading-7 text-white/80">{company.about}</p> : null}
                </div>
                <div className="space-y-5 bg-[#fff8ee] p-5">
                  <SectionRenderer sections={sections.filter((section) => section.isVisible)} accentColor={company.brandingConfig.secondaryColor} />
                  {embedUrl ? (
                    <section className="glass-panel overflow-hidden p-3">
                      <div className="aspect-video overflow-hidden rounded-[1.5rem]">
                        <iframe src={embedUrl} title="Culture video preview" className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
                      </div>
                    </section>
                  ) : null}
                  <section className="glass-panel p-6">
                    <h3 className="text-3xl text-slate-950">Open positions</h3>
                    <div className="mt-5 grid gap-4">
                      {jobs.filter((job) => job.isPublished).length > 0 ? jobs.filter((job) => job.isPublished).map((job) => <JobCard key={job.id} job={job} />) : <div className="rounded-[1.5rem] border border-dashed border-slate-300 px-6 py-10 text-center text-sm text-slate-500">Publish at least one role to populate the careers page.</div>}
                    </div>
                  </section>
                </div>
              </div>
            )}
          </div>

          <aside className="glass-panel p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Publishing notes</p>
            <h2 className="mt-2 text-3xl text-slate-950">Share and monitor</h2>
            <ul className="mt-5 space-y-3 text-sm leading-7 text-slate-600">
              <li>Draft mode hides the public page while you iterate.</li>
              <li>Publishing exposes the tenant URL and starts tracking views.</li>
              <li>Use preview mode to sanity-check sections, video, and jobs together.</li>
            </ul>
            <div className="mt-6 rounded-[1.5rem] border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Shareable URL</p>
              <Link href={publicUrl} target="_blank" className="mt-3 block break-all text-lg font-semibold text-brand hover:underline">{publicUrl}</Link>
            </div>
            {message ? <div className="mt-6 rounded-[1.5rem] border border-brand/20 bg-brand/10 p-4 text-sm font-medium text-brand">{message}</div> : null}
          </aside>
        </section>
      </div>
    </main>
  );
}

function MetricCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <article className="rounded-[1.5rem] border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-3 text-slate-700">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>
      <p className="mt-4 text-3xl font-semibold text-slate-950">{value}</p>
    </article>
  );
}

function Field({
  label,
  children,
  wide
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={`block ${wide ? "lg:col-span-2" : ""}`}>
      <span className="mb-2 block text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}
