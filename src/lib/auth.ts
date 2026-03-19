import { redirect } from "next/navigation";

import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";

export async function requireRecruiterSession() {
  const session = await getSession();
  if (!session) {
    redirect("/recruiter/login");
  }

  return session;
}

export async function getRecruiterCompanyOrThrow() {
  const session = await getSession();
  if (!session) {
    throw new Error("Unauthorized");
  }

  const company = await prisma.company.findUnique({
    where: { id: session.companyId },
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
      }
    }
  });

  if (!company) {
    throw new Error("Company not found");
  }

  return { company, session };
}
