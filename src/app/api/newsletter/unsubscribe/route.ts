import { NextResponse } from "next/server";
import { unsubscribeByToken } from "@/lib/services/repository";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");
  if (!token) {
    return NextResponse.redirect(new URL("/newsletter?status=invalid", req.url));
  }
  const sub = await unsubscribeByToken(token);
  if (!sub) {
    return NextResponse.redirect(new URL("/newsletter?status=invalid", req.url));
  }
  return NextResponse.redirect(new URL("/newsletter?status=unsubscribed", req.url));
}
