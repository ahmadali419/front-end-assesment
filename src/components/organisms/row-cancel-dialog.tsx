"use client";

import dynamic from "next/dynamic";
import { useRequest } from "@/hooks/use-operations-data";
import type { ServiceRequest } from "@/lib/domain";

const CancelRequestDialog = dynamic(() => import("./cancel-request-dialog"), { ssr: false });

interface RowCancelDialogProps {
  request: ServiceRequest;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const RowCancelDialog = ({ request, ...dialog }: RowCancelDialogProps) => {
  const { data } = useRequest(request.id);
  return <CancelRequestDialog request={data ?? request} {...dialog} />;
};
