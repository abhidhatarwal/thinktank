import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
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
    <div className="bg-white">
      <section className="bg-[#101A2C] py-14 text-white border-b-2 border-[#B69A62]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="font-label-meta text-xs font-semibold tracking-[0.22em] text-[#B69A62] uppercase">
            Dialogues &amp; Seminars
          </p>
          <h1 className="font-serif-display mt-2 text-4xl font-bold">Events &amp; Discussions</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#E7E2D8]">
            Institutional roundtables, public lectures, methodological workshops, and conferences. Events marked as Demonstration Events illustrate registration and attendee approval workflows.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        {events.map((ev) => (
          <article key={ev.id} className="grid gap-6 border border-[#DFD8CA] bg-[#FAF8F3] p-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="bg-[#101A2C] px-2.5 py-0.5 font-semibold text-white uppercase">
                  {ev.eventType}
                </span>
                <span className="border border-[#B69A62] px-2.5 py-0.5 font-semibold text-[#101A2C]">
                  {ev.format}
                </span>
                <span className="text-[#747D89] uppercase">{ev.status}</span>
              </div>
              <Link href={`/events/${ev.slug}`} className="mt-3 block">
                <h2 className="font-serif-display text-2xl font-bold text-[#101A2C] hover:text-[#B69A62]">
                  {ev.title}
                </h2>
              </Link>
              <p className="mt-2 text-sm leading-relaxed text-[#4A515B]">{ev.description}</p>
              <div className="mt-4 flex flex-wrap gap-5 text-xs text-[#17191D]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#B69A62]" />
                  {formatInstitutionalDate(ev.startsAt)} ({ev.timezone})
                </span>
                {ev.venueDetails && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#B69A62]" />
                    {ev.venueDetails}
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-col justify-between border-t border-[#E5DFD3] pt-4 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <div className="text-xs text-[#4A515B]">
                <p className="font-semibold text-[#101A2C]">Registration Capacity</p>
                <p className="mt-1">
                  {ev.registrationCount ?? 0} / {ev.registrationLimit} registered
                </p>
              </div>
              <Link
                href={`/events/${ev.slug}`}
                className="mt-4 inline-flex items-center justify-center gap-2 bg-[#101A2C] px-5 py-3 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#1E2E4A]"
              >
                Event Details &amp; Register <ArrowRight className="h-3.5 w-3.5 text-[#B69A62]" />
              </Link>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
