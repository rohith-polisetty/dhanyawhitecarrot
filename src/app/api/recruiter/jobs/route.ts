import { NextRequest } from "next/server";

import { createJob } from "@/lib/data/recruiter";
import { handleRouteError, ok } from "@/lib/http";
import { getSession } from "@/lib/session";
import { jobSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      throw new Error("Unauthorized");
    }

    const input = jobSchema.parse(await request.json());
    const job = await createJob(session.companyId, input);
    return ok({ success: true, job }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
