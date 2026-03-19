import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";

import { prisma } from "@/lib/db";
import { handleRouteError, fail, ok } from "@/lib/http";
import { createSession } from "@/lib/session";
import { loginSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const input = loginSchema.parse(await request.json());

    const recruiter = await prisma.recruiter.findUnique({
      where: { email: input.email },
      include: { company: true }
    });

    if (!recruiter) {
      return fail("Invalid credentials", 401);
    }

    const isMatch = await bcrypt.compare(input.password, recruiter.passwordHash);
    if (!isMatch) {
      return fail("Invalid credentials", 401);
    }

    await createSession({
      recruiterId: recruiter.id,
      companyId: recruiter.companyId,
      companySlug: recruiter.company.slug,
      email: recruiter.email
    });

    return ok({
      success: true,
      companySlug: recruiter.company.slug
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
