import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Calendar, MapPin, ShieldCheck } from "lucide-react";
import { EventRegistrationForm } from "@/components/events/EventRegistrationForm";
import { getEventBySlug } from "@/lib/services/repository";
import { formatInstitutionalDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const ev = await getEventBySlug(slug);
  if (!ev) return { title: "Event Not Found" };
  return { title: ev.title, description: ev.description };
}

export default async function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // Never expose privateMeetingLink on public event detail pages
  const ev = await getEventBySlug(slug, false);
  if (!ev) notFound();

  const isClosed = ev.status !== "upcoming" || (ev.registrationCount ?? 0) >= ev.registrationLimit;

  return (
    <div className="bg-[#F6F1E3] text-[#111111]">
      <section className="border-b-2 border-[#111111] bg-[#F6F1E3] py-10 sm:py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 text-center">
            <p className="font-serif-display text-[11px] font-semibold tracking-[0.34em] text-[#111111]/80 uppercase">
              Thuggee and Dacoity · Proceedings &amp; Lectures
            </p>
            <div className="mx-auto mt-2 w-40 border-t border-[#111111]/50" />
          </div>
          <Link href="/events" className="font-typewriter inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#3B2E22] uppercase hover:text-[#2C1E12]">
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Events Archive
          </Link>
          <div className="font-typewriter mt-5 flex flex-wrap gap-2 text-xs">
            <span className="border border-[#4A3522] bg-[#ECE2CC] px-2.5 py-0.5 font-bold text-[#2C1E12] uppercase">
              {ev.eventType}
            </span>
            <span className="border border-[#8A7359] px-2.5 py-0.5 text-[#3B2E22]">{ev.format}</span>
          </div>
          <h1 className="font-serif-display mt-3 text-3xl font-semibold text-[#2C1E12] sm:text-4xl">{ev.title}</h1>
          <div className="font-typewriter mt-5 flex flex-wrap gap-6 text-xs text-[#3B2E22]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#4A3522]" />
              {formatInstitutionalDate(ev.startsAt)} · {new Date(ev.startsAt).toISOString().slice(11, 16)} {ev.timezone}
            </span>
            {ev.venueDetails && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#4A3522]" />
                {ev.venueDetails}
              </span>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-8">
          <div>
            <h2 className="font-serif-display text-2xl font-bold text-[#2C1E12]">Overview</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#111111]">{ev.description}</p>
          </div>

          {ev.speakers.length > 0 && (
            <div>
              <h2 className="font-serif-display text-2xl font-bold text-[#2C1E12]">Speakers &amp; Chairs</h2>
              <div className="mt-4 space-y-3">
                {ev.speakers.map((sp) => (
                  <div key={sp.id} className="border border-[#8A7359] bg-[#F6F1E3] p-4">
                    <p className="font-serif-display text-base font-bold text-[#2C1E12]">{sp.speakerName}</p>
                    <p className="text-xs text-[#3B2E22]">
                      {sp.speakerRole}
                      {sp.organisation ? ` · ${sp.organisation}` : ""}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-start gap-3 border border-[#8A7359] bg-[#ECE2CC] p-4 text-xs text-[#2C1E12]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#4A3522]" />
            <p>
              Private meeting access links are issued strictly to approved registrants via email confirmation and are never exposed publicly.
            </p>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="border border-[#2C1E12] bg-[#F6F1E3] p-6">
            <h2 className="font-serif-display text-xl font-bold text-[#2C1E12]">Register to Attend</h2>
            <p className="mt-1 mb-5 text-xs text-[#3B2E22]">
              Seats reserved: {ev.registrationCount ?? 0} of {ev.registrationLimit}
            </p>
            <EventRegistrationForm eventId={ev.id} disabled={isClosed} />
          </div>
        </aside>
      </div>
    </div>
  );
}
