import { NextRequest } from "next/server";

import { deleteSection, updateSection } from "@/lib/data/recruiter";
import { handleRouteError, ok } from "@/lib/http";
import { getSession } from "@/lib/session";
import { sectionSchema } from "@/lib/validation";

type Context = {
  params: Promise<{
    sectionId: string;
  }>;
};

export async function PUT(request: NextRequest, context: Context) {
  try {
    const session = await getSession();
    if (!session) {
      throw new Error("Unauthorized");
    }

    const { sectionId } = await context.params;
    const input = sectionSchema.parse(await request.json());
    const section = await updateSection(session.companyId, sectionId, input);
    return ok({ success: true, section });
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

    const { sectionId } = await context.params;
    await deleteSection(session.companyId, sectionId);
    return ok({ success: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
