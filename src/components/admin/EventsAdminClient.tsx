"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { TddEvent } from "@/lib/types";
import { formatInstitutionalDate, slugifyText } from "@/lib/utils";

export function EventsAdminClient({ events }: { events: TddEvent[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [eventType, setEventType] = useState<TddEvent["eventType"]>("Roundtable");
  const [format, setFormat] = useState<TddEvent["format"]>("Online");
  const [startsAt, setStartsAt] = useState("2027-01-20T14:00");
  const [registrationLimit, setRegistrationLimit] = useState(120);
  const [venueDetails, setVenueDetails] = useState("");
  const [privateMeetingLink, setPrivateMeetingLink] = useState("");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        slug: slug || slugifyText(title),
        eventType,
        format,
        startsAt: new Date(startsAt).toISOString(),
        timezone: "UTC",
        registrationLimit,
        venueDetails,
        privateMeetingLink: privateMeetingLink || null,
        description,
        status: "upcoming",
        isDemonstration: false,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsg(data.error || "Failed to save event.");
      return;
    }
    setMsg("Event created.");
    setTitle("");
    setSlug("");
    setDescription("");
    router.refresh();
  };

  const cancelEvent = async (ev: TddEvent) => {
    await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...ev,
        status: ev.status === "cancelled" ? "upcoming" : "cancelled",
      }),
    });
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#4A3522] pb-4">
        <h1 className="font-serif-display text-2xl font-bold text-[#111111]">Events &amp; Discussions</h1>
      </div>

      <form onSubmit={handleSubmit} className="border border-[#4A3522] bg-[#ECE2CC] p-6 space-y-4">
        <h2 className="font-serif-display text-lg font-bold text-[#111111]">Schedule New Event</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input required placeholder="Event Title *" value={title} onChange={(e) => { setTitle(e.target.value); setSlug(slugifyText(e.target.value)); }} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
          <input required placeholder="Slug *" value={slug} onChange={(e) => setSlug(slugifyText(e.target.value))} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs font-mono" />
          <select value={eventType} onChange={(e) => setEventType(e.target.value as TddEvent["eventType"])} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs">
            <option value="Roundtable">Roundtable</option>
            <option value="Webinar">Webinar</option>
            <option value="Research Discussion">Research Discussion</option>
            <option value="Public Lecture">Public Lecture</option>
            <option value="Conference">Conference</option>
            <option value="Panel Discussion">Panel Discussion</option>
            <option value="Workshop">Workshop</option>
          </select>
          <select value={format} onChange={(e) => setFormat(e.target.value as TddEvent["format"])} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs">
            <option value="Online">Online</option>
            <option value="In-Person">In-Person</option>
            <option value="Hybrid">Hybrid</option>
          </select>
          <input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
          <input type="number" value={registrationLimit} onChange={(e) => setRegistrationLimit(Number(e.target.value))} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" placeholder="Seat Limit" />
          <input placeholder="Venue or Session Details" value={venueDetails} onChange={(e) => setVenueDetails(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
          <input placeholder="Private Meeting Link (released only to approved registrants)" value={privateMeetingLink} onChange={(e) => setPrivateMeetingLink(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
        </div>
        <textarea required rows={3} placeholder="Event Description *" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
        <button type="submit" className="bg-[#2C1E12] px-5 py-2.5 text-xs font-semibold text-[#F6F1E3] uppercase">Create Event</button>
        {msg && <p className="text-xs font-semibold">{msg}</p>}
      </form>

      <div className="border border-[#4A3522] bg-[#ECE2CC] divide-y divide-[#4A3522]/25">
        {events.map((ev) => (
          <div key={ev.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
            <div>
              <p className="font-semibold text-[#111111]">{ev.title}</p>
              <p className="text-[#4A3522]">
                {ev.eventType} · {formatInstitutionalDate(ev.startsAt)} · {ev.registrationCount ?? 0}/{ev.registrationLimit} · {ev.status}
              </p>
            </div>
            <button type="button" onClick={() => cancelEvent(ev)} className="border border-[#4A3522] px-3 py-1 font-semibold">
              {ev.status === "cancelled" ? "Reopen" : "Cancel Event"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
