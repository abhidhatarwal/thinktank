import React from "react";
import type { Metadata } from "next";
import { InstitutionalPolicyView } from "@/components/layout/InstitutionalPolicyView";

export const metadata: Metadata = { title: "Terms of Use" };
export const dynamic = "force-dynamic";

export default function TermsOfUsePage() {
  return <InstitutionalPolicyView slug="terms-of-use" />;
}
