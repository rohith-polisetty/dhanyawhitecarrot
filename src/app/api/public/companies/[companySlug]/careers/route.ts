import { NextRequest } from "next/server";

import { getPublicCareersPage } from "@/lib/data/public";
import { handleRouteError, fail, ok } from "@/lib/http";
import { getSession } from "@/lib/session";
import { publicJobFiltersSchema } from "@/lib/validation";

type Context = {
  params: Promise<{
    companySlug: string;
  }>;
};

export async function GET(request: NextRequest, context: Context) {
  try {
    const { companySlug } = await context.params;
    const searchParams = request.nextUrl.searchParams;
    const wantsPreview = searchParams.get("preview") === "1";
    const session = wantsPreview ? await getSession() : null;
    const preview = Boolean(wantsPreview && session?.companySlug === companySlug);
    const parsedFilters = publicJobFiltersSchema.safeParse({
      q: searchParams.get("q") ?? undefined,
      location: searchParams.get("location") ?? undefined,
      type: searchParams.get("type") ?? undefined
    });

    if (!parsedFilters.success) {
      return fail("Invalid filters", 422, parsedFilters.error.flatten());
    }

    const data = await getPublicCareersPage(
      companySlug,
      parsedFilters.data,
      preview
    );

    if (!data) {
      return fail("Not found", 404);
    }

    return ok(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
