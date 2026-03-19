import { NextRequest } from "next/server";

import { getSession } from "@/lib/session";
import { handleRouteError, ok } from "@/lib/http";
import { updateCompanyProfile } from "@/lib/data/recruiter";
import { getRecruiterDashboardData } from "@/lib/data/recruiter";
import { brandingSchema } from "@/lib/validation";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      throw new Error("Unauthorized");
    }

    const data = await getRecruiterDashboardData(session.companyId);
    return ok(data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      throw new Error("Unauthorized");
    }

    const input = brandingSchema.parse(await request.json());
    const company = await updateCompanyProfile(session.companyId, input);
    return ok({ success: true, company });
  } catch (error) {
    return handleRouteError(error);
  }
}
