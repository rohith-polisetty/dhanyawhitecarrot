"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent } from "react";

import { formatJobType } from "@/lib/utils";

export function FilterBar({
  locations,
  jobTypes
}: Readonly<{
  locations: string[];
  jobTypes: string[];
}>) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const params = new URLSearchParams(searchParams.toString());

    for (const key of ["q", "location", "type"] as const) {
      const value = formData.get(key)?.toString().trim();
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    }

    router.push(`?${params.toString()}`, { scroll: false });
  }

  return (
    <form onSubmit={onSubmit} className="panel grid gap-4 p-5 md:grid-cols-[2fr_1fr_1fr_auto]">
      <input
        name="q"
        defaultValue={searchParams.get("q") ?? ""}
        className="field"
        placeholder="Search by title"
        aria-label="Search jobs by title"
      />
      <select
        name="location"
        defaultValue={searchParams.get("location") ?? ""}
        className="field"
        aria-label="Filter jobs by location"
      >
        <option value="">All locations</option>
        {locations.map((location) => (
          <option key={location} value={location}>
            {location}
          </option>
        ))}
      </select>
      <select
        name="type"
        defaultValue={searchParams.get("type") ?? ""}
        className="field"
        aria-label="Filter jobs by type"
      >
        <option value="">All job types</option>
        {jobTypes.map((type) => (
          <option key={type} value={type}>
            {formatJobType(type)}
          </option>
        ))}
      </select>
      <button type="submit" className="button-primary">
        Filter
      </button>
    </form>
  );
}
