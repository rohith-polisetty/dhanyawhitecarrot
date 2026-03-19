import { NextRequest } from "next/server";

import { reorderSections } from "@/lib/data/recruiter";
import { handleRouteError, ok } from "@/lib/http";
import { getSession } from "@/lib/session";
import { reorderSectionsSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      throw new Error("Unauthorized");
    }

    const input = reorderSectionsSchema.parse(await request.json());
    await reorderSections(session.companyId, input.sectionIds);
    return ok({ success: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
