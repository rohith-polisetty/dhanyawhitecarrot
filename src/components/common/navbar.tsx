import Link from "next/link";

import { appConfig } from "@/lib/config";
import { cn } from "@/lib/utils";

import { Container } from "@/components/common/container";

export function Navbar({
  actions,
  invert = false
}: Readonly<{
  actions?: React.ReactNode;
  invert?: boolean;
}>) {
  return (
    <header className="py-6">
      <Container className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className={cn(
            "text-lg font-semibold tracking-tight",
            invert ? "text-white" : "text-stone-900"
          )}
        >
          {appConfig.appName}
        </Link>
        <div className="flex items-center gap-3">{actions}</div>
      </Container>
    </header>
  );
}
