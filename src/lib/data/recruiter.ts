import { JobType, Prisma, SectionType } from "@prisma/client";

import { prisma } from "@/lib/db";
import type { RecruiterDashboardData } from "@/types/domain";

function parseBranding(value: Prisma.JsonValue) {
  return value as RecruiterDashboardData["company"]["brandingConfig"];
}

function parseSectionContent(value: Prisma.JsonValue) {
  return value as RecruiterDashboardData["sections"][number]["content"];
}

export async function getRecruiterDashboardData(companyId: string): Promise<RecruiterDashboardData> {
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    include: {
      jobs: {
        orderBy: {
          createdAt: "desc"
        }
      },
      sections: {
        orderBy: {
          order: "asc"
        }
      },
      pageViews: {
        where: {
          viewedAt: {
            gte: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7)
          }
        }
      }
    }
  });

  if (!company) {
    throw new Error("Company not found");
  }

  const totalViews = await prisma.pageView.count({
    where: { companyId }
  });

  return {
    company: {
      ...company,
      brandingConfig: parseBranding(company.brandingConfig)
    },
    jobs: company.jobs,
    sections: company.sections.map((section) => ({
      ...section,
      type: section.type as SectionType,
      content: parseSectionContent(section.content)
    })),
    analytics: {
      totalViews,
      last7DaysViews: company.pageViews.length
    }
  };
}

export async function updateCompanyProfile(
  companyId: string,
  input: {
    name: string;
    tagline?: string;
    about: string;
    cultureVideoUrl?: string;
    isPublished: boolean;
    brandingConfig: {
      primaryColor: string;
      secondaryColor: string;
      logoUrl?: string;
      bannerUrl?: string;
    };
  }
) {
  return prisma.company.update({
    where: { id: companyId },
    data: {
      name: input.name,
      tagline: input.tagline || null,
      about: input.about,
      cultureVideoUrl: input.cultureVideoUrl || null,
      isPublished: input.isPublished,
      brandingConfig: input.brandingConfig
    }
  });
}

export async function createJob(companyId: string, input: {
  title: string;
  location: string;
  type: JobType;
  description: string;
  isPublished: boolean;
}) {
  return prisma.job.create({
    data: {
      companyId,
      ...input
    }
  });
}

export async function updateJob(companyId: string, jobId: string, input: {
  title: string;
  location: string;
  type: JobType;
  description: string;
  isPublished: boolean;
}) {
  const existing = await prisma.job.findFirst({
    where: {
      id: jobId,
      companyId
    }
  });

  if (!existing) {
    throw new Error("Not found");
  }

  return prisma.job.update({
    where: {
      id: jobId
    },
    data: input
  });
}

export async function deleteJob(companyId: string, jobId: string) {
  const existing = await prisma.job.findFirst({
    where: {
      id: jobId,
      companyId
    }
  });

  if (!existing) {
    throw new Error("Not found");
  }

  await prisma.job.delete({
    where: { id: jobId }
  });
}

export async function createSection(companyId: string, input: {
  type: SectionType;
  title: string;
  content: {
    body: string;
    ctaLabel?: string;
    ctaHref?: string;
  };
  isVisible: boolean;
}) {
  const maxOrder = await prisma.section.aggregate({
    where: { companyId },
    _max: { order: true }
  });

  return prisma.section.create({
    data: {
      companyId,
      type: input.type,
      title: input.title,
      content: input.content,
      isVisible: input.isVisible,
      order: (maxOrder._max.order ?? 0) + 1
    }
  });
}

export async function updateSection(companyId: string, sectionId: string, input: {
  type: SectionType;
  title: string;
  content: {
    body: string;
    ctaLabel?: string;
    ctaHref?: string;
  };
  isVisible: boolean;
}) {
  const existing = await prisma.section.findFirst({
    where: {
      id: sectionId,
      companyId
    }
  });

  if (!existing) {
    throw new Error("Not found");
  }

  return prisma.section.update({
    where: { id: sectionId },
    data: {
      type: input.type,
      title: input.title,
      content: input.content,
      isVisible: input.isVisible
    }
  });
}

export async function reorderSections(companyId: string, sectionIds: string[]) {
  const sections = await prisma.section.findMany({
    where: {
      companyId,
      id: { in: sectionIds }
    }
  });

  if (sections.length !== sectionIds.length) {
    throw new Error("Not found");
  }

  await prisma.$transaction(
    sectionIds.map((id, index) =>
      prisma.section.update({
        where: { id },
        data: { order: index + 1 }
      })
    )
  );
}

export async function deleteSection(companyId: string, sectionId: string) {
  const existing = await prisma.section.findFirst({
    where: {
      id: sectionId,
      companyId
    }
  });

  if (!existing) {
    throw new Error("Not found");
  }

  await prisma.section.delete({
    where: { id: sectionId }
  });
}

export async function replaceSections(
  companyId: string,
  sections: Array<{
    type: SectionType;
    title: string;
    order?: number;
    isVisible: boolean;
    content: {
      body: string;
      ctaLabel?: string;
      ctaHref?: string;
    };
  }>
) {
  return prisma.$transaction(async (tx) => {
    await tx.section.deleteMany({
      where: { companyId }
    });

    if (sections.length > 0) {
      await tx.section.createMany({
        data: sections.map((section, index) => ({
          companyId,
          type: section.type,
          title: section.title,
          content: section.content,
          isVisible: section.isVisible,
          order: section.order ?? index + 1
        }))
      });
    }

    return tx.section.findMany({
      where: { companyId },
      orderBy: {
        order: "asc"
      }
    });
  });
}
