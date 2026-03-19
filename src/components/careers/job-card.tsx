import { MapPin, BriefcaseBusiness } from "lucide-react";
import { compactText, formatJobType } from "@/lib/utils";
import type { PublicCareersData } from "@/types/domain";

type JobCardProps = {
  job: PublicCareersData["jobs"][number];
};

export function JobCard({ job }: JobCardProps) {
  return (
    <article className="glass-panel h-full p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-2xl text-slate-950">{job.title}</h3>
          <p className="mt-2 text-sm text-slate-600">{compactText(job.description, 220)}</p>
        </div>
        <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand">
          Open
        </span>
      </div>
      <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-600">
        <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2">
          <MapPin className="h-4 w-4" />
          {job.location}
        </span>
        <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2">
          <BriefcaseBusiness className="h-4 w-4" />
          {formatJobType(job.type)}
        </span>
      </div>
    </article>
  );
}

