import { NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/services/auth";
import { sendInstitutionalEmail } from "@/lib/services/email";
import { listContributors, upsertContributor } from "@/lib/services/repository";
import { contributorUpsertSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get("scope") === "admin") {
    try {
      await requireRole("admin");
      const items = await listContributors(true);
      return NextResponse.json({ items });
    } catch (err) {
      if (err instanceof AuthError) {
        return NextResponse.json({ error: err.message }, { status: err.status });
      }
      return NextResponse.json({ error: "Error loading contributors." }, { status: 500 });
    }
  }
  const items = await listContributors(false);
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  try {
    const session = await requireRole("admin");
    const body = await req.json().catch(() => null);
    const parsed = contributorUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Validation failed." }, { status: 400 });
    }

    const id = typeof body?.id === "string" ? body.id : undefined;
    const contributor = await upsertContributor(session.user, { ...parsed.data, id });

    if (!id && typeof body?.email === "string" && body.email.includes("@")) {
      await sendInstitutionalEmail({
        kind: "contributor_invitation",
        to: body.email,
        subject: "TDD Contributor Profile Published",
        previewText: `Your contributor profile on TDD has been created (${contributor.roleTitle}).`,
        heading: "Contributor Directory Profile Created",
        bodyParagraphs: [
          `Dear ${contributor.fullName},`,
          `An institutional contributor profile (${contributor.roleTitle}) has been established in the TDD contributor directory.`,
        ],
      });
    }

    return NextResponse.json({ contributor }, { status: id ? 200 : 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to save contributor." }, { status: 500 });
  }
}
