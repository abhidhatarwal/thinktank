import { NextResponse } from "next/server";
import { escapeCsvCell } from "@/lib/security";
import { AuthError, requireRole } from "@/lib/services/auth";
import { listEventRegistrationsAdmin } from "@/lib/services/repository";

export async function GET(req: Request) {
  try {
    await requireRole("admin");
    const { searchParams } = new URL(req.url);
    const eventId = searchParams.get("eventId") || undefined;
    const rows = await listEventRegistrationsAdmin(eventId);
    const header = "Registration ID,Event,Full Name,Email,Organisation,Role,Approval Status,Registered At";
    const lines = rows.map((r) =>
      [r.id, r.eventTitle, r.fullName, r.email, r.organisation, r.roleTitle, r.approvalStatus, r.registeredAt]
        .map(escapeCsvCell)
        .join(",")
    );
    const csv = [header, ...lines].join("\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="tdd-event-registrations.csv"',
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Export failed." }, { status: 500 });
  }
}
