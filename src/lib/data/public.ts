import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { publicJobFiltersSchema } from "@/lib/validation";
import type { PublicCareersData } from "@/types/domain";

function parseBranding(value: Prisma.JsonValue) {
  return value as PublicCareersData["company"]["brandingConfig"];
}

function parseContent(value: Prisma.JsonValue) {
  return value as PublicCareersData["sections"][number]["content"];
}

export async function getPublicCareersPage(
  companySlug: string,
  filters: {
    q?: string;
    location?: string;
    type?: string;
  },
  preview = false
): Promise<PublicCareersData | null> {
  const parsedFilters = publicJobFiltersSchema.safeParse(filters);
  const safeFilters = parsedFilters.success ? parsedFilters.data : {};

  const company = await prisma.company.findUnique({
    where: { slug: companySlug },
    include: {
      sections: {
        where: {
          isVisible: true
        },
        orderBy: {
          order: "asc"
        }
      }
    }
  });

  if (!company || (!company.isPublished && !preview)) {
    return null;
  }

  const jobs = await prisma.job.findMany({
    where: {
      companyId: company.id,
      ...(preview ? {} : { isPublished: true }),
      ...(safeFilters.q
        ? {
            title: {
              contains: safeFilters.q,
              mode: "insensitive"
            }
          }
        : {}),
      ...(safeFilters.location ? { location: safeFilters.location } : {}),
      ...(safeFilters.type ? { type: safeFilters.type } : {})
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  const filterMeta = await prisma.job.findMany({
    where: {
      companyId: company.id,
      ...(preview ? {} : { isPublished: true })
    },
    select: {
      location: true,
      type: true
    }
  });

  return {
    company: {
      ...company,
      brandingConfig: parseBranding(company.brandingConfig)
    },
    jobs,
    sections: company.sections.map((section) => ({
      ...section,
      content: parseContent(section.content)
    })),
    locations: [...new Set(filterMeta.map((item) => item.location))],
    jobTypes: [...new Set(filterMeta.map((item) => item.type))]
  };
}

export async function trackPageView(companyId: string, path: string) {
  await prisma.pageView.create({
    data: {
      companyId,
      path
    }
  });
}
