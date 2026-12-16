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
    <div className="space-y-8 text-[#111111]">
      <div className="border-b border-[#2C1E12] pb-4">
        <h1 className="text-2xl font-bold tracking-wider text-[#111111] uppercase">SEO &amp; Discoverability Management</h1>
        <p className="text-xs text-[#4A3522]">
          XML Sitemap (`/sitemap.xml`), Robots (`/robots.txt`), RSS (`/rss.xml`), and article indexability controls.
        </p>
      </div>

      <div className="border border-[#4A3522] bg-[#ECE2CC] p-6 space-y-2 text-xs">
        <div className="flex items-center justify-between border-b border-[#2C1E12] pb-2">
          <h2 className="text-base font-bold tracking-wider text-[#111111] uppercase">Global SEO Defaults</h2>
          <Link href="/admin/settings" className="font-bold underline text-[#111111]">Edit in General Settings</Link>
        </div>
        <p><strong>Default Title:</strong> {settings.seoDefaultTitle}</p>
        <p><strong>Default Description:</strong> {settings.seoDefaultDescription}</p>
        <div className="pt-2 flex flex-wrap gap-4">
          <a href="/sitemap.xml" target="_blank" className="underline font-bold text-[#111111]">Inspect sitemap.xml</a>
          <a href="/robots.txt" target="_blank" className="underline font-bold text-[#111111]">Inspect robots.txt</a>
          <a href="/rss.xml" target="_blank" className="underline font-bold text-[#111111]">Inspect rss.xml</a>
        </div>
      </div>

      <div className="overflow-x-auto border border-[#4A3522] bg-[#F6F1E3]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#2C1E12] text-[#F6F1E3] uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">Article</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Indexable</th>
              <th className="px-4 py-3">SEO Title</th>
              <th className="px-4 py-3">Edit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A3522]/25">
            {articles.map((a) => (
              <tr key={a.id} className="hover:bg-[#ECE2CC]">
                <td className="px-4 py-3 font-bold text-[#111111]">{a.title}</td>
                <td className="px-4 py-3 uppercase">{a.status}</td>
                <td className="px-4 py-3">{a.status === "published" && a.isIndexable ? "Indexed" : "Noindex / Draft"}</td>
                <td className="px-4 py-3 text-[#4A3522]">{a.seoTitle || "Uses article headline"}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/articles/${a.id}`} className="underline font-bold text-[#111111]">Configure</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
