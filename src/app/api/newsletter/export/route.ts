import { NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/services/auth";
import { listNewsletterSubscribersAdmin } from "@/lib/services/repository";

export async function GET() {
  try {
    await requireRole("admin");
    const rows = await listNewsletterSubscribersAdmin();
    const escape = (v: string | null | undefined) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const header = "ID,Email,Full Name,Research Interests,Status,Consent Given,Created At";
    const lines = rows.map((s) =>
      [s.id, s.email, s.fullName, s.researchInterests.join("; "), s.status, String(s.consentGiven), s.createdAt]
        .map(escape)
        .join(",")
    );
    return new NextResponse([header, ...lines].join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="tdd-newsletter-subscribers.csv"',
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Export failed." }, { status: 500 });
  }
}
