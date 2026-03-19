import crypto from "crypto";

import { cookies } from "next/headers";

import { appConfig } from "@/lib/config";

type SessionPayload = {
  recruiterId: string;
  companyId: string;
  companySlug: string;
  email: string;
};

function sign(value: string) {
  return crypto
    .createHmac("sha256", appConfig.sessionSecret)
    .update(value)
    .digest("hex");
}

export function encodeSession(payload: SessionPayload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = sign(body);
  return `${body}.${signature}`;
}

export function decodeSession(token: string): SessionPayload | null {
  const [body, signature] = token.split(".");
  if (!body || !signature || sign(body) !== signature) {
    return null;
  }

  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
  } catch {
    return null;
  }
}

export async function createSession(payload: SessionPayload) {
  const cookieStore = await cookies();
  cookieStore.set(appConfig.sessionCookieName, encodeSession(payload), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(appConfig.sessionCookieName);
}

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(appConfig.sessionCookieName)?.value;
  if (!token) {
    return null;
  }

  return decodeSession(token);
}
