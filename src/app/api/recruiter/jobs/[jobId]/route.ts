import { NextRequest } from "next/server";

import { deleteJob, updateJob } from "@/lib/data/recruiter";
import { handleRouteError, ok } from "@/lib/http";
import { getSession } from "@/lib/session";
import { jobSchema } from "@/lib/validation";

type Context = {
  params: Promise<{
    jobId: string;
  }>;
};

export async function PUT(request: NextRequest, context: Context) {
  try {
    const session = await getSession();
    if (!session) {
      throw new Error("Unauthorized");
    }

    const { jobId } = await context.params;
    const input = jobSchema.parse(await request.json());
    const job = await updateJob(session.companyId, jobId, input);
    return ok({ success: true, job });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_request: NextRequest, context: Context) {
  try {
    const session = await getSession();
    if (!session) {
      throw new Error("Unauthorized");
    }

    const { jobId } = await context.params;
    await deleteJob(session.companyId, jobId);
    return ok({ success: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
