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
    <div className="space-y-6 text-[#111111]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2C1E12] pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-wider text-[#111111] uppercase">Articles &amp; Manuscripts</h1>
          <p className="text-xs text-[#4A3522]">
            Create drafts, submit manuscripts for review, and manage published analyses.
          </p>
        </div>
        <Link
          href="/admin/articles/new"
          className="border border-[#2C1E12] bg-[#2C1E12] px-4 py-2.5 text-xs font-bold tracking-wider text-[#EDE7DB] uppercase hover:bg-[#111111]"
        >
          + New Article
        </Link>
      </div>

      <div className="overflow-x-auto border border-[#4A3522] bg-[#EDE7DB]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#2C1E12] text-[#EDE7DB] uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">Headline</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A3522]/25">
            {articles.map((a) => (
              <tr key={a.id} className="hover:bg-[#E4DDD0]">
                <td className="px-4 py-3 font-bold text-[#111111]">{a.title}</td>
                <td className="px-4 py-3 text-[#2C1E12]">{a.categoryName}</td>
                <td className="px-4 py-3 text-[#2C1E12]">{a.authorName}</td>
                <td className="px-4 py-3">
                  <span className="border border-[#4A3522] bg-[#E4DDD0] px-2 py-0.5 text-[10px] font-bold text-[#2C1E12] uppercase">
                    {a.status.replace(/_/g, " ")}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#4A3522]">{formatInstitutionalDate(a.updatedAt)}</td>
                <td className="px-4 py-3 space-x-3">
                  <Link href={`/admin/articles/${a.id}`} className="font-bold text-[#111111] underline">
                    Edit
                  </Link>
                  {a.status === "published" && (
                    <Link href={`/research/${a.slug}`} className="text-[#4A3522] underline hover:text-[#111111]">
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
