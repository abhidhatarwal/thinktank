import type { Metadata } from "next";
import { Courier_Prime, EB_Garamond, IBM_Plex_Sans, Special_Elite } from "next/font/google";
import "./globals.css";
import { CookieConsentBanner } from "@/components/layout/CookieConsentBanner";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { safeJsonLdStringify } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { getNavigationItems, getSiteSettings, listResearchAreas } from "@/lib/services/repository";

const ebGaramond = EB_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-book",
  display: "swap",
});

const courierPrime = Courier_Prime({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-typewriter",
  display: "swap",
});

const specialElite = Special_Elite({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-stamp",
  display: "swap",
});

const ibmPlex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: settings.seoDefaultTitle,
      template: `%s | ${settings.siteAbbreviation}`,
    },
    description: settings.seoDefaultDescription,
    openGraph: {
      title: settings.seoDefaultTitle,
      description: settings.seoDefaultDescription,
      type: "website",
      siteName: settings.siteTitle,
      images: [{ url: settings.seoDefaultOgImage }],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seoDefaultTitle,
      description: settings.seoDefaultDescription,
      images: [settings.seoDefaultOgImage],
    },
    manifest: "/manifest.webmanifest",
    appleWebApp: {
      capable: true,
      title: settings.siteAbbreviation || "TDD",
      statusBarStyle: "default",
    },
    icons: {
      icon: [
        { url: "/tdd-icon-32.png?v=3", sizes: "32x32", type: "image/png" },
        { url: `${settings.faviconUrl || "/tdd-icon-192.png"}?v=3`, sizes: "192x192", type: "image/png" },
        { url: "/favicon.ico?v=3", type: "image/x-icon" },
      ],
      shortcut: [{ url: "/favicon.ico?v=3", type: "image/x-icon" }],
      apple: [{ url: "/apple-touch-icon.png?v=3", sizes: "180x180", type: "image/png" }],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, navItems, researchAreas, session] = await Promise.all([
    getSiteSettings(),
    getNavigationItems("header"),
    listResearchAreas(),
    getCurrentSession(),
  ]);

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "ResearchOrganization",
    name: settings.siteTitle,
    alternateName: settings.siteAbbreviation,
    slogan: settings.tagline,
    url: baseUrl,
    description: settings.seoDefaultDescription,
  };

  return (
    <html
      lang="en"
      className={`${ebGaramond.variable} ${courierPrime.variable} ${specialElite.variable} ${ibmPlex.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#DCD3C4] text-[#111111]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(orgSchema) }}
        />
        <SiteHeader
          navItems={navItems}
          researchAreas={researchAreas}
          currentUser={session?.user ?? null}
        />
        {settings.maintenanceMode && (
          <div className="bg-[#2C1E12] px-4 py-2 text-center text-xs font-bold text-[#EDE7DB]">
            Maintenance Notice: {settings.maintenanceMessage}
          </div>
        )}
        <main className="flex-1">{children}</main>
        <SiteFooter settings={settings} />
        <CookieConsentBanner />
      </body>
    </html>
  );
}
