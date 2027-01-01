"use client";

import { QueryErrorResetBoundary } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { ErrorState } from "./error-state";

export const SectionBoundary = ({ title, children }: { title: string; children: ReactNode }) => {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          onReset={reset}
          onError={(error) => console.error(`Section failed: ${title}`, error)}
          fallbackRender={({ error, resetErrorBoundary }) => {
            const chunkFailed = error instanceof Error && error.name === "ChunkLoadError";
            return (
              <div className="panel-plain">
                <ErrorState
                  title={`${title} could not be shown`}
                  message="The rest of the page still works."
                  retryLabel={chunkFailed ? "Reload page" : "Try again"}
                  onRetry={chunkFailed ? () => window.location.reload() : resetErrorBoundary}
                />
              </div>
            );
          }}
        >
          {children}
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
};
