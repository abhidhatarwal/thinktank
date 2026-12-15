import React from "react";
import type { Metadata } from "next";
import { InstitutionalPolicyView } from "@/components/layout/InstitutionalPolicyView";

export const metadata: Metadata = { title: "Cookie Policy" };
export const dynamic = "force-dynamic";

export default function CookiePolicyPage() {
  return <InstitutionalPolicyView slug="cookie-policy" />;
}
