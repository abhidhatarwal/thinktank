import React from "react";
import { redirect } from "next/navigation";
import { NewsletterAdminClient } from "@/components/admin/NewsletterAdminClient";
import { canManageSiteAdministration } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import {
  listNewsletterCampaignsAdmin,
  listNewsletterSubscribersAdmin,
  listPublicPublications,
  listPublishedArticles,
} from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminNewsletterPage() {
  const session = await getCurrentSession();
  if (!session || !canManageSiteAdministration(session.user.roleSlug)) redirect("/admin");

  const [subscribers, campaigns, articlesRes, publications] = await Promise.all([
    listNewsletterSubscribersAdmin(),
    listNewsletterCampaignsAdmin(),
    listPublishedArticles({ limit: 20 }),
    listPublicPublications(),
  ]);

  return (
    <NewsletterAdminClient
      subscribers={subscribers}
      campaigns={campaigns}
      articles={articlesRes.items}
      publications={publications}
    />
  );
}
