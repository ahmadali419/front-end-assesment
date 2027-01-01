"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/molecules/error-state";

const DashboardError = ({ error }: { error: Error & { digest?: string } }) => {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <ErrorState
      title="This page could not be shown"
      message="Reload it to try again. If it keeps failing, sign out and back in."
      retryLabel="Reload page"
      onRetry={() => window.location.reload()}
    />
  );
};

export default DashboardError;
