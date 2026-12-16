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
    <div className="bg-[#F6F1E3] text-[#111111]">
      <EditorialPageHeader
        kicker="Briefings & Dispatches"
        title="Stay Informed. Think Independently."
        description="Receive carefully curated research, strategic analysis and important developments shaping the world."
      />

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        {status === "verified" && (
          <div className="flex items-center gap-2 border border-[#4A3522] bg-[#ECE2CC] p-4 text-sm text-[#2C1E12]">
            <CheckCircle2 className="h-5 w-5 text-[#4A3522]" />
            Your email subscription has been verified and activated.
          </div>
        )}
        {status === "unsubscribed" && (
          <div className="flex items-center gap-2 border border-[#8A7359] bg-[#F6F1E3] p-4 text-sm text-[#2C1E12]">
            <Info className="h-5 w-5 text-[#3B2E22]" />
            You have been unsubscribed from TDD research briefings.
          </div>
        )}
        {status === "invalid" && (
          <div className="border border-red-300 bg-red-50 p-4 text-sm text-red-900">
            The verification or unsubscribe token is invalid or has already been used.
          </div>
        )}

        <div className="border border-[#8A7359] bg-[#F6F1E3] p-6 sm:p-8">
          <h2 className="font-serif-display text-2xl font-bold text-[#2C1E12] mb-5">
            Subscribe to Institutional Dispatches
          </h2>
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
