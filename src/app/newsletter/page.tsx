import React from "react";
import type { Metadata } from "next";
import { CheckCircle2, Info } from "lucide-react";
import { NewsletterForm } from "@/components/newsletter/NewsletterForm";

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
    <div className="bg-white">
      <section className="bg-[#101A2C] py-14 text-white border-b-2 border-[#B69A62]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="font-label-meta text-xs font-semibold tracking-[0.22em] text-[#B69A62] uppercase">
            Briefings &amp; Dispatches
          </p>
          <h1 className="font-serif-display mt-2 text-4xl font-bold">
            Stay Informed. Think Independently.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#E7E2D8]">
            Receive carefully curated research, strategic analysis and important developments shaping the world.
          </p>
        </div>
      </section>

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
