"use client";

import { startTransition, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { JobType } from "@prisma/client";
import { Search } from "lucide-react";
import { formatJobType } from "@/lib/utils";

type JobFiltersProps = {
  locations: string[];
  jobTypes: JobType[];
};

export function JobFilters({ locations, jobTypes }: JobFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [location, setLocation] = useState(searchParams.get("location") ?? "");
  const [type, setType] = useState(searchParams.get("type") ?? "");

  function applyFilters(nextState?: { q?: string; location?: string; type?: string }) {
    const params = new URLSearchParams(searchParams.toString());
    const nextQuery = nextState?.q ?? query;
    const nextLocation = nextState?.location ?? location;
    const nextType = nextState?.type ?? type;

    if (nextQuery) {
      params.set("q", nextQuery);
    } else {
      params.delete("q");
    }

    if (nextLocation) {
      params.set("location", nextLocation);
    } else {
      params.delete("location");
    }

    if (nextType) {
      params.set("type", nextType);
    } else {
      params.delete("type");
    }

    startTransition(() => {
      router.replace(params.toString() ? `${pathname}?${params.toString()}` : pathname);
    });
  }

  return (
    <div className="glass-panel p-5">
      <div className="grid gap-3 lg:grid-cols-[1.2fr_0.8fr_0.8fr_auto]">
        <label className="field-shell flex items-center gap-3" aria-label="Search job titles">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title"
            className="w-full border-0 bg-transparent p-0 text-sm outline-none placeholder:text-slate-400"
          />
        </label>

        <label className="field-shell">
          <span className="sr-only">Filter by location</span>
          <select
            value={location}
            onChange={(event) => {
              const nextLocation = event.target.value;
              setLocation(nextLocation);
              applyFilters({ location: nextLocation });
            }}
            className="w-full border-0 bg-transparent p-0 text-sm outline-none"
          >
            <option value="">All locations</option>
            {locations.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="field-shell">
          <span className="sr-only">Filter by job type</span>
          <select
            value={type}
            onChange={(event) => {
              const nextType = event.target.value;
              setType(nextType);
              applyFilters({ type: nextType });
            }}
            className="w-full border-0 bg-transparent p-0 text-sm outline-none"
          >
            <option value="">All job types</option>
            {jobTypes.map((item) => (
              <option key={item} value={item}>
                {formatJobType(item)}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() => applyFilters()}
          className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Apply
        </button>
      </div>
    </div>
  );
}

