import bcrypt from "bcryptjs";
import { PrismaClient, JobType, SectionType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("demo1234", 10);

  const company = await prisma.company.upsert({
    where: { slug: "acme" },
    update: {},
    create: {
      name: "Acme Labs",
      slug: "acme",
      tagline: "Build products that teams rely on every day.",
      about:
        "Acme Labs builds internal tools and workflow software for distributed teams. We care about craft, clarity, and steady iteration.",
      cultureVideoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      isPublished: true,
      brandingConfig: {
        primaryColor: "#0f766e",
        secondaryColor: "#f59e0b",
        logoUrl:
          "https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=400&q=80",
        bannerUrl:
          "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=80"
      }
    }
  });

  await prisma.recruiter.upsert({
    where: { email: "recruiter@acme.dev" },
    update: {
      passwordHash
    },
    create: {
      companyId: company.id,
      email: "recruiter@acme.dev",
      name: "Alex Recruiter",
      passwordHash
    }
  });

  await prisma.job.createMany({
    data: [
      {
        companyId: company.id,
        title: "Senior Full-Stack Engineer",
        location: "Bengaluru, India",
        type: JobType.FULL_TIME,
        description:
          "Own product features end to end across Next.js, APIs, and PostgreSQL."
      },
      {
        companyId: company.id,
        title: "Product Designer",
        location: "Remote",
        type: JobType.REMOTE,
        description:
          "Shape a thoughtful design system and ship polished recruiter workflows."
      },
      {
        companyId: company.id,
        title: "Talent Operations Specialist",
        location: "Mumbai, India",
        type: JobType.CONTRACT,
        description:
          "Coordinate hiring operations, reporting, and candidate communications."
      }
    ],
    skipDuplicates: true
  });

  const existingSections = await prisma.section.count({
    where: { companyId: company.id }
  });

  if (existingSections === 0) {
    await prisma.section.createMany({
      data: [
        {
          companyId: company.id,
          type: SectionType.ABOUT,
          title: "About Us",
          order: 1,
          content: {
            body: "We build systems that remove friction from hiring and employee workflows."
          }
        },
        {
          companyId: company.id,
          type: SectionType.LIFE,
          title: "Life at Acme",
          order: 2,
          content: {
            body: "Small teams, deep ownership, clear writing, and a healthy respect for focus time."
          }
        },
        {
          companyId: company.id,
          type: SectionType.CUSTOM,
          title: "Hiring Principles",
          order: 3,
          content: {
            body: "We look for curiosity, strong judgment, and empathy for users.",
            ctaLabel: "Meet the team",
            ctaHref: "#jobs"
          }
        }
      ]
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
