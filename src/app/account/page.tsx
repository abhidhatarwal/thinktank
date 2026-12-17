import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Bookmark, ShieldCheck } from "lucide-react";
import { getRoleDisplayName, getRolePortalLabel } from "@/lib/rbac";
import { getCurrentSession } from "@/lib/services/auth";
import { listPublishedArticles, listSavedArticleIds } from "@/lib/services/repository";
import { SignOutButton } from "@/components/auth/SignOutButton";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/auth/login");

  const [savedIds, articlesRes] = await Promise.all([
    listSavedArticleIds(session.user.id),
    listPublishedArticles({ limit: 50 }),
  ]);

  const savedArticles = articlesRes.items.filter((a) => savedIds.includes(a.id));

  return (
    <div className="bg-[#EDE7DB] py-12 text-[#111111]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2C1E12] pb-6">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#4A3522] uppercase">
              Account · {getRoleDisplayName(session.user.roleSlug)}
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#111111]">
              {session.user.fullName}
            </h1>
            <p className="text-xs text-[#2C1E12]">{session.user.email}</p>
          </div>
          <div className="flex items-center gap-3">
            {session.user.roleSlug !== "subscriber" && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 border border-[#2C1E12] bg-[#2C1E12] px-4 py-2 text-xs font-bold text-[#EDE7DB] uppercase hover:bg-[#111111]"
              >
                <ShieldCheck className="h-3.5 w-3.5" /> {getRolePortalLabel(session.user.roleSlug)}
              </Link>
            )}
            <SignOutButton />
          </div>
        </div>

        <section>
          <h2 className="flex items-center gap-2 border-b border-[#2C1E12] pb-2 text-lg font-bold text-[#111111] uppercase tracking-wider">
            <Bookmark className="h-4 w-4 text-[#4A3522]" /> Saved Research Articles
          </h2>
          {savedArticles.length === 0 ? (
            <p className="mt-3 text-sm text-[#2C1E12]">
              You have not bookmarked any articles yet. Browse <Link href="/research" className="underline font-bold text-[#111111]">TDD Research</Link> to save readings.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#4A3522]/30 border border-[#4A3522] bg-[#E4DDD0]">
              {savedArticles.map((a) => (
                <div key={a.id} className="p-4">
                  <Link href={`/research/${a.slug}`} className="text-base font-bold text-[#111111] hover:underline">
                    {a.title}
                  </Link>
                  <p className="mt-1 text-xs text-[#4A3522]">{a.categoryName} · {a.authorName}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
