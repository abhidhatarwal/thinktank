"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, FilePlus, Save, Send, Sparkles, Upload } from "lucide-react";
import { canApproveOrPublishArticle } from "@/lib/rbac";
import type {
  Article,
  ArticleCategory,
  ArticleStatus,
  ArticleVersion,
  Contributor,
  ResearchArea,
  RoleSlug,
} from "@/lib/types";
import { slugifyText } from "@/lib/utils";

interface ArticleEditorProps {
  article?: Article;
  versions?: ArticleVersion[];
  categories: ArticleCategory[];
  researchAreas: ResearchArea[];
  contributors: Contributor[];
  userRole: RoleSlug;
}

export function ArticleEditorClient({
  article,
  versions = [],
  categories,
  researchAreas,
  contributors,
  userRole,
}: ArticleEditorProps) {
  const router = useRouter();
  const isEditorPlus = canApproveOrPublishArticle(userRole);

  const [title, setTitle] = useState(article?.title || "");
  const [slug, setSlug] = useState(article?.slug || "");
  const [subtitle, setSubtitle] = useState(article?.subtitle || "");
  const [abstract, setAbstract] = useState(article?.abstract || "");
  const [bodyMarkdown, setBodyMarkdown] = useState(
    article?.bodyMarkdown || "## Introduction\n\nBegin your analysis here.\n\n## Key Findings\n\n"
  );
  const [coverImageUrl, setCoverImageUrl] = useState(article?.coverImageUrl || "/covers/cover-maritime.svg");
  const [categoryId, setCategoryId] = useState(article?.categoryId || categories[0]?.id || "");
  const [researchAreaId, setResearchAreaId] = useState(article?.researchAreaId || researchAreas[0]?.id || "");
  const [contributorId, setContributorId] = useState(article?.contributorId || contributors[0]?.id || "");
  const [articleType, setArticleType] = useState<Article["articleType"]>(article?.articleType || "analysis");
  const [status, setStatus] = useState<ArticleStatus>(article?.status || "draft");
  const [isFeatured, setIsFeatured] = useState(article?.isFeatured || false);
  const [isTddPerspective, setIsTddPerspective] = useState(article?.isTddPerspective || false);
  const [scheduledFor, setScheduledFor] = useState(article?.scheduledFor?.slice(0, 16) || "");
  const [seoTitle, setSeoTitle] = useState(article?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(article?.seoDescription || "");
  const [isIndexable, setIsIndexable] = useState(article?.isIndexable ?? true);
  const [changeSummary, setChangeSummary] = useState("");
  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const autosaveKey = `tdd_editor_autosave_${article?.id || "new"}`;

  // Autosave draft locally every 8 seconds on change
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        window.localStorage.setItem(
          autosaveKey,
          JSON.stringify({ title, subtitle, abstract, bodyMarkdown, savedAt: new Date().toISOString() })
        );
        setAutosaveStatus(`Autosaved locally at ${new Date().toLocaleTimeString()}`);
      } catch {
        // ignore storage errors
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [title, subtitle, abstract, bodyMarkdown, autosaveKey]);

  const insertSnippet = (snippet: string) => {
    setBodyMarkdown((prev) => `${prev}\n${snippet}\n`);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("altText", title || file.name);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (res.ok) {
      const data = (await res.json()) as { asset: { publicUrl: string; fileName: string } };
      setCoverImageUrl(data.asset.publicUrl);
      insertSnippet(`![${data.asset.fileName}](${data.asset.publicUrl})`);
      setFeedback({ ok: true, msg: "Image uploaded and inserted." });
    } else {
      const err = (await res.json()) as { error?: string };
      setFeedback({ ok: false, msg: err.error || "Upload failed." });
    }
  };

  const handleAiSummary = async () => {
    const res = await fetch("/api/ai/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "summarize", title, bodyMarkdown }),
    });
    if (res.ok) {
      const data = (await res.json()) as { summary: string; aiGenerated: boolean };
      setAbstract(data.summary);
      setFeedback({
        ok: true,
        msg: data.aiGenerated
          ? "AI draft abstract generated. Human editorial review required before publication."
          : "Draft abstract extracted from manuscript text (no external AI key configured).",
      });
    }
  };

  const saveArticle = async (targetStatus: ArticleStatus) => {
    setFeedback(null);
    setSaving(true);
    try {
      const payload = {
        id: article?.id,
        title,
        slug: slug || slugifyText(title),
        subtitle: subtitle || null,
        abstract,
        bodyMarkdown,
        coverImageUrl,
        categoryId: categoryId || null,
        researchAreaId: researchAreaId || null,
        contributorId: contributorId || null,
        articleType,
        status: targetStatus,
        isFeatured,
        isTddPerspective,
        scheduledFor: scheduledFor ? new Date(scheduledFor).toISOString() : null,
        seoTitle: seoTitle || null,
        seoDescription: seoDescription || null,
        isIndexable,
        changeSummary: changeSummary || `Saved with status ${targetStatus}`,
      };

      const res = await fetch("/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { article?: Article; error?: string };
      if (!res.ok || !data.article) {
        setFeedback({ ok: false, msg: data.error || "Unable to save article." });
        return;
      }

      try {
        window.localStorage.removeItem(autosaveKey);
      } catch {
        // ignore
      }

      setStatus(data.article.status);
      setFeedback({ ok: true, msg: `Manuscript saved (${data.article.status.replace(/_/g, " ")}).` });
      if (!article?.id) {
        router.push(`/admin/articles/${data.article.id}`);
      } else {
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#4A3522] pb-4">
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#111111]">
            {article ? "Edit Manuscript" : "New Research Manuscript"}
          </h1>
          <p className="text-xs text-[#4A3522]">
            Current status: <strong className="uppercase text-[#111111]">{status.replace(/_/g, " ")}</strong>
            {autosaveStatus && ` · ${autosaveStatus}`}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPreviewMode((v) => !v)}
            className="inline-flex items-center gap-1.5 border border-[#4A3522] bg-[#ECE2CC] px-3.5 py-2 text-xs font-semibold text-[#111111]"
          >
            <Eye className="h-3.5 w-3.5" />
            {previewMode ? "Edit Mode" : "Preview"}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => saveArticle("draft")}
            className="inline-flex items-center gap-1.5 border border-[#2C1E12] bg-[#ECE2CC] px-4 py-2 text-xs font-semibold text-[#111111] uppercase"
          >
            <Save className="h-3.5 w-3.5" /> Save Draft
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => saveArticle("submitted_for_review")}
            className="inline-flex items-center gap-1.5 border border-[#2C1E12] bg-[#4A3522] px-4 py-2 text-xs font-bold text-[#F6F1E3] uppercase hover:bg-[#2C1E12]"
          >
            <Send className="h-3.5 w-3.5" /> Submit for Review
          </button>

          {isEditorPlus && (
            <button
              type="button"
              disabled={saving}
              onClick={() => saveArticle("published")}
              className="inline-flex items-center gap-1.5 bg-[#2C1E12] px-4 py-2 text-xs font-semibold text-[#F6F1E3] uppercase"
            >
              <FilePlus className="h-3.5 w-3.5 text-[#4A3522]" /> Publish
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`border p-3 text-xs ${
            feedback.ok ? "border-[#4A3522] bg-[#ECE2CC] text-[#111111]" : "border-[#7A1F1F] bg-[#F2DFDB] text-[#4A1212]"
          }`}
        >
          {feedback.msg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Editor Pane */}
        <div className="lg:col-span-8 space-y-4 bg-[#ECE2CC] border border-[#4A3522] p-6">
          <div>
            <label htmlFor="art-title" className="block text-xs font-semibold uppercase text-[#111111]">
              Article Headline *
            </label>
            <input
              id="art-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!article) setSlug(slugifyText(e.target.value));
              }}
              className="mt-1 w-full border border-[#4A3522] px-3.5 py-2.5 text-base font-semibold"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="art-slug" className="block text-xs font-semibold uppercase text-[#111111]">
                URL Slug *
              </label>
              <input
                id="art-slug"
                type="text"
                value={slug}
                onChange={(e) => setSlug(slugifyText(e.target.value))}
                className="mt-1 w-full border border-[#4A3522] px-3 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <label htmlFor="art-subtitle" className="block text-xs font-semibold uppercase text-[#111111]">
                Subtitle
              </label>
              <input
                id="art-subtitle"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="mt-1 w-full border border-[#4A3522] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="art-abstract" className="block text-xs font-semibold uppercase text-[#111111]">
                Abstract / Executive Summary *
              </label>
              <button
                type="button"
                onClick={handleAiSummary}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4A3522] hover:text-[#111111]"
              >
                <Sparkles className="h-3 w-3" /> Generate Draft Summary
              </button>
            </div>
            <textarea
              id="art-abstract"
              rows={3}
              value={abstract}
              onChange={(e) => setAbstract(e.target.value)}
              className="mt-1 w-full border border-[#4A3522] px-3.5 py-2 text-sm"
            />
          </div>

          {/* Formatting Toolbar */}
          <div className="flex flex-wrap items-center gap-1.5 border border-[#4A3522] bg-[#F6F1E3] p-2 text-xs">
            <button type="button" onClick={() => insertSnippet("## Section Heading")} className="border bg-[#ECE2CC] px-2 py-1 hover:border-[#4A3522]">H2</button>
            <button type="button" onClick={() => insertSnippet("### Subsection")} className="border bg-[#ECE2CC] px-2 py-1 hover:border-[#4A3522]">H3</button>
            <button type="button" onClick={() => insertSnippet("**Key Point**")} className="border bg-[#ECE2CC] px-2 py-1 hover:border-[#4A3522]">Bold</button>
            <button type="button" onClick={() => insertSnippet('> "Analytical quotation here."')} className="border bg-[#ECE2CC] px-2 py-1 hover:border-[#4A3522]">Blockquote</button>
            <button type="button" onClick={() => insertSnippet("| Indicator | Assessment |\n| --- | --- |\n| Metric | Value |")} className="border bg-[#ECE2CC] px-2 py-1 hover:border-[#4A3522]">Table</button>
            <button type="button" onClick={() => insertSnippet("[Source Reference](https://example.org)")} className="border bg-[#ECE2CC] px-2 py-1 hover:border-[#4A3522]">Link / Citation</button>
            <label className="inline-flex cursor-pointer items-center gap-1 border bg-[#ECE2CC] px-2 py-1 hover:border-[#4A3522]">
              <Upload className="h-3 w-3" /> Upload Image
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>

          {previewMode ? (
            <div className="border border-[#4A3522]/35 bg-[#F6F1E3] p-6">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#4A3522]">Manuscript Preview</p>
              <h2 className="font-serif-display mt-2 text-2xl font-bold text-[#111111]">{title || "Untitled"}</h2>
              {subtitle && <p className="mt-1 text-sm text-[#2C1E12]">{subtitle}</p>}
              <p className="mt-4 border-l-2 border-[#4A3522] pl-3 text-xs italic text-[#111111]">{abstract}</p>
              <pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#111111]">
                {bodyMarkdown}
              </pre>
            </div>
          ) : (
            <div>
              <label htmlFor="art-body" className="block text-xs font-semibold uppercase text-[#111111]">
                Article Body (Markdown &amp; Structured Citations) *
              </label>
              <textarea
                id="art-body"
                rows={18}
                value={bodyMarkdown}
                onChange={(e) => setBodyMarkdown(e.target.value)}
                className="mt-1 w-full border border-[#4A3522] p-3.5 font-mono text-xs leading-relaxed"
              />
            </div>
          )}
        </div>

        {/* Metadata & Workflow Sidebar */}
        <div className="lg:col-span-4 space-y-5">
          <div className="border border-[#4A3522] bg-[#ECE2CC] p-5 space-y-3">
            <h2 className="font-serif-display text-lg font-bold text-[#111111]">Classification &amp; Attribution</h2>
            <div>
              <label className="block text-[11px] font-semibold uppercase text-[#4A3522]">Category</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="mt-1 w-full border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase text-[#4A3522]">Research Programme</label>
              <select value={researchAreaId} onChange={(e) => setResearchAreaId(e.target.value)} className="mt-1 w-full border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs">
                {researchAreas.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase text-[#4A3522]">Contributor</label>
              <select value={contributorId} onChange={(e) => setContributorId(e.target.value)} className="mt-1 w-full border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs">
                {contributors.map((c) => <option key={c.id} value={c.id}>{c.fullName}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase text-[#4A3522]">Article Format</label>
              <select value={articleType} onChange={(e) => setArticleType(e.target.value as Article["articleType"])} className="mt-1 w-full border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs">
                <option value="analysis">Analysis</option>
                <option value="perspective">TDD Perspective</option>
                <option value="briefing">Briefing</option>
                <option value="investigation">Long-Form Investigation</option>
                <option value="commentary">Commentary</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs text-[#111111]">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
              Feature on Homepage
            </label>
            <label className="flex items-center gap-2 text-xs text-[#111111]">
              <input type="checkbox" checked={isTddPerspective} onChange={(e) => setIsTddPerspective(e.target.checked)} />
              Include in TDD Perspective
            </label>
          </div>

          {isEditorPlus && (
            <div className="border border-[#4A3522] bg-[#ECE2CC] p-5 space-y-3">
              <h2 className="font-serif-display text-lg font-bold text-[#111111]">Schedule &amp; Status</h2>
              <label className="block text-[11px] font-semibold uppercase text-[#4A3522]">Scheduled Publication</label>
              <input
                type="datetime-local"
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
                className="w-full border border-[#4A3522] px-3 py-2 text-xs"
              />
              {scheduledFor && (
                <button
                  type="button"
                  onClick={() => saveArticle("scheduled")}
                  className="w-full border border-[#2C1E12] py-2 text-xs font-semibold uppercase text-[#111111]"
                >
                  Schedule Publication
                </button>
              )}
            </div>
          )}

          <div className="border border-[#4A3522] bg-[#ECE2CC] p-5 space-y-3">
            <h2 className="font-serif-display text-lg font-bold text-[#111111]">SEO Metadata</h2>
            <input
              type="text"
              placeholder="Custom SEO Title"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className="w-full border border-[#4A3522] px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              placeholder="Custom Meta Description"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className="w-full border border-[#4A3522] px-3 py-2 text-xs"
            />
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={isIndexable} onChange={(e) => setIsIndexable(e.target.checked)} />
              Allow search engine indexing when published
            </label>
          </div>

          <div className="border border-[#4A3522] bg-[#ECE2CC] p-5 space-y-2">
            <label className="block text-[11px] font-semibold uppercase text-[#4A3522]">Revision Note</label>
            <input
              type="text"
              placeholder="Summary of edits..."
              value={changeSummary}
              onChange={(e) => setChangeSummary(e.target.value)}
              className="w-full border border-[#4A3522] px-3 py-2 text-xs"
            />
            {versions.length > 0 && (
              <div className="pt-3 border-t border-[#4A3522]/30">
                <p className="text-[11px] font-semibold uppercase text-[#111111]">Version History ({versions.length})</p>
                <ul className="mt-2 space-y-1.5 max-h-36 overflow-y-auto text-[11px] text-[#4A3522]">
                  {versions.map((v) => (
                    <li key={v.id}>
                      v{v.versionNumber} · {v.status} — {v.changeSummary}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
