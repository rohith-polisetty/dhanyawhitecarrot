import { NextRequest } from "next/server";

import { getPublicCareersPage, trackPageView } from "@/lib/data/public";
import { handleRouteError, fail, ok } from "@/lib/http";

type Context = {
  params: Promise<{
    companySlug: string;
  }>;
};

export async function POST(request: NextRequest, context: Context) {
  try {
    const { companySlug } = await context.params;
    const body = (await request.json()) as { path?: string };
    const data = await getPublicCareersPage(companySlug, {});

    if (!data) {
      return fail("Not found", 404);
    }

    await trackPageView(data.company.id, body.path ?? `/${companySlug}/careers`);
    return ok({ success: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
