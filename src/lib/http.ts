import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function fail(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    {
      error: message,
      details
    },
    { status }
  );
}

export function handleRouteError(error: unknown) {
  if (error instanceof ZodError) {
    return fail("Validation failed", 422, error.flatten());
  }

  if (error instanceof Error) {
    if (error.message === "Unauthorized") {
      return fail("Unauthorized", 401);
    }

    if (error.message === "Not found") {
      return fail("Not found", 404);
    }

    return fail(error.message, 400);
  }

  return fail("Unexpected server error", 500);
}
