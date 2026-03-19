const requiredKeys = ["DATABASE_URL", "SESSION_SECRET"] as const;

for (const key of requiredKeys) {
  if (!process.env[key]) {
    console.warn(`Missing environment variable: ${key}`);
  }
}

export const appConfig = {
  sessionCookieName: "careers_builder_session",
  sessionSecret: process.env.SESSION_SECRET ?? "development-secret",
  appName: "Careers Page Builder"
};
