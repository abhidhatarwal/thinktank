import { NextResponse } from "next/server";
import { getIntegrationStatus } from "@/lib/supabase/config";

export async function GET() {
  const status = getIntegrationStatus();
  return NextResponse.json({
    ok: true,
    institution: "Thuggee and Dacoity Department (TDD)",
    integrations: status,
  });
}
