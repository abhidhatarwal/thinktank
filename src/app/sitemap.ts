import type { MetadataRoute } from "next";
import {
  listContributors,
  listCountryProfiles,
  listEvents,
  listPublicPublications,
  listPublishedArticles,
  listRegions,
  listResearchAreas,
} from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const [articlesRes, publications, areas, contributors, countries, regions, events] = await Promise.all([
    listPublishedArticles({ limit: 200 }),
    listPublicPublications(),
    listResearchAreas(),
    listContributors(),
    listCountryProfiles(),
    listRegions(),
    listEvents(),
  ]);

  const staticRoutes = [
    "",
    "/about",
    "/research",
    "/geopolitics",
    "/strategic-affairs",
    "/publications",
    "/intelligence",
    "/contributors",
    "/events",
    "/contact",
    "/search",
    "/dispatch-registry",
    "/newsletter",
    "/privacy-policy",
    "/terms-of-use",
    "/cookie-policy",
    "/editorial-policy",
    "/disclaimer",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  const articleRoutes = articlesRes.items
    .filter((a) => a.isIndexable)
    .map((a) => ({
      url: `${baseUrl}/research/${a.slug}`,
      lastModified: new Date(a.updatedAt),
    }));

  const pubRoutes = publications.map((p) => ({
    url: `${baseUrl}/publications/${p.slug}`,
    lastModified: new Date(p.updatedAt),
  }));

  const areaRoutes = areas.map((r) => ({
    url: `${baseUrl}/research/areas/${r.slug}`,
    lastModified: new Date(),
  }));

  const contributorRoutes = contributors.map((c) => ({
    url: `${baseUrl}/contributors/${c.slug}`,
    lastModified: new Date(),
  }));

  const countryRoutes = countries.map((c) => ({
    url: `${baseUrl}/intelligence/countries/${c.slug}`,
    lastModified: new Date(c.lastReviewedAt || Date.now()),
  }));

  const regionRoutes = regions.map((r) => ({
    url: `${baseUrl}/intelligence/regions/${r.slug}`,
    lastModified: new Date(),
  }));

  const eventRoutes = events.map((e) => ({
    url: `${baseUrl}/events/${e.slug}`,
    lastModified: new Date(),
  }));

  return [
    ...staticRoutes,
    ...articleRoutes,
    ...pubRoutes,
    ...areaRoutes,
    ...contributorRoutes,
    ...countryRoutes,
    ...regionRoutes,
    ...eventRoutes,
  ];
}
