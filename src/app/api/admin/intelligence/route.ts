import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/services/auth";
import { upsertCountryProfile, upsertDataset, upsertIntelligenceEntry } from "@/lib/services/repository";

const entrySchema = z.object({
  kind: z.literal("intelligence_entry"),
  id: z.string().optional(),
  slug: z.string().min(3).regex(/^[a-z0-9-]+$/),
  headline: z.string().min(5).max(240),
  entryType: z.enum(["situation_monitor", "osint_research"]),
  countryOrRegion: z.string().min(2).max(120),
  regionId: z.string().optional().nullable(),
  subject: z.string().min(2).max(120),
  verificationStatus: z.enum(["verified_public_record", "corroborated_osint", "developing_unverified", "archived_record"]),
  confidenceAssessment: z.enum(["High", "Moderate", "Low", "Preliminary"]),
  analyticalContext: z.string().min(20),
  verificationMethodology: z.string().optional().nullable(),
  geolocationNote: z.string().optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).default("published"),
});

const countrySchema = z.object({
  kind: z.literal("country_profile"),
  id: z.string().optional(),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  name: z.string().min(2),
  isoCode: z.string().length(2),
  regionId: z.string().optional().nullable(),
  capital: z.string().optional().nullable(),
  overview: z.string().min(20),
  politicalSystem: z.string().min(10),
  economySummary: z.string().min(10),
  foreignRelations: z.string().min(10),
  strategicPartnerships: z.string().min(10),
  defencePolicy: z.string().min(10),
  historicalContext: z.string().min(10),
  status: z.enum(["draft", "published", "archived"]).default("published"),
  isDemonstration: z.boolean().default(false),
});

const datasetSchema = z.object({
  kind: z.literal("dataset"),
  id: z.string().optional(),
  slug: z.string().min(3).regex(/^[a-z0-9-]+$/),
  title: z.string().min(4),
  category: z.string().min(2),
  description: z.string().min(10),
  methodology: z.string().min(10),
  limitations: z.string().min(10),
  coveragePeriod: z.string().min(2),
  lastUpdatedLabel: z.string().min(2),
  chartType: z.enum(["bar", "line", "doughnut", "radar"]).default("bar"),
  labels: z.array(z.string()).min(1),
  datasetLabel: z.string().min(1),
  values: z.array(z.number()).min(1),
  status: z.enum(["draft", "published", "archived"]).default("published"),
});

export async function POST(req: Request) {
  try {
    const session = await requireRole("editor");
    const body = await req.json().catch(() => null);

    if (body?.kind === "intelligence_entry") {
      const parsed = entrySchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid entry." }, { status: 400 });
      const saved = await upsertIntelligenceEntry(session.user, {
        ...parsed.data,
        occurredAt: new Date().toISOString(),
        sources: [],
      });
      return NextResponse.json({ entry: saved }, { status: 201 });
    }

    if (body?.kind === "country_profile") {
      const parsed = countrySchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid country." }, { status: 400 });
      const saved = await upsertCountryProfile(session.user, {
        ...parsed.data,
        majorDevelopments: [],
        indicators: { tradeOpenness: 50, digitalReadiness: 50, maritimeIndex: 50 },
      });
      return NextResponse.json({ country: saved }, { status: 201 });
    }

    if (body?.kind === "dataset") {
      const parsed = datasetSchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid dataset." }, { status: 400 });
      const saved = await upsertDataset(session.user, {
        id: parsed.data.id,
        slug: parsed.data.slug,
        title: parsed.data.title,
        category: parsed.data.category,
        description: parsed.data.description,
        methodology: parsed.data.methodology,
        limitations: parsed.data.limitations,
        coveragePeriod: parsed.data.coveragePeriod,
        lastUpdatedLabel: parsed.data.lastUpdatedLabel,
        chartType: parsed.data.chartType,
        seriesData: {
          labels: parsed.data.labels,
          datasets: [{ label: parsed.data.datasetLabel, data: parsed.data.values }],
        },
        tabularData: parsed.data.labels.map((label, i) => ({ label, value: parsed.data.values[i] ?? 0 })),
        sources: [],
        status: parsed.data.status,
      });
      return NextResponse.json({ dataset: saved }, { status: 201 });
    }

    return NextResponse.json({ error: "Unsupported kind." }, { status: 400 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to save intelligence record." }, { status: 500 });
  }
}
