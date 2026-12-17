import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { ComingSoonNotice } from "@/components/ui/ComingSoonNotice";
import { EditorialPageHeader } from "@/components/ui/EditorialPageHeader";
import { listEvents } from "@/lib/services/repository";
import { formatInstitutionalDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Events & Discussions",
  description: "Webinars, roundtables, workshops, public lectures, and research discussions hosted by TDD.",
};

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const events = await listEvents(false);

  return (
    <div className="bg-[#EDE7DB] text-[#111111]">
      <EditorialPageHeader
        kicker="Dialogues & Seminars"
        title="Events & Discussions"
        description="Institutional roundtables, public lectures, methodological workshops, and conferences."
      />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        {events.length === 0 ? (
          <ComingSoonNotice
            section="Upcoming Dialogues"
            heading="Coming Soon"
            description="Upcoming roundtables, public lectures, and research seminars will be announced shortly."
          />
        ) : (
          events.map((ev) => (
            <article key={ev.id} className="grid gap-6 border border-[#8A7359] bg-[#EDE7DB] p-6 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-8">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="bg-[#2C1E12] px-2.5 py-0.5 font-semibold text-white uppercase">
                    {ev.eventType}
                  </span>
                  <span className="border border-[#4A3522] px-2.5 py-0.5 font-semibold text-[#2C1E12]">
                    {ev.format}
                  </span>
                  <span className="text-[#3B2E22] uppercase">{ev.status}</span>
                </div>
                <Link href={`/events/${ev.slug}`} className="mt-3 block">
                  <h2 className="font-serif-display text-2xl font-bold text-[#2C1E12] hover:text-[#4A3522]">
                    {ev.title}
                  </h2>
                </Link>
                <p className="mt-2 text-sm leading-relaxed text-[#3B2E22]">{ev.description}</p>
                <div className="mt-4 flex flex-wrap gap-5 text-xs text-[#111111]">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#4A3522]" />
                    {formatInstitutionalDate(ev.startsAt)} ({ev.timezone})
                  </span>
                  {ev.venueDetails && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#4A3522]" />
                      {ev.venueDetails}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-col justify-between border-t border-[#8A7359] pt-4 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                <div className="text-xs text-[#3B2E22]">
                  <p className="font-semibold text-[#2C1E12]">Registration Capacity</p>
                  <p className="mt-1">
                    {ev.registrationCount ?? 0} / {ev.registrationLimit} registered
                  </p>
                </div>
                <Link
                  href={`/events/${ev.slug}`}
                  className="mt-4 inline-flex items-center justify-center gap-2 bg-[#2C1E12] px-5 py-3 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#111111]"
                >
                  Event Details &amp; Register <ArrowRight className="h-3.5 w-3.5 text-[#4A3522]" />
                </Link>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
