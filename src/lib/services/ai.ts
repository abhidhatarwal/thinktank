import { isAiConfigured } from "../supabase/config";
import type { Article, Publication } from "../types";

export interface AiResearchAnswer {
  configured: boolean;
  label: string;
  answer: string;
  citations: Array<{ title: string; href: string; type: "Article" | "Publication" }>;
}

/**
 * Optional server-side AI research assistant.
 * Answers strictly from published, indexed TDD materials and clearly labels AI output.
 * Never auto-publishes content and gracefully falls back to keyword citation retrieval if no API key is configured.
 */
export async function queryPublishedResearchAssistant(params: {
  question: string;
  articles: Article[];
  publications: Publication[];
}): Promise<AiResearchAnswer> {
  const qTerms = params.question
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2);

  const scoredArticles = params.articles
    .filter((a) => a.status === "published")
    .map((a) => {
      const hay = `${a.title} ${a.subtitle ?? ""} ${a.abstract} ${a.bodyMarkdown}`.toLowerCase();
      const score = qTerms.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
      return { item: a, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const scoredPubs = params.publications
    .filter((p) => p.status === "published" && p.isPublic)
    .map((p) => {
      const hay = `${p.title} ${p.abstract} ${p.keywords.join(" ")}`.toLowerCase();
      const score = qTerms.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
      return { item: p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  const citations: AiResearchAnswer["citations"] = [
    ...scoredArticles.map((x) => ({
      title: x.item.title,
      href: `/research/${x.item.slug}`,
      type: "Article" as const,
    })),
    ...scoredPubs.map((x) => ({
      title: x.item.title,
      href: `/publications/${x.item.slug}`,
      type: "Publication" as const,
    })),
  ];

  if (!isAiConfigured()) {
    if (citations.length === 0) {
      return {
        configured: false,
        label: "Index Retrieval Mode (No External AI Key Configured)",
        answer:
          "No published TDD research directly matched those keywords. Try broadening your query to geopolitics, maritime corridors, critical minerals, OSINT verification, or defence readiness.",
        citations: [],
      };
    }

    const excerpts = scoredArticles
      .map((x) => `• ${x.item.title}: ${x.item.abstract}`)
      .concat(scoredPubs.map((x) => `• ${x.item.title}: ${x.item.abstract}`));

    return {
      configured: false,
      label: "Index Retrieval Mode (No External AI Key Configured — Grounded Excerpts Only)",
      answer: `Relevant published TDD records retrieved from the indexed archive:\n\n${excerpts.join("\n\n")}`,
      citations,
    };
  }

  const contextBlock = [
    ...scoredArticles.map(
      (x) => `[Article: ${x.item.title} (/research/${x.item.slug})]\n${x.item.abstract}\n${x.item.bodyMarkdown.slice(0, 1200)}`
    ),
    ...scoredPubs.map((x) => `[Publication: ${x.item.title} (/publications/${x.item.slug})]\n${x.item.abstract}`),
  ].join("\n\n---\n\n");

  if (!contextBlock.trim()) {
    return {
      configured: true,
      label: "AI-Assisted Research Summary (Requires Verification Against Cited Sources)",
      answer:
        "No published TDD documents in the current index contain sufficient evidence to answer that question. TDD does not fabricate references or speculate beyond indexed material.",
      citations: [],
    };
  }

  const model = process.env.AI_MODEL || "gpt-4o-mini";
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You are the TDD Research Assistant. Answer ONLY using the provided published TDD excerpts. Distinguish verified facts from analytical hypotheses. Never invent references or citations. Cite document titles explicitly.",
        },
        {
          role: "user",
          content: `Question: ${params.question}\n\nIndexed TDD Material:\n${contextBlock}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    return {
      configured: true,
      label: "Index Fallback (AI Request Unsuccessful)",
      answer: "The external AI provider returned an error; displaying directly indexed TDD abstracts instead.",
      citations,
    };
  }

  const json = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  return {
    configured: true,
    label: "AI-Generated Research Synthesis (Grounded in Published TDD Sources — Verify Against Originals)",
    answer: json.choices?.[0]?.message?.content?.trim() || "No response generated.",
    citations,
  };
}

export async function generateEditorialDraftSummary(params: {
  title: string;
  bodyMarkdown: string;
}): Promise<{ aiGenerated: boolean; summary: string; suggestedTags: string[] }> {
  const plain = params.bodyMarkdown.replace(/[#>*`|-]/g, " ").replace(/\s+/g, " ").trim();
  const heuristicSummary = plain.slice(0, 280) + (plain.length > 280 ? "…" : "");

  if (!isAiConfigured()) {
    return {
      aiGenerated: false,
      summary: heuristicSummary,
      suggestedTags: [],
    };
  }

  try {
    const model = process.env.AI_MODEL || "gpt-4o-mini";
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "Produce a 2-sentence objective institutional abstract for editorial review, plus up to 4 concise research tags as JSON: {\"summary\": \"...\", \"suggestedTags\": [\"...\"]}.",
          },
          {
            role: "user",
            content: `Title: ${params.title}\n\nBody:\n${params.bodyMarkdown.slice(0, 3500)}`,
          },
        ],
      }),
    });

    if (!res.ok) return { aiGenerated: false, summary: heuristicSummary, suggestedTags: [] };
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const text = data.choices?.[0]?.message?.content || "";
    const parsed = JSON.parse(text) as { summary?: string; suggestedTags?: string[] };
    return {
      aiGenerated: true,
      summary: parsed.summary || heuristicSummary,
      suggestedTags: Array.isArray(parsed.suggestedTags) ? parsed.suggestedTags.slice(0, 4) : [],
    };
  } catch {
    return { aiGenerated: false, summary: heuristicSummary, suggestedTags: [] };
  }
}
