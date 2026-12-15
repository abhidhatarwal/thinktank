import type { Metadata } from "next";
import { IBM_Plex_Sans, Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { CookieConsentBanner } from "@/components/layout/CookieConsentBanner";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getCurrentSession } from "@/lib/services/auth";
import { getNavigationItems, getSiteSettings, listResearchAreas } from "@/lib/services/repository";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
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
    icons: {
      icon: settings.faviconUrl,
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
    <html lang="en" className={`${playfair.variable} ${inter.variable} ${ibmPlex.variable}`}>
      <body className="min-h-screen flex flex-col bg-white text-[#17191D]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        <SiteHeader
          navItems={navItems}
          researchAreas={researchAreas}
          currentUser={session?.user ?? null}
        />
        {settings.maintenanceMode && (
          <div className="bg-[#B69A62] px-4 py-2 text-center text-xs font-semibold text-[#101A2C]">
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
