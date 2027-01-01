"use client";

import { useRef } from "react";
import { toast } from "sonner";
import { Spinner } from "@/components/atoms/spinner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useCancelRequest } from "@/hooks/use-operations-data";
import type { ServiceRequest } from "@/lib/domain";

interface CancelRequestDialogProps {
  request: ServiceRequest;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CancelRequestDialog = ({ request, open, onOpenChange }: CancelRequestDialogProps) => {
  const cancel = useCancelRequest(request.id);
  const submitting = useRef(false);
  const stillPending = request.status === "pending";

  const handleConfirm = () => {
    if (submitting.current) return;
    submitting.current = true;
    cancel.mutate(undefined, {
      onSuccess: () => {
        toast.success(`Request ${request.id} cancelled`);
        onOpenChange(false);
      },
      onSettled: () => {
        submitting.current = false;
      },
    });
  };

  const handleOpenChange = (next: boolean) => {
    if (cancel.isPending) return;
    if (!next) cancel.reset();
    onOpenChange(next);
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogTitle>Cancel request {request.id}?</AlertDialogTitle>
        <AlertDialogDescription>
          {stillPending || cancel.isPending
            ? `This cancels the request for ${request.customer}. It cannot be undone.`
            : `This request is now ${request.status}, so it can no longer be cancelled.`}
        </AlertDialogDescription>
        {cancel.isError && (
          <p role="alert" className="form-error">
            {cancel.error.message}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button variant="outline" disabled={cancel.isPending}>
              {stillPending ? "Keep request" : "Close"}
            </Button>
          </AlertDialogCancel>
          <Button disabled={cancel.isPending || !stillPending} onClick={handleConfirm}>
            {cancel.isPending && <Spinner />}
            {cancel.isPending ? "Cancelling" : "Cancel request"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default CancelRequestDialog;
