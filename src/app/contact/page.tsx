import React from "react";
import type { Metadata } from "next";
import { Mail, ShieldCheck } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { EditorialPageHeader } from "@/components/ui/EditorialPageHeader";
import { getSiteSettings } from "@/lib/services/repository";

export const metadata: Metadata = {
  title: "Contact & Collaboration",
  description: "Contact the Thuggee and Dacoity Department for research collaboration, academic partnerships, media, and guest contributions.",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <div className="bg-[#F6F1E3] text-[#111111]">
      <EditorialPageHeader
        kicker="Institutional Desk"
        title="Contact & Collaboration"
        description="Direct enquiries regarding research collaboration, academic partnerships, media requests, guest manuscripts, or institutional events."
      />

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 border border-[#8A7359] bg-[#F6F1E3] p-6 sm:p-8">
          <h2 className="font-serif-display text-2xl font-bold text-[#2C1E12] mb-5">Send an Enquiry</h2>
          <ContactForm />
        </div>

        <aside className="lg:col-span-5 space-y-6">
          <div className="border border-[#8A7359] bg-[#ECE2CC] p-6">
            <h2 className="font-serif-display text-xl font-bold text-[#2C1E12]">Direct Correspondence</h2>
            <div className="mt-4 space-y-3 text-sm text-[#3B2E22]">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#4A3522]" />
                <span>General: <strong className="text-[#2C1E12]">{settings.contactEmail}</strong></span>
              </p>
              {settings.pressEmail && (
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#4A3522]" />
                  <span>Media: <strong className="text-[#2C1E12]">{settings.pressEmail}</strong></span>
                </p>
              )}
            </div>
          </div>

          <div className="border border-[#8A7359] bg-[#ECE2CC] p-6 text-xs leading-relaxed text-[#2C1E12]">
            <div className="flex items-center gap-2 font-semibold uppercase tracking-wider">
              <ShieldCheck className="h-4 w-4 text-[#4A3522]" /> Confidentiality &amp; Privacy
            </div>
            <p className="mt-2">
              Submitted contact details are stored securely for administrative review and are never exposed publicly.
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}
