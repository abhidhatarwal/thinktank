import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { canApproveOrPublishArticle } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { getSiteSettings, listArticlesForStaff } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminSeoPage() {
  const session = await getCurrentSession();
  if (!session || !canApproveOrPublishArticle(session.user.roleSlug)) redirect("/admin");

  const [settings, articles] = await Promise.all([
    getSiteSettings(),
    listArticlesForStaff(session.user),
  ]);

  return (
    <div className="space-y-8">
      <div className="border-b border-[#DFD8CA] pb-4">
        <h1 className="font-serif-display text-2xl font-bold text-[#101A2C]">SEO &amp; Discoverability Management</h1>
        <p className="text-xs text-[#747D89]">
          XML Sitemap (`/sitemap.xml`), Robots (`/robots.txt`), RSS (`/rss.xml`), and article indexability controls.
        </p>
      </div>

      <div className="border border-[#DFD8CA] bg-white p-6 space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-lg font-bold text-[#101A2C]">Global SEO Defaults</h2>
          <Link href="/admin/settings" className="font-semibold underline text-[#101A2C]">Edit in General Settings</Link>
        </div>
        <p><strong>Default Title:</strong> {settings.seoDefaultTitle}</p>
        <p><strong>Default Description:</strong> {settings.seoDefaultDescription}</p>
        <div className="pt-2 flex gap-4">
          <a href="/sitemap.xml" target="_blank" className="underline text-[#101A2C]">Inspect sitemap.xml</a>
          <a href="/robots.txt" target="_blank" className="underline text-[#101A2C]">Inspect robots.txt</a>
          <a href="/rss.xml" target="_blank" className="underline text-[#101A2C]">Inspect rss.xml</a>
        </div>
      </div>

      <div className="overflow-x-auto border border-[#DFD8CA] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#101A2C] text-white uppercase">
            <tr>
              <th className="px-4 py-3">Article</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Indexable</th>
              <th className="px-4 py-3">SEO Title</th>
              <th className="px-4 py-3">Edit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECE7DC]">
            {articles.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3 font-semibold text-[#101A2C]">{a.title}</td>
                <td className="px-4 py-3 uppercase">{a.status}</td>
                <td className="px-4 py-3">{a.status === "published" && a.isIndexable ? "Indexed" : "Noindex / Draft"}</td>
                <td className="px-4 py-3 text-[#747D89]">{a.seoTitle || "Uses article headline"}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/articles/${a.id}`} className="underline text-[#101A2C]">Configure</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
