"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";

interface AiResponse {
  configured: boolean;
  label: string;
  answer: string;
  citations: Array<{ title: string; href: string; type: string }>;
}

export function ResearchAssistantWidget() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<AiResponse | null>(null);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "ask", question }),
      });
      if (res.ok) {
        setResponse((await res.json()) as AiResponse);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border border-[#DFD8CA] bg-[#FAF8F3] p-6">
      <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#B69A62] uppercase">
        <Sparkles className="h-4 w-4" />
        TDD Research Archive Assistant
      </div>
      <p className="mt-1.5 text-xs text-[#4A515B]">
        Query published TDD research and publications. Outputs cite indexed TDD documents and distinguish verified records from analytical inference.
      </p>

      <form onSubmit={handleAsk} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about maritime chokepoints, critical minerals, OSINT verification..."
          className="flex-1 border border-[#D8D1C5] bg-white px-3.5 py-2 text-sm text-[#17191D] focus:border-[#101A2C] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-[#101A2C] px-5 py-2 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#1E2E4A] disabled:opacity-60"
        >
          {loading ? "Querying..." : "Query Archive"}
        </button>
      </form>

      {response && (
        <div className="mt-4 border border-[#E5DFD3] bg-white p-4">
          <p className="font-label-meta text-[10px] font-semibold tracking-wider text-[#B69A62] uppercase">
            {response.label}
          </p>
          <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#17191D]">
            {response.answer}
          </p>
          {response.citations.length > 0 && (
            <div className="mt-3 border-t border-[#ECE7DC] pt-3">
              <p className="text-[11px] font-semibold text-[#101A2C]">Cited TDD Records:</p>
              <ul className="mt-1.5 space-y-1 text-xs">
                {response.citations.map((c) => (
                  <li key={c.href}>
                    <Link href={c.href} className="text-[#101A2C] underline decoration-[#B69A62]">
                      [{c.type}] {c.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
