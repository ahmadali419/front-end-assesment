import Image from "next/image";
import type { ReactNode } from "react";

export const AuthTemplate = ({ title, notice, children }: { title: string; notice?: string; children: ReactNode }) => {
  return (
    <main className="relative isolate flex min-h-dvh flex-col items-center justify-center gap-8 overflow-hidden bg-primary px-4 py-10 sm:px-6">
      <Image
        src="/images/login-page-image.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover object-center"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-primary/80" />
      <p className="max-w-md text-center text-2xl leading-tight font-semibold text-balance text-primary-foreground sm:text-3xl">
        See every request and every provider in one place.
      </p>
      <div className="w-full max-w-md space-y-6 panel p-6 sm:p-8">
        <h1 className="text-center text-2xl font-semibold">{title}</h1>
        {notice && (
          <p role="status" className="rounded-md border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-primary">
            {notice}
          </p>
        )}
        {children}
        <p className="text-center text-sm text-muted-foreground">Test accounts are listed in the project README.</p>
      </div>
    </main>
  );
};
