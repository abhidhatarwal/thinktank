import React from "react";
import type { Metadata } from "next";
import { InstitutionalPolicyView } from "@/components/layout/InstitutionalPolicyView";

export const metadata: Metadata = { title: "Editorial Policy" };
export const dynamic = "force-dynamic";

export default function EditorialPolicyPage() {
  return <InstitutionalPolicyView slug="editorial-policy" />;
}
