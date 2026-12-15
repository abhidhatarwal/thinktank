import React from "react";
import Link from "next/link";
import { getCurrentSession } from "@/lib/services/auth";
import { listArticlesForStaff } from "@/lib/services/repository";
import { formatInstitutionalDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  const session = await getCurrentSession();
  if (!session) return null;
  const articles = await listArticlesForStaff(session.user);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DFD8CA] pb-4">
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#101A2C]">Articles &amp; Manuscripts</h1>
          <p className="text-xs text-[#747D89]">
            Create drafts, submit manuscripts for review, and manage published analyses.
          </p>
        </div>
        <Link
          href="/admin/articles/new"
          className="bg-[#101A2C] px-4 py-2.5 text-xs font-semibold tracking-wider text-white uppercase"
        >
          + New Article
        </Link>
      </div>

      <div className="overflow-x-auto border border-[#DFD8CA] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#101A2C] text-white uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">Headline</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECE7DC]">
            {articles.map((a) => (
              <tr key={a.id} className="hover:bg-[#FAF8F3]">
                <td className="px-4 py-3 font-semibold text-[#101A2C]">{a.title}</td>
                <td className="px-4 py-3 text-[#4A515B]">{a.categoryName}</td>
                <td className="px-4 py-3 text-[#4A515B]">{a.authorName}</td>
                <td className="px-4 py-3">
                  <span className="border border-[#D8D1C5] bg-[#FAF8F3] px-2 py-0.5 text-[10px] font-semibold uppercase">
                    {a.status.replace(/_/g, " ")}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#747D89]">{formatInstitutionalDate(a.updatedAt)}</td>
                <td className="px-4 py-3 space-x-3">
                  <Link href={`/admin/articles/${a.id}`} className="font-semibold text-[#101A2C] underline decoration-[#B69A62]">
                    Edit
                  </Link>
                  {a.status === "published" && (
                    <Link href={`/research/${a.slug}`} className="text-[#747D89] hover:text-[#101A2C]">
                      View
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
