import React from "react";
import type { Metadata } from "next";
import { Mail, ShieldCheck } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { getSiteSettings } from "@/lib/services/repository";

export const metadata: Metadata = {
  title: "Contact & Collaboration",
  description: "Contact the Thuggee and Dacoity Department for research collaboration, academic partnerships, media, and guest contributions.",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <div className="bg-white">
      <section className="bg-[#101A2C] py-14 text-white border-b-2 border-[#B69A62]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="font-label-meta text-xs font-semibold tracking-[0.22em] text-[#B69A62] uppercase">
            Institutional Desk
          </p>
          <h1 className="font-serif-display mt-2 text-4xl font-bold">Contact &amp; Collaboration</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#E7E2D8]">
            Direct enquiries regarding research collaboration, academic partnerships, media requests, guest manuscripts, or institutional events.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 border border-[#DFD8CA] bg-[#FAF8F3] p-6 sm:p-8">
          <h2 className="font-serif-display text-2xl font-bold text-[#101A2C] mb-5">Send an Enquiry</h2>
          <ContactForm />
        </div>

        <aside className="lg:col-span-5 space-y-6">
          <div className="border border-[#DFD8CA] bg-white p-6">
            <h2 className="font-serif-display text-xl font-bold text-[#101A2C]">Direct Correspondence</h2>
            <div className="mt-4 space-y-3 text-sm text-[#4A515B]">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#B69A62]" />
                <span>General: <strong className="text-[#101A2C]">{settings.contactEmail}</strong></span>
              </p>
              {settings.pressEmail && (
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#B69A62]" />
                  <span>Media: <strong className="text-[#101A2C]">{settings.pressEmail}</strong></span>
                </p>
              )}
            </div>
          </div>

          <div className="border border-[#DFD8CA] bg-[#F4F0E7] p-6 text-xs leading-relaxed text-[#101A2C]">
            <div className="flex items-center gap-2 font-semibold uppercase tracking-wider">
              <ShieldCheck className="h-4 w-4 text-[#B69A62]" /> Confidentiality &amp; Privacy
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
