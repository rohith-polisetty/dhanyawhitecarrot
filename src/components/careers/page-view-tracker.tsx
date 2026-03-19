"use client";

import { useEffect, useRef } from "react";

type PageViewTrackerProps = {
  companySlug: string;
};

export function PageViewTracker({ companySlug }: PageViewTrackerProps) {
  const sentRef = useRef(false);

  useEffect(() => {
    if (sentRef.current) {
      return;
    }

    sentRef.current = true;

    void fetch(`/api/public/companies/${companySlug}/track-view`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        path: window.location.pathname
      })
    });
  }, [companySlug]);

  return null;
}
