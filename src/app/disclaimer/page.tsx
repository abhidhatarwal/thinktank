import React from "react";
import type { Metadata } from "next";
import { InstitutionalPolicyView } from "@/components/layout/InstitutionalPolicyView";

export const metadata: Metadata = { title: "Research Disclaimer" };
export const dynamic = "force-dynamic";

export default function DisclaimerPage() {
  return <InstitutionalPolicyView slug="disclaimer" />;
}
