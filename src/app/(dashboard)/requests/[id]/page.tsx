import { ArrowLeftIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SectionBoundary } from "@/components/molecules/section-boundary";
import { RequestDetails } from "@/components/organisms/request-details";
import { Button } from "@/components/ui/button";

interface PageProps {
  params: Promise<{ id: string }>;
}

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  return { title: `Request ${decodeURIComponent((await params).id)}` };
};

const RequestPage = async ({ params }: PageProps) => {
  const id = decodeURIComponent((await params).id);
  return (
    <div className="space-y-6">
      <Button asChild variant="link" className="h-auto p-0">
        <Link href="/">
          <ArrowLeftIcon aria-hidden />
          All requests
        </Link>
      </Button>
      <SectionBoundary title="Request details">
        <RequestDetails id={id} />
      </SectionBoundary>
    </div>
  );
};

export default RequestPage;
