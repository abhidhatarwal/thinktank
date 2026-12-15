import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/services/auth";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  return NextResponse.json({ user: session.user, mode: session.mode });
}
