import { NextRequest } from "next/server";

import { createSection, replaceSections } from "@/lib/data/recruiter";
import { handleRouteError, ok } from "@/lib/http";
import { getSession } from "@/lib/session";
import { sectionSchema, sectionsCollectionSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      throw new Error("Unauthorized");
    }

    const input = sectionSchema.parse(await request.json());
    const section = await createSection(session.companyId, input);
    return ok({ success: true, section }, { status: 201 });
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

    const input = sectionsCollectionSchema.parse(await request.json());
    const sections = await replaceSections(session.companyId, input.sections);
    return ok({ success: true, sections });
  } catch (error) {
    return handleRouteError(error);
  }
}
