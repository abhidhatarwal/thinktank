import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/services/auth";
import { updateContactEnquiryStatus } from "@/lib/services/repository";

const patchSchema = z.object({
  status: z.enum(["new", "in_review", "responded", "archived", "spam"]),
  adminNotes: z.string().max(2000).optional(),
});

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireRole("admin");
    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }
    const updated = await updateContactEnquiryStatus(session.user, id, parsed.data.status, parsed.data.adminNotes);
    if (!updated) return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    return NextResponse.json({ enquiry: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Update failed." }, { status: 500 });
  }
}
