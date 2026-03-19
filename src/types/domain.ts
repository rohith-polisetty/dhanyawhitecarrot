import { Job, Section, Company, JobType, SectionType } from "@prisma/client";

export type BrandingConfig = {
  primaryColor: string;
  secondaryColor: string;
  logoUrl?: string;
  bannerUrl?: string;
};

export type CompanyWithContent = Company & {
  jobs: Job[];
  sections: Section[];
};

export type RecruiterDashboardData = {
  company: Company & {
    brandingConfig: BrandingConfig;
  };
  jobs: Job[];
  sections: Array<
    Omit<Section, "content"> & {
      type: SectionType;
      content: {
        body: string;
        ctaLabel?: string;
        ctaHref?: string;
      };
    }
  >;
  analytics: {
    totalViews: number;
    last7DaysViews: number;
  };
};

export type PublicCareersData = {
  company: Company & {
    brandingConfig: BrandingConfig;
  };
  jobs: Job[];
  sections: Array<
    Omit<Section, "content"> & {
      content: {
        body: string;
        ctaLabel?: string;
        ctaHref?: string;
      };
    }
  >;
  locations: string[];
  jobTypes: JobType[];
};
