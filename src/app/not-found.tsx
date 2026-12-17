import React from "react";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <section className="bg-[#EDE7DB] py-24">
      <div className="mx-auto max-w-2xl px-4 text-center">
        <p className="font-label-meta text-xs font-semibold tracking-[0.25em] text-[#4A3522] uppercase">
          Error 404 · Record Not Located
        </p>
        <h1 className="font-serif-display mt-3 text-4xl font-bold text-[#2C1E12]">
          The Requested Page Could Not Be Found
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#3B2E22]">
          The publication, dossier, or route you requested may have been archived, moved, or restricted to authorised editorial reviewers.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="bg-[#2C1E12] px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase">
            Return Home
          </Link>
          <Link href="/search" className="border border-[#2C1E12] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#2C1E12] uppercase">
            Search Archive
          </Link>
        </div>
      </div>
    </section>
  );
}
