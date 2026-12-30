import React, { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, Wrench } from "lucide-react";
import { Badge, Button, Card } from "@shared/components/ui";

async function AdminModuleComingSoonLoader({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const moduleName = slug.join(" / ");

  return (
    <Card variant="default" padding="lg" className="max-w-xl mx-auto text-center mt-8">
      <div className="mx-auto h-12 w-12 rounded-2xl bg-[#0E2E48]/10 text-[#0E2E48] flex items-center justify-center mb-3">
        <Wrench className="h-6 w-6" />
      </div>
      <Badge variant="info" size="sm" className="mb-2">
        Upcoming Phase 5 Module
      </Badge>
      <h1 className="font-display text-2xl font-bold text-[#0E2E48] capitalize">
        {moduleName}
      </h1>
      <p className="text-sm text-[#3B5266] mt-2">
        This administration module is scheduled for an upcoming Phase 5 step.
      </p>
      <div className="mt-5">
        <Link href="/admin">
          <Button
            variant="primary"
            size="sm"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Back to Dashboard
          </Button>
        </Link>
      </div>
    </Card>
  );
}

export default function AdminModuleFallbackPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  return (
    <Suspense fallback={null}>
      <AdminModuleComingSoonLoader params={params} />
    </Suspense>
  );
}
