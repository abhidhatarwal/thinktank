import { redirect } from "next/navigation";

export default async function NewsletterRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  redirect(status ? `/dispatch-registry?status=${encodeURIComponent(status)}` : "/dispatch-registry");
}
