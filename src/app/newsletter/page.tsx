import React from "react";
import type { Metadata } from "next";
import { CheckCircle2, Info } from "lucide-react";
import { NewsletterForm } from "@/components/newsletter/NewsletterForm";
import { EditorialPageHeader } from "@/components/ui/EditorialPageHeader";

export const metadata: Metadata = {
  title: "Subscribe to Briefings",
  description: "Receive curated research, strategic analysis, and institutional publications from TDD.",
};

export default async function NewsletterPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;

  return (
    <div className="bg-[#FCFBF7] text-[#1C1915]">
      <EditorialPageHeader
        kicker="Briefings & Dispatches"
        title="Stay Informed. Think Independently."
        description="Receive carefully curated research, strategic analysis and important developments shaping the world."
      />

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        {status === "verified" && (
          <div className="flex items-center gap-2 border border-[#B69A62] bg-[#F4F0E7] p-4 text-sm text-[#101A2C]">
            <CheckCircle2 className="h-5 w-5 text-[#B69A62]" />
            Your email subscription has been verified and activated.
          </div>
        )}
        {status === "unsubscribed" && (
          <div className="flex items-center gap-2 border border-[#D8D1C5] bg-[#FAF8F3] p-4 text-sm text-[#101A2C]">
            <Info className="h-5 w-5 text-[#747D89]" />
            You have been unsubscribed from TDD research briefings.
          </div>
        )}
        {status === "invalid" && (
          <div className="border border-red-300 bg-red-50 p-4 text-sm text-red-900">
            The verification or unsubscribe token is invalid or has already been used.
          </div>
        )}

        <div className="border border-[#DFD8CA] bg-[#FAF8F3] p-6 sm:p-8">
          <h2 className="font-serif-display text-2xl font-bold text-[#101A2C] mb-5">
            Subscribe to Institutional Dispatches
          </h2>
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
