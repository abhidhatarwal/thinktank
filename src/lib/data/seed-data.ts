import { hashPassword } from "../security";
import type {
  AnalyticsSummary,
  Article,
  ArticleCategory,
  ArticleTag,
  ArticleVersion,
  AuditLog,
  ContactEnquiry,
  Contributor,
  CountryProfile,
  Dataset,
  EditorialReview,
  EventRegistration,
  IntelligenceEntry,
  MediaAsset,
  NavigationItem,
  NewsletterCampaign,
  NewsletterSubscriber,
  Publication,
  PublicationCategory,
  Region,
  ResearchArea,
  SavedArticle,
  SiteSettings,
  TddEvent,
  Timeline,
  UserProfile,
  WebsitePage,
} from "../types";

export interface LocalUserRecord extends UserProfile {
  passwordHash: string;
}

export interface LocalStoreData {
  users: LocalUserRecord[];
  researchAreas: ResearchArea[];
  articleCategories: ArticleCategory[];
  articleTags: ArticleTag[];
  contributors: Contributor[];
  articles: Article[];
  articleVersions: ArticleVersion[];
  editorialReviews: EditorialReview[];
  savedArticles: SavedArticle[];
  publicationCategories: PublicationCategory[];
  publications: Publication[];
  regions: Region[];
  countryProfiles: CountryProfile[];
  intelligenceEntries: IntelligenceEntry[];
  datasets: Dataset[];
  timelines: Timeline[];
  events: TddEvent[];
  eventRegistrations: EventRegistration[];
  newsletterSubscribers: NewsletterSubscriber[];
  newsletterCampaigns: NewsletterCampaign[];
  contactEnquiries: ContactEnquiry[];
  mediaAssets: MediaAsset[];
  websitePages: WebsitePage[];
  navigationItems: NavigationItem[];
  siteSettings: SiteSettings;
  auditLogs: AuditLog[];
  analyticsEvents: Array<{
    id: string;
    eventType: "page_view" | "article_view" | "publication_download" | "search_query" | "newsletter_signup" | "event_registration";
    path?: string;
    resourceId?: string;
    searchTerm?: string;
    topicSlug?: string;
    createdAt: string;
  }>;
  consentRecords: Array<{
    id: string;
    subjectType: string;
    subjectIdentifier: string;
    consented: boolean;
    preferences: Record<string, unknown>;
    consentedAt: string;
  }>;
  passwordResetTokens: Array<{
    email: string;
    token: string;
    expiresAt: string;
  }>;
}

export function createInitialSeedData(includeDemoContent = false): LocalStoreData {
  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 86400_000).toISOString();
  const daysAhead = (d: number) => new Date(now.getTime() + d * 86400_000).toISOString();

  const adminPass = process.env.LOCAL_ADMIN_PASSWORD || "TDD-Admin-Local-2026!";
  const adminEmail = process.env.LOCAL_ADMIN_EMAIL || "admin@tdd-research.local";

  const users: LocalUserRecord[] = [
    {
      id: "00000000-0000-4000-8000-000000000001",
      email: adminEmail,
      fullName: "TDD Super Administrator",
      roleSlug: "super_admin",
      title: "Platform & Editorial Governance",
      isActive: true,
      emailVerified: true,
      createdAt: daysAgo(60),
      passwordHash: hashPassword(adminPass),
    },
    {
      id: "00000000-0000-4000-8000-000000000004",
      email: "administrator@tdd-research.local",
      fullName: "TDD Institutional Administrator",
      roleSlug: "admin",
      title: "Operations & Repository Administration",
      isActive: true,
      emailVerified: true,
      createdAt: daysAgo(50),
      passwordHash: hashPassword("TDD-Administrator-2026!"),
    },
    {
      id: "00000000-0000-4000-8000-000000000002",
      email: "editor@tdd-research.local",
      fullName: "Senior Editorial Reviewer",
      roleSlug: "editor",
      title: "Editorial Review Board",
      isActive: true,
      emailVerified: true,
      createdAt: daysAgo(45),
      passwordHash: hashPassword("TDD-Editor-Local-2026!"),
    },
    {
      id: "00000000-0000-4000-8000-000000000003",
      email: "researcher@tdd-research.local",
      fullName: "Research Fellow (Author Role)",
      roleSlug: "researcher",
      title: "Strategic Affairs Fellow",
      isActive: true,
      emailVerified: true,
      createdAt: daysAgo(30),
      passwordHash: hashPassword("TDD-Researcher-Local-2026!"),
    },
    {
      id: "00000000-0000-4000-8000-000000000005",
      email: "subscriber@tdd-research.local",
      fullName: "Subscribed Reader",
      roleSlug: "subscriber",
      title: "Public Reader Account",
      isActive: true,
      emailVerified: true,
      createdAt: daysAgo(20),
      passwordHash: hashPassword("TDD-Subscriber-2026!"),
    },
  ];

  const researchAreas: ResearchArea[] = [
    {
      id: "20000000-0000-4000-8000-000000000001",
      slug: "geopolitics-international-relations",
      name: "Geopolitics & International Relations",
      shortDescription: "Examining shifting power alignments, multilateral institutions, and regional strategic balances.",
      overview:
        "This research programme analyses structural transitions in the international system, examining alliance durability, middle-power diplomacy, maritime corridors, and institutional governance across continents.",
      keyQuestions: [
        "How are middle powers hedging between competing strategic blocs?",
        "Which maritime chokepoints face acute governance and infrastructure strain?",
      ],
      iconName: "Globe2",
      displayOrder: 1,
      isFeatured: true,
      isActive: true,
    },
    {
      id: "20000000-0000-4000-8000-000000000002",
      slug: "national-security-strategic-studies",
      name: "National Security & Strategic Studies",
      shortDescription: "Assessing doctrine, deterrence, critical infrastructure resilience, and hybrid security dynamics.",
      overview:
        "Focuses on grand strategy, deterrence stability, grey-zone competition, energy security, and the institutional architecture of national resilience.",
      keyQuestions: ["How do states maintain deterrence credibility below armed conflict thresholds?"],
      iconName: "Shield",
      displayOrder: 2,
      isFeatured: true,
      isActive: true,
    },
    {
      id: "20000000-0000-4000-8000-000000000003",
      slug: "defence-military-affairs",
      name: "Defence & Military Affairs",
      shortDescription: "Analysing force modernisation, defence procurement, doctrine evolution, and theatre logistics.",
      overview:
        "Tracks defence industrial capacity, unmanned systems integration, doctrinal reform, and regional military balances using open-source budgetary and technical records.",
      keyQuestions: ["How are dual-use supply chains reshaping defence industrial readiness?"],
      iconName: "Compass",
      displayOrder: 3,
      isFeatured: true,
      isActive: true,
    },
    {
      id: "20000000-0000-4000-8000-000000000004",
      slug: "intelligence-studies-osint",
      name: "Intelligence Studies & OSINT",
      shortDescription: "Advancing lawful open-source verification, analytical tradecraft, and evidentiary standards.",
      overview:
        "Dedicated to methodological rigour in open-source verification, satellite and maritime telemetry interpretation, archival corroboration, and structured analytic techniques.",
      keyQuestions: ["What verification thresholds distinguish corroborated OSINT from unverified claims?"],
      iconName: "Eye",
      displayOrder: 4,
      isFeatured: true,
      isActive: true,
    },
    {
      id: "20000000-0000-4000-8000-000000000005",
      slug: "global-economics-trade",
      name: "Global Economics & Trade",
      shortDescription: "Investigating supply-chain realignment, sanctions architecture, sovereign debt, and industrial policy.",
      overview:
        "Studies how geoeconomic instruments—export controls, payment corridors, industrial subsidies, and mineral partnerships—reshape cross-border trade and monetary stability.",
      keyQuestions: ["How are friend-shoring policies altering capital and commodity flows?"],
      iconName: "BarChart3",
      displayOrder: 5,
      isFeatured: true,
      isActive: true,
    },
    {
      id: "20000000-0000-4000-8000-000000000006",
      slug: "foreign-policy-diplomacy",
      name: "Foreign Policy & Diplomacy",
      shortDescription: "Tracking bilateral statecraft, minilateral summits, treaty negotiations, and diplomatic norms.",
      overview:
        "Examines diplomatic decision-making, Track II dialogue mechanisms, consular governance, and the negotiation dynamics of emerging multilateral coalitions.",
      keyQuestions: ["Where are minilateral groupings replacing consensus-based multilateral treaties?"],
      iconName: "Landmark",
      displayOrder: 6,
      isFeatured: true,
      isActive: true,
    },
    {
      id: "20000000-0000-4000-8000-000000000007",
      slug: "technology-cyber-policy",
      name: "Technology & Cyber Policy",
      shortDescription: "Evaluating semiconductor governance, AI regulation, submarine cables, and digital sovereignty.",
      overview:
        "Analyses the strategic intersection of frontier computation, cyber norms, critical digital infrastructure, and regulatory fragmentation across jurisdictions.",
      keyQuestions: ["How does submarine cable ownership affect regional information resilience?"],
      iconName: "Cpu",
      displayOrder: 7,
      isFeatured: true,
      isActive: true,
    },
    {
      id: "20000000-0000-4000-8000-000000000008",
      slug: "history-political-thought",
      name: "History & Political Thought",
      shortDescription: "Situating contemporary crises within longue-durée institutional history and strategic theory.",
      overview:
        "Revisits historical statecraft, administrative archives, trade routes, and foundational strategic treatises to illuminate recurring structural patterns.",
      keyQuestions: ["What historical precedents clarify modern non-state network governance?"],
      iconName: "BookOpen",
      displayOrder: 8,
      isFeatured: true,
      isActive: true,
    },
    {
      id: "20000000-0000-4000-8000-000000000009",
      slug: "governance-public-policy",
      name: "Governance & Public Policy",
      shortDescription: "Studying state capacity, regulatory design, institutional accountability, and public administration.",
      overview:
        "Assesses how administrative reform, fiscal federal systems, judicial independence, and public service delivery shape national stability and reform durability.",
      keyQuestions: ["Which institutional feedback loops sustain long-term regulatory capacity?"],
      iconName: "Scale",
      displayOrder: 9,
      isFeatured: true,
      isActive: true,
    },
    {
      id: "20000000-0000-4000-8000-000000000010",
      slug: "emerging-global-challenges",
      name: "Emerging Global Challenges",
      shortDescription: "Addressing climate geopolitics, resource competition, demographic shifts, and transnational risks.",
      overview:
        "Researches cross-border stressors including critical water basins, energy transition minerals, urban migration pressures, and resilience governance.",
      keyQuestions: ["How do transboundary water agreements respond to hydrological volatility?"],
      iconName: "Layers",
      displayOrder: 10,
      isFeatured: true,
      isActive: true,
    },
  ];

  const articleCategories: ArticleCategory[] = [
    { id: "30000000-0000-4000-8000-000000000001", slug: "geopolitics", name: "Geopolitics", researchAreaId: "20000000-0000-4000-8000-000000000001", displayOrder: 1, isActive: true },
    { id: "30000000-0000-4000-8000-000000000002", slug: "international-relations", name: "International Relations", researchAreaId: "20000000-0000-4000-8000-000000000006", displayOrder: 2, isActive: true },
    { id: "30000000-0000-4000-8000-000000000003", slug: "national-security", name: "National Security", researchAreaId: "20000000-0000-4000-8000-000000000002", displayOrder: 3, isActive: true },
    { id: "30000000-0000-4000-8000-000000000004", slug: "defence", name: "Defence", researchAreaId: "20000000-0000-4000-8000-000000000003", displayOrder: 4, isActive: true },
    { id: "30000000-0000-4000-8000-000000000005", slug: "economics", name: "Economics", researchAreaId: "20000000-0000-4000-8000-000000000005", displayOrder: 5, isActive: true },
    { id: "30000000-0000-4000-8000-000000000006", slug: "technology", name: "Technology", researchAreaId: "20000000-0000-4000-8000-000000000007", displayOrder: 6, isActive: true },
    { id: "30000000-0000-4000-8000-000000000007", slug: "history", name: "History", researchAreaId: "20000000-0000-4000-8000-000000000008", displayOrder: 7, isActive: true },
    { id: "30000000-0000-4000-8000-000000000008", slug: "strategic-affairs", name: "Strategic Affairs", researchAreaId: "20000000-0000-4000-8000-000000000004", displayOrder: 8, isActive: true },
    { id: "30000000-0000-4000-8000-000000000009", slug: "public-policy", name: "Public Policy", researchAreaId: "20000000-0000-4000-8000-000000000009", displayOrder: 9, isActive: true },
  ];

  const articleTags: ArticleTag[] = [
    { id: "t-1", slug: "maritime-security", name: "Maritime Security" },
    { id: "t-2", slug: "subsea-cables", name: "Subsea Cables" },
    { id: "t-3", slug: "critical-minerals", name: "Critical Minerals" },
    { id: "t-4", slug: "osint", name: "OSINT Verification" },
    { id: "t-5", slug: "semiconductors", name: "Semiconductors" },
    { id: "t-6", slug: "minilateralism", name: "Minilateralism" },
    { id: "t-7", slug: "state-capacity", name: "State Capacity" },
  ];

  const contributors: Contributor[] = [
    {
      id: "60000000-0000-4000-8000-000000000001",
      slug: "aravind-mehta-demo",
      fullName: "Dr. Aravind Mehta [Demonstration Profile]",
      roleTitle: "Research Director",
      positionSummary: "Director of Strategic Studies & Maritime Geopolitics (Demonstration Profile)",
      biography:
        "Demonstration profile created to illustrate institutional contributor pages. Focuses on Indo-Pacific maritime corridors, doctrinal evolution, and open-source logistics verification.",
      academicQualifications: "Demonstration Record — Illustrative Academic Background in International Relations",
      professionalExperience: "Demonstration Record — 14 years in strategic policy analysis and comparative institutional research.",
      researchInterests: ["Maritime Geopolitics", "Deterrence Theory", "Indian Ocean Corridors"],
      linkedinUrl: "https://www.linkedin.com",
      isDemonstration: true,
      isActive: true,
      isFeatured: true,
      displayOrder: 1,
    },
    {
      id: "60000000-0000-4000-8000-000000000002",
      slug: "claire-vane-demo",
      fullName: "Claire Vane [Demonstration Profile]",
      roleTitle: "Senior Research Fellow",
      positionSummary: "Senior Fellow in Geoeconomics & Supply Chain Architecture (Demonstration Profile)",
      biography:
        "Demonstration profile created to illustrate economic policy authorship. Examines sovereign debt mechanisms, export controls, and critical mineral refining networks.",
      academicQualifications: "Demonstration Record — Illustrative Graduate Training in International Political Economy",
      professionalExperience: "Demonstration Record — Policy analyst researching industrial policy and trade corridors.",
      researchInterests: ["Geoeconomics", "Critical Minerals", "Sanctions Architecture"],
      linkedinUrl: "https://www.linkedin.com",
      isDemonstration: true,
      isActive: true,
      isFeatured: true,
      displayOrder: 2,
    },
    {
      id: "60000000-0000-4000-8000-000000000003",
      slug: "tariq-al-mansoor-demo",
      fullName: "Tariq Al-Mansoor [Demonstration Profile]",
      roleTitle: "Research Fellow",
      positionSummary: "Fellow in Open-Source Verification & Infrastructure Security (Demonstration Profile)",
      biography:
        "Demonstration profile illustrating TDD Intelligence Desk authorship. Specialises in lawful public-record verification, submarine cable resilience, and port telemetry.",
      academicQualifications: "Demonstration Record — Illustrative MSc in Security & Data Methodology",
      professionalExperience: "Demonstration Record — Specialises in structured analytic techniques and verifiable OSINT workflows.",
      researchInterests: ["OSINT Methodology", "Submarine Cables", "Port Telemetry"],
      isDemonstration: true,
      isActive: true,
      isFeatured: true,
      displayOrder: 3,
    },
    {
      id: "60000000-0000-4000-8000-000000000004",
      slug: "elena-rostova-demo",
      fullName: "Dr. Elena K. Novak [Demonstration Profile]",
      roleTitle: "Visiting Fellow",
      positionSummary: "Visiting Fellow in European Security & Technology Regulation (Demonstration Profile)",
      biography:
        "Demonstration profile illustrating cross-regional comparative research on European defence industrial capacity and cross-border digital standards.",
      academicQualifications: "Demonstration Record — Illustrative Doctorate in Comparative Politics",
      professionalExperience: "Demonstration Record — Contributor to European policy dialogues and regulatory research.",
      researchInterests: ["Defence Industrial Policy", "Technology Regulation", "European Security"],
      isDemonstration: true,
      isActive: true,
      isFeatured: false,
      displayOrder: 4,
    },
    {
      id: "60000000-0000-4000-8000-000000000005",
      slug: "kenji-takahashi-demo",
      fullName: "Kenji Takahashi [Demonstration Profile]",
      roleTitle: "Editorial Board Member",
      positionSummary: "Editorial Board Member — Historical Statecraft & East Asian Affairs (Demonstration Profile)",
      biography:
        "Demonstration profile illustrating editorial oversight and long-durée historical analysis of trade networks and institutional governance.",
      academicQualifications: "Demonstration Record — Illustrative Background in Diplomatic History",
      professionalExperience: "Demonstration Record — Senior reviewer overseeing citation standards and analytical objectivity.",
      researchInterests: ["Diplomatic History", "East Asian Trade", "Institutional Theory"],
      isDemonstration: true,
      isActive: true,
      isFeatured: false,
      displayOrder: 5,
    },
  ];

  const articles: Article[] = [
    {
      id: "70000000-0000-4000-8000-000000000001",
      slug: "chokepoints-and-subsea-resilience-2026",
      title: "Chokepoints Beneath the Surface: Subsea Cable Corridors and Maritime Resilience",
      subtitle: "Why undersea telecommunications infrastructure has become an understated determinant of geopolitical leverage",
      abstract:
        "Over ninety-five percent of intercontinental data traffic traverses submarine fibre-optic cables concentrated through narrow maritime corridors. This analysis examines corridor redundancy, repair-vessel capacity, and multilateral governance frameworks.",
      bodyMarkdown: `## Executive Context

Modern strategic competition is frequently measured through naval deployments and tariff schedules, yet the foundational circulatory system of global finance, diplomacy, and cloud computation lies along the seabed. Narrow passages—most notably the Red Sea, the Strait of Malacca, and the Luzon Strait—concentrate dozens of high-capacity cables within kilometres of one another.

> "Not everything strategic is visible above the waterline; systemic resilience increasingly depends on repair capacity, routing diversity, and transparent seabed governance."

## Structural Vulnerabilities in Repair Logistics

Publicly filed maritime registries indicate that the global fleet of specialised cable-repair vessels remains small and geographically uneven. When multiple outages coincide with heightened maritime insurance premiums, mean time to repair lengthens from days to weeks.

| Corridor | Primary Risk Driver | Mitigation Mechanism | Confidence |
| --- | --- | --- | --- |
| Red Sea / Bab el-Mandeb | Surface instability & anchor drag | Overland trans-peninsula bypasses | High |
| Strait of Malacca | High-density shipping traffic | Dual-route Sunda/Lombok diversity | High |
| Trans-Arctic Proposals | Seasonal ice & capital cost | Satellite & low-latitude redundancy | Moderate |

## Policy Recommendations

1. Establish regional mutual-aid protocols for rapid cable-ship transit clearances.
2. Mandate corridor diversification disclosures for sovereign digital infrastructure procurement.
3. Expand open-source maritime awareness sharing among coastal port authorities.

## Conclusion

Infrastructure that remains invisible during periods of stability often becomes decisive during systemic shocks. Institutional foresight requires mapping dependencies before disruption forces improvised responses.`,
      coverImageUrl: "/covers/cover-maritime.svg",
      coverImageAlt: "Abstract cartographic diagram of maritime sea lanes and subsea corridors",
      coverImageCaption: "Schematic corridor topology across major Indo-Pacific and Red Sea chokepoints.",
      coverImageCredit: "TDD Cartographic Research Desk",
      contributorId: "60000000-0000-4000-8000-000000000001",
      categoryId: "30000000-0000-4000-8000-000000000001",
      researchAreaId: "20000000-0000-4000-8000-000000000001",
      tags: ["Maritime Security", "Subsea Cables"],
      status: "published",
      articleType: "analysis",
      isFeatured: true,
      isTddPerspective: false,
      readingTimeMinutes: 8,
      footnotes: [
        { id: "1", text: "International Cable Protection Committee (ICPC) public governance recommendations on territorial permitting timelines." },
        { id: "2", text: "Comparative review of national critical digital infrastructure resilience frameworks (2023–2025)." },
      ],
      citations: [
        { key: "ICPC-2025", citation: "International Cable Protection Committee, Public Guidance on Subsea Infrastructure Resilience, 2025." },
      ],
      bibliography: [
        "International Cable Protection Committee (2025). Subsea Cable Resilience Principles.",
        "TeleGeography Public Submarine Cable Map Metadata (2025).",
      ],
      viewCount: 1420,
      publishedAt: daysAgo(3),
      isIndexable: true,
      createdAt: daysAgo(5),
      updatedAt: daysAgo(3),
    },
    {
      id: "70000000-0000-4000-8000-000000000002",
      slug: "middle-power-hedging-supply-chains",
      title: "The Architecture of Selective Alignment: Middle Powers and Critical Mineral Corridors",
      subtitle: "How resource-holding states negotiate industrial sovereignty amid competing trade blocs",
      abstract:
        "Rather than choosing exclusive geopolitical camps, mid-sized industrial and resource-exporting economies are constructing overlapping bilateral agreements to retain downstream processing value.",
      bodyMarkdown: `## Beyond Binary Alignment

Conventional commentary frequently frames global trade fragmentation as a clean bifurcation into two rival spheres. Empirical trade and investment records suggest a more intricate pattern: middle powers actively leverage competition among major industrial importers to secure domestic refining, technology transfer, and multi-currency settlement options.

## Downstream Value Capture

Export restrictions on raw ores paired with joint-venture refining mandates have altered bargaining leverage in lithium, nickel, and rare-earth supply chains.

> "Alignment today is issue-specific and transactional: a state may coordinate defence logistics with one partner while anchoring mineral processing with another."

## Analytical Takeaways

- Supply-chain resilience strategies that ignore domestic value-addition expectations in partner countries face recurring policy reversals.
- Transparent environmental and labour standards offer a durable competitive advantage when backed by predictable long-term off-take financing.`,
      coverImageUrl: "/covers/cover-economics.svg",
      coverImageAlt: "Geometric trade network illustration in deep navy and antique gold",
      contributorId: "60000000-0000-4000-8000-000000000002",
      categoryId: "30000000-0000-4000-8000-000000000005",
      researchAreaId: "20000000-0000-4000-8000-000000000005",
      tags: ["Critical Minerals"],
      status: "published",
      articleType: "analysis",
      isFeatured: true,
      isTddPerspective: false,
      readingTimeMinutes: 7,
      footnotes: [{ id: "1", text: "Derived from publicly disclosed bilateral critical-mineral framework memoranda (2022–2025)." }],
      citations: [],
      bibliography: ["UNCTAD World Investment Report Public Dataset (2025).", "IEA Critical Minerals Policy Tracker (Public Edition)."],
      viewCount: 1185,
      publishedAt: daysAgo(6),
      isIndexable: true,
      createdAt: daysAgo(8),
      updatedAt: daysAgo(6),
    },
    {
      id: "70000000-0000-4000-8000-000000000003",
      slug: "evidentiary-standards-open-source-verification",
      title: "Evidentiary Discipline in Open-Source Analysis: Separating Signal from Synthetic Noise",
      subtitle: "Institutional standards for corroborating public imagery, telemetry, and archival records",
      abstract:
        "As open-source intelligence becomes central to public policy debate, the risk of premature attribution and synthetic media distortion rises. This paper outlines TDD's verification ladder.",
      bodyMarkdown: `## The Verification Imperative

Open-source research democratised access to satellite imagery, maritime AIS broadcasts, and corporate registries. Yet speed incentives often reward confident headlines over methodological humility.

## Four-Stage Corroboration Model

1. **Provenance Audit**: Verify original capture metadata, archive timestamps, and chain of custody.
2. **Physical Cross-Check**: Corroborate visual landmarks against historical terrain and shadow geometry.
3. **Multi-Modal Confirmation**: Pair imagery with independent customs, shipping, or civil aviation logs.
4. **Explicit Uncertainty Labelling**: Distinguish verified public facts from analytical inference.

> "Never present unverified claims as confirmed intelligence; disciplined uncertainty is the hallmark of serious analysis."`,
      coverImageUrl: "/covers/cover-osint.svg",
      coverImageAlt: "Precision meridian grid representing analytical verification",
      contributorId: "60000000-0000-4000-8000-000000000003",
      categoryId: "30000000-0000-4000-8000-000000000008",
      researchAreaId: "20000000-0000-4000-8000-000000000004",
      tags: ["OSINT Verification"],
      status: "published",
      articleType: "perspective",
      isFeatured: true,
      isTddPerspective: true,
      readingTimeMinutes: 6,
      footnotes: [],
      citations: [],
      bibliography: ["Berkeley Protocol on Digital Open Source Investigations (OHCHR, 2022)."],
      viewCount: 980,
      publishedAt: daysAgo(9),
      isIndexable: true,
      createdAt: daysAgo(11),
      updatedAt: daysAgo(9),
    },
    {
      id: "70000000-0000-4000-8000-000000000004",
      slug: "defence-industrial-surge-capacity-constraints",
      title: "Industrial Depth Over Inventory: Reassessing Defence Procurement Timelines",
      subtitle: "Why sub-tier component bottlenecks define modern strategic readiness",
      abstract:
        "Public budget announcements rarely capture multi-year lead times in precision castings, energetics, and skilled aerospace tooling.",
      bodyMarkdown: `## The Illusion of Headline Budgets

Defence appropriations frequently dominate policy commentary, yet fiscal authorisation does not automatically translate into industrial throughput. Across multiple regions, sub-tier suppliers face multi-year backlogs in specialised alloys and microelectronics.

## Structural Remedies

Multi-year procurement commitments, standardised commercial-off-the-shelf components where viable, and transparent supply-chain stress testing are proving more consequential than single-year budget spikes.`,
      coverImageUrl: "/covers/cover-defence.svg",
      coverImageAlt: "Architectural blueprint geometry in navy and gold",
      contributorId: "60000000-0000-4000-8000-000000000004",
      categoryId: "30000000-0000-4000-8000-000000000004",
      researchAreaId: "20000000-0000-4000-8000-000000000003",
      tags: [],
      status: "published",
      articleType: "analysis",
      isFeatured: true,
      isTddPerspective: false,
      readingTimeMinutes: 9,
      footnotes: [],
      citations: [],
      bibliography: ["SIPRI Military Expenditure Public Database.", "OECD Industrial Supply Chain Resilience Studies."],
      viewCount: 845,
      publishedAt: daysAgo(12),
      isIndexable: true,
      createdAt: daysAgo(14),
      updatedAt: daysAgo(12),
    },
    {
      id: "70000000-0000-4000-8000-000000000005",
      slug: "sovereign-compute-and-semiconductor-diplomacy",
      title: "Sovereign Compute and Export Controls: The New Grammar of Technology Diplomacy",
      subtitle: "How fabrication ecosystems and energy grids intersect in frontier AI governance",
      abstract:
        "Access to advanced lithography, packaging capacity, and low-cost baseload electricity now underpins national technology strategies.",
      bodyMarkdown: `## Compute as Strategic Infrastructure

Semiconductor policy has expanded from trade tariffs into comprehensive ecosystem diplomacy covering design software, extreme ultraviolet equipment, memory bandwidth, and data-centre power availability.

## Regulatory Divergence

States balancing innovation speed with risk governance face persistent tension between open-weight scientific collaboration and export-control enforcement.`,
      coverImageUrl: "/covers/cover-tech.svg",
      coverImageAlt: "Minimalist semiconductor circuit lattice artwork",
      contributorId: "60000000-0000-4000-8000-000000000003",
      categoryId: "30000000-0000-4000-8000-000000000006",
      researchAreaId: "20000000-0000-4000-8000-000000000007",
      tags: ["Semiconductors"],
      status: "published",
      articleType: "analysis",
      isFeatured: false,
      isTddPerspective: false,
      readingTimeMinutes: 7,
      footnotes: [],
      citations: [],
      bibliography: ["OECD AI Policy Observatory Public Briefings."],
      viewCount: 730,
      publishedAt: daysAgo(15),
      isIndexable: true,
      createdAt: daysAgo(16),
      updatedAt: daysAgo(15),
    },
    {
      id: "70000000-0000-4000-8000-000000000006",
      slug: "historical-lessons-transregional-trade-networks",
      title: "Informal Networks and State Authority: Historical Perspectives on Cross-Border Commerce",
      subtitle: "Revisiting nineteenth-century administrative archives to understand modern regulatory gaps",
      abstract:
        "An examination of how historical state administrations confronted decentralised commercial and illicit networks across fragmented jurisdictions.",
      bodyMarkdown: `## Looking Beyond Surface Narratives

Throughout the nineteenth century, expanding imperial and commercial jurisdictions repeatedly underestimated the adaptability of decentralised overland networks. Administrative records reveal a recurring pattern: institutional reform succeeded only when legal clarity, local knowledge, and evidentiary discipline replaced reactive coercion.

## Contemporary Parallels

Modern cross-border financial and digital networks exhibit comparable jurisdictional asymmetries, underscoring why analytical clarity must precede policy design.`,
      coverImageUrl: "/covers/cover-history.svg",
      coverImageAlt: "Archival cartographic linework illustration",
      contributorId: "60000000-0000-4000-8000-000000000005",
      categoryId: "30000000-0000-4000-8000-000000000007",
      researchAreaId: "20000000-0000-4000-8000-000000000008",
      tags: [],
      status: "published",
      articleType: "perspective",
      isFeatured: false,
      isTddPerspective: true,
      readingTimeMinutes: 10,
      footnotes: [],
      citations: [],
      bibliography: ["Comparative Studies in Nineteenth-Century Trade & Administrative History."],
      viewCount: 640,
      publishedAt: daysAgo(18),
      isIndexable: true,
      createdAt: daysAgo(20),
      updatedAt: daysAgo(18),
    },
    {
      id: "70000000-0000-4000-8000-000000000007",
      slug: "minilateral-diplomacy-fragmented-order",
      title: "Minilateralism Without Paralysis: Coalitions of Capability in Contemporary Diplomacy",
      subtitle: "Why targeted three-to-five-state groupings are outpacing universal treaty bodies",
      abstract:
        "As consensus procedures stall in legacy multilateral institutions, issue-driven minilateral coalitions are emerging as pragmatic policy instruments.",
      bodyMarkdown: `## Functional Coalitions

From maritime domain awareness in the Indo-Pacific to green shipping corridors in Europe, governments increasingly rely on smaller, flexible coalitions anchored in shared technical capabilities rather than ideological uniformity.

## Limits of Minilateralism

Without transparent linkage to broader international law, fragmented groupings risk duplicating standards and excluding smaller developing states.`,
      coverImageUrl: "/covers/cover-diplomacy.svg",
      coverImageAlt: "Interlocking diplomatic geometry illustration",
      contributorId: "60000000-0000-4000-8000-000000000001",
      categoryId: "30000000-0000-4000-8000-000000000002",
      researchAreaId: "20000000-0000-4000-8000-000000000006",
      tags: ["Minilateralism"],
      status: "published",
      articleType: "briefing",
      isFeatured: false,
      isTddPerspective: false,
      readingTimeMinutes: 6,
      footnotes: [],
      citations: [],
      bibliography: ["Global Governance Literature Survey (Public Sources)."],
      viewCount: 590,
      publishedAt: daysAgo(22),
      isIndexable: true,
      createdAt: daysAgo(24),
      updatedAt: daysAgo(22),
    },
    {
      id: "70000000-0000-4000-8000-000000000008",
      slug: "state-capacity-digital-public-infrastructure",
      title: "Digital Public Infrastructure and Institutional Trust: Governance Lessons from Emerging Economies",
      subtitle: "Balancing interoperable identity and payment rails with statutory privacy safeguards",
      abstract:
        "Open-protocol digital public infrastructure can lower transaction friction at national scale, provided independent oversight keeps pace with adoption.",
      bodyMarkdown: `## Architectural Choices Matter

Countries deploying open-API digital payment and verification layers demonstrate measurable gains in financial inclusion. However, durable public trust hinges on statutory data minimisation, independent grievance redressal, and transparent security audits.

## Core Design Principles

- Open standards over proprietary lock-in.
- Explicit legislative privacy guardrails prior to mandatory integration.
- Offline resilience for rural and disaster-affected regions.`,
      coverImageUrl: "/covers/cover-policy.svg",
      coverImageAlt: "Clean institutional grid diagram",
      contributorId: "60000000-0000-4000-8000-000000000002",
      categoryId: "30000000-0000-4000-8000-000000000009",
      researchAreaId: "20000000-0000-4000-8000-000000000009",
      tags: ["State Capacity"],
      status: "published",
      articleType: "analysis",
      isFeatured: false,
      isTddPerspective: true,
      readingTimeMinutes: 7,
      footnotes: [],
      citations: [],
      bibliography: ["World Bank GovTech Public Reference Notes."],
      viewCount: 510,
      publishedAt: daysAgo(26),
      isIndexable: true,
      createdAt: daysAgo(28),
      updatedAt: daysAgo(26),
    },
    {
      id: "70000000-0000-4000-8000-000000000009",
      slug: "hybrid-deterrence-maritime-grey-zone-draft",
      title: "Grey-Zone Thresholds in Archipelagic Waters: Conceptual Framework",
      subtitle: "Draft manuscript awaiting editorial review",
      abstract:
        "Internal working draft assessing how legal ambiguity and civil-maritime dual-use vessels complicate escalation management.",
      bodyMarkdown: `## Working Draft Overview

This manuscript is currently under editorial workflow demonstration and is intentionally excluded from public search and reader listings until approved and published.`,
      coverImageUrl: "/covers/cover-maritime.svg",
      contributorId: "60000000-0000-4000-8000-000000000001",
      categoryId: "30000000-0000-4000-8000-000000000003",
      researchAreaId: "20000000-0000-4000-8000-000000000002",
      tags: ["Maritime Security"],
      status: "submitted_for_review",
      articleType: "analysis",
      isFeatured: false,
      isTddPerspective: false,
      readingTimeMinutes: 5,
      footnotes: [],
      citations: [],
      bibliography: [],
      viewCount: 0,
      publishedAt: null,
      isIndexable: false,
      createdBy: "00000000-0000-4000-8000-000000000003",
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
  ];

  const editorialReviews: EditorialReview[] = [
    {
      id: "er-1",
      articleId: "70000000-0000-4000-8000-000000000009",
      articleTitle: "Grey-Zone Thresholds in Archipelagic Waters: Conceptual Framework",
      reviewerId: "00000000-0000-4000-8000-000000000003",
      reviewerName: "Research Fellow (Author Role)",
      fromStatus: "draft",
      toStatus: "submitted_for_review",
      decision: "submitted",
      notes: "Submitted initial draft for senior editorial review.",
      createdAt: daysAgo(1),
    },
  ];

  const publicationCategories: PublicationCategory[] = [
    { id: "40000000-0000-4000-8000-000000000001", slug: "research-papers", name: "Research Papers", displayOrder: 1 },
    { id: "40000000-0000-4000-8000-000000000002", slug: "policy-briefs", name: "Policy Briefs", displayOrder: 2 },
    { id: "40000000-0000-4000-8000-000000000003", slug: "white-papers", name: "White Papers", displayOrder: 3 },
    { id: "40000000-0000-4000-8000-000000000004", slug: "working-papers", name: "Working Papers", displayOrder: 4 },
    { id: "40000000-0000-4000-8000-000000000005", slug: "special-reports", name: "Special Reports", displayOrder: 5 },
    { id: "40000000-0000-4000-8000-000000000006", slug: "strategic-assessments", name: "Strategic Assessments", displayOrder: 6 },
    { id: "40000000-0000-4000-8000-000000000007", slug: "discussion-papers", name: "Discussion Papers", displayOrder: 7 },
    { id: "40000000-0000-4000-8000-000000000008", slug: "annual-reports", name: "Annual Reports", displayOrder: 8 },
    { id: "40000000-0000-4000-8000-000000000009", slug: "research-monographs", name: "Research Monographs", displayOrder: 9 },
  ];

  const publications: Publication[] = [
    {
      id: "80000000-0000-4000-8000-000000000001",
      slug: "indian-ocean-maritime-corridors-2026",
      title: "Maritime Corridors and Critical Infrastructure in the Indian Ocean Basin",
      subtitle: "TDD Research Paper No. 01 (Demonstration Publication)",
      abstract:
        "A comparative strategic assessment of port infrastructure, subsea cable landings, and maritime domain awareness cooperation across the Indian Ocean littoral.",
      categoryId: "40000000-0000-4000-8000-000000000001",
      researchAreaId: "20000000-0000-4000-8000-000000000001",
      authorName: "Dr. Aravind Mehta [Demonstration Profile]",
      contributorId: "60000000-0000-4000-8000-000000000001",
      coAuthors: [],
      coverImageUrl: "/covers/cover-maritime.svg",
      pdfUrl: "/api/publications/80000000-0000-4000-8000-000000000001/download",
      pageCount: 42,
      publicationYear: 2026,
      publishedAt: daysAgo(5),
      doi: "10.5555/tdd.demo.2026.001",
      keywords: ["Indian Ocean", "Maritime Security", "Subsea Cables", "Infrastructure"],
      citationApa: "Mehta, A. (2026). Maritime Corridors and Critical Infrastructure in the Indian Ocean Basin. Thuggee and Dacoity Department.",
      citationChicago: 'Mehta, Aravind. "Maritime Corridors and Critical Infrastructure in the Indian Ocean Basin." Thuggee and Dacoity Department (2026).',
      citationMla: 'Mehta, Aravind. "Maritime Corridors and Critical Infrastructure in the Indian Ocean Basin." Thuggee and Dacoity Department, 2026.',
      isPublic: true,
      isFeatured: true,
      status: "published",
      downloadCount: 148,
      createdAt: daysAgo(5),
      updatedAt: daysAgo(5),
    },
    {
      id: "80000000-0000-4000-8000-000000000002",
      slug: "geoeconomic-fragmentation-mineral-policy-brief",
      title: "Critical Mineral Refining & Export Governance: Options for Middle Powers",
      subtitle: "TDD Policy Brief No. 04 (Demonstration Publication)",
      abstract:
        "Evaluates processing bottlenecks, environmental compliance standards, and joint-venture financing models in battery and rare-earth value chains.",
      categoryId: "40000000-0000-4000-8000-000000000002",
      researchAreaId: "20000000-0000-4000-8000-000000000005",
      authorName: "Claire Vane [Demonstration Profile]",
      contributorId: "60000000-0000-4000-8000-000000000002",
      coAuthors: [],
      coverImageUrl: "/covers/cover-economics.svg",
      pdfUrl: "/api/publications/80000000-0000-4000-8000-000000000002/download",
      pageCount: 18,
      publicationYear: 2026,
      publishedAt: daysAgo(14),
      doi: "10.5555/tdd.demo.2026.002",
      keywords: ["Critical Minerals", "Geoeconomics", "Trade Policy"],
      citationApa: "Vane, C. (2026). Critical Mineral Refining & Export Governance: Options for Middle Powers. Thuggee and Dacoity Department.",
      citationChicago: 'Vane, Claire. "Critical Mineral Refining & Export Governance: Options for Middle Powers." Thuggee and Dacoity Department (2026).',
      citationMla: 'Vane, Claire. "Critical Mineral Refining & Export Governance: Options for Middle Powers." Thuggee and Dacoity Department, 2026.',
      isPublic: true,
      isFeatured: true,
      status: "published",
      downloadCount: 94,
      createdAt: daysAgo(14),
      updatedAt: daysAgo(14),
    },
    {
      id: "80000000-0000-4000-8000-000000000003",
      slug: "osint-verification-standards-white-paper",
      title: "Open-Source Verification Protocol for Policy Institutions",
      subtitle: "TDD White Paper (Demonstration Publication)",
      abstract:
        "Establishes transparent evidentiary standards, confidence-level definitions, and source documentation rules for lawful public-source analysis.",
      categoryId: "40000000-0000-4000-8000-000000000003",
      researchAreaId: "20000000-0000-4000-8000-000000000004",
      authorName: "Tariq Al-Mansoor [Demonstration Profile]",
      contributorId: "60000000-0000-4000-8000-000000000003",
      coAuthors: [],
      coverImageUrl: "/covers/cover-osint.svg",
      pdfUrl: "/api/publications/80000000-0000-4000-8000-000000000003/download",
      pageCount: 29,
      publicationYear: 2026,
      publishedAt: daysAgo(21),
      doi: "10.5555/tdd.demo.2026.003",
      keywords: ["OSINT", "Methodology", "Verification", "Research Integrity"],
      citationApa: "Al-Mansoor, T. (2026). Open-Source Verification Protocol for Policy Institutions. Thuggee and Dacoity Department.",
      citationChicago: 'Al-Mansoor, Tariq. "Open-Source Verification Protocol for Policy Institutions." Thuggee and Dacoity Department (2026).',
      citationMla: 'Al-Mansoor, Tariq. "Open-Source Verification Protocol for Policy Institutions." Thuggee and Dacoity Department, 2026.',
      isPublic: true,
      isFeatured: true,
      status: "published",
      downloadCount: 112,
      createdAt: daysAgo(21),
      updatedAt: daysAgo(21),
    },
    {
      id: "80000000-0000-4000-8000-000000000004",
      slug: "eurasian-transit-corridors-special-report",
      title: "Trans-Eurasian Land & Rail Corridors: Capacity, Customs, and Strategic Risk",
      subtitle: "TDD Special Report (Demonstration Publication)",
      abstract:
        "Assesses multimodal rail throughput, gauge-break friction, and insurance constraints across Central Asian and Caucasian transit routes.",
      categoryId: "40000000-0000-4000-8000-000000000005",
      researchAreaId: "20000000-0000-4000-8000-000000000001",
      authorName: "Dr. Elena K. Novak [Demonstration Profile]",
      contributorId: "60000000-0000-4000-8000-000000000004",
      coAuthors: [],
      coverImageUrl: "/covers/cover-history.svg",
      pdfUrl: "/api/publications/80000000-0000-4000-8000-000000000004/download",
      pageCount: 54,
      publicationYear: 2025,
      publishedAt: daysAgo(45),
      doi: "10.5555/tdd.demo.2025.004",
      keywords: ["Eurasia", "Connectivity", "Trade Corridors"],
      citationApa: "Novak, E. K. (2025). Trans-Eurasian Land & Rail Corridors: Capacity, Customs, and Strategic Risk. Thuggee and Dacoity Department.",
      citationChicago: 'Novak, Elena K. "Trans-Eurasian Land & Rail Corridors: Capacity, Customs, and Strategic Risk." Thuggee and Dacoity Department (2025).',
      citationMla: 'Novak, Elena K. "Trans-Eurasian Land & Rail Corridors: Capacity, Customs, and Strategic Risk." Thuggee and Dacoity Department, 2025.',
      isPublic: true,
      isFeatured: true,
      status: "published",
      downloadCount: 76,
      createdAt: daysAgo(45),
      updatedAt: daysAgo(45),
    },
    {
      id: "80000000-0000-4000-8000-000000000005",
      slug: "internal-editorial-methodology-restricted",
      title: "Restricted Internal Review: Draft Citation Standards",
      subtitle: "Staff-Only Working Document",
      abstract: "Internal working document restricted from public downloads.",
      categoryId: "40000000-0000-4000-8000-000000000004",
      researchAreaId: "20000000-0000-4000-8000-000000000004",
      authorName: "TDD Editorial Board",
      coAuthors: [],
      pdfUrl: "/api/publications/80000000-0000-4000-8000-000000000005/download",
      pageCount: 12,
      publicationYear: 2026,
      keywords: ["Internal"],
      isPublic: false,
      isFeatured: false,
      status: "draft",
      downloadCount: 0,
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },
  ];

  const regions: Region[] = [
    {
      id: "50000000-0000-4000-8000-000000000001",
      slug: "south-asia",
      name: "South Asia",
      summary: "Examining continental connectivity, maritime Indian Ocean security, and domestic institutional trajectories.",
      strategicSignificance: "Central crossroads between Indo-Pacific sea lanes, Eurasian land corridors, and rapidly expanding digital economies.",
      keyDynamics: ["Indian Ocean maritime domain awareness", "Cross-border river basin governance", "Digital public infrastructure expansion"],
      displayOrder: 1,
    },
    {
      id: "50000000-0000-4000-8000-000000000002",
      slug: "east-asia",
      name: "East Asia",
      summary: "Tracking industrial supply chains, maritime stability, and strategic deterrence architecture.",
      strategicSignificance: "Global hub for advanced semiconductor fabrication, maritime commerce, and major-power strategic competition.",
      keyDynamics: ["Semiconductor chokepoints", "Maritime freedom of navigation", "Demographic transition & industrial automation"],
      displayOrder: 2,
    },
    {
      id: "50000000-0000-4000-8000-000000000003",
      slug: "southeast-asia",
      name: "Southeast Asia",
      summary: "Analysing ASEAN centrality, archipelagic corridors, and middle-power economic hedging.",
      strategicSignificance: "Straddles critical straits linking the Pacific and Indian Oceans while anchoring diversified manufacturing.",
      keyDynamics: ["Strait of Malacca resilience", "Critical mineral processing", "ASEAN minilateral alignments"],
      displayOrder: 3,
    },
    {
      id: "50000000-0000-4000-8000-000000000004",
      slug: "middle-east",
      name: "Middle East",
      summary: "Evaluating maritime chokepoints, energy diversification, and diplomatic normalisation frameworks.",
      strategicSignificance: "Connects European, African, and Asian trade corridors amidst rapid sovereign-wealth industrial transformation.",
      keyDynamics: ["Red Sea shipping risk", "Sovereign AI and energy transition", "Regional security architecture"],
      displayOrder: 4,
    },
    {
      id: "50000000-0000-4000-8000-000000000005",
      slug: "europe",
      name: "Europe",
      summary: "Monitoring defence industrial integration, energy independence, and regulatory diplomacy.",
      strategicSignificance: "Navigating collective security restructuring alongside assertive technology and trade regulation.",
      keyDynamics: ["European defence procurement integration", "Grid decarbonisation & LNG corridors", "Cross-border regulatory standards"],
      displayOrder: 5,
    },
    {
      id: "50000000-0000-4000-8000-000000000006",
      slug: "north-america",
      name: "North America",
      summary: "Assessing industrial policy, alliance commitments, and technological governance.",
      strategicSignificance: "Anchored by integrated continental manufacturing, reserve currency infrastructure, and frontier R&D ecosystems.",
      keyDynamics: ["Near-shoring industrial supply chains", "Export-control coordination", "Critical infrastructure cyber resilience"],
      displayOrder: 6,
    },
    {
      id: "50000000-0000-4000-8000-000000000007",
      slug: "africa",
      name: "Africa",
      summary: "Studying continental free trade implementation, critical minerals, and urban governance.",
      strategicSignificance: "Rapidly urbanising continent holding key transition-mineral reserves and evolving regional security mechanisms.",
      keyDynamics: ["AfCFTA corridor development", "Debt restructuring & sovereign finance", "Sahel and Horn security dynamics"],
      displayOrder: 7,
    },
    {
      id: "50000000-0000-4000-8000-000000000008",
      slug: "latin-america",
      name: "Latin America",
      summary: "Reviewing lithium supply chains, agricultural trade diplomacy, and institutional resilience.",
      strategicSignificance: "Key supplier of energy transition minerals and agricultural exports navigating multipolar investment.",
      keyDynamics: ["Lithium triangle governance", "Port infrastructure investments", "Regional environmental diplomacy"],
      displayOrder: 8,
    },
    {
      id: "50000000-0000-4000-8000-000000000009",
      slug: "central-asia",
      name: "Central Asia",
      summary: "Analysing middle-corridor transit networks, water diplomacy, and multi-vector foreign policy.",
      strategicSignificance: "Landlocked Eurasian pivot balancing infrastructure links across East Asia, South Asia, and Europe.",
      keyDynamics: ["Trans-Caspian trade corridor", "Glacial melt & transboundary water", "Multi-vector diplomatic balancing"],
      displayOrder: 9,
    },
  ];

  const countryProfiles: CountryProfile[] = [
    {
      id: "90000000-0000-4000-8000-000000000001",
      slug: "india",
      name: "India",
      isoCode: "IN",
      regionId: "50000000-0000-4000-8000-000000000001",
      capital: "New Delhi",
      populationEstimate: "~1.44 billion (UN reference)",
      gdpNominalEstimate: "~$3.9 trillion (IMF reference)",
      overview: "Demonstration Country Dossier: Federal parliamentary republic and major Indo-Pacific maritime and continental economy balancing strategic autonomy with minilateral partnerships.",
      politicalSystem: "Federal parliamentary constitutional republic with bicameral legislature, independent judiciary, and multi-party electoral competition.",
      economySummary: "Services-led growth accompanied by expanding electronics manufacturing, public digital payment rails, and infrastructure investment.",
      foreignRelations: "Multi-alignment diplomacy engaging Quad partners, BRICS frameworks, European trade negotiations, and Global South development initiatives.",
      strategicPartnerships: "Strategic and defence-technology partnerships across North America, Europe, Japan, France, and Indian Ocean littoral states.",
      defencePolicy: "Prioritises maritime domain awareness in the Indian Ocean, northern border infrastructure, and domestic defence industrial indigenisation.",
      majorDevelopments: [
        "Expansion of domestic semiconductor assembly initiatives",
        "Indian Ocean maritime logistics partnerships",
        "Digital public infrastructure export frameworks",
      ],
      historicalContext: "Post-1947 non-aligned foundations evolved after 1991 economic liberalisation into pragmatic strategic autonomy.",
      indicators: { tradeOpenness: 45, digitalReadiness: 78, maritimeIndex: 82 },
      status: "published",
      isDemonstration: true,
      lastReviewedAt: daysAgo(7),
    },
    {
      id: "90000000-0000-4000-8000-000000000002",
      slug: "japan",
      name: "Japan",
      isoCode: "JP",
      regionId: "50000000-0000-4000-8000-000000000002",
      capital: "Tokyo",
      populationEstimate: "~123 million",
      gdpNominalEstimate: "~$4.1 trillion",
      overview: "Demonstration Country Dossier: Advanced industrial democracy anchoring East Asian maritime stability, precision manufacturing, and economic security diplomacy.",
      politicalSystem: "Unitary parliamentary constitutional monarchy with bicameral National Diet.",
      economySummary: "High-precision manufacturing, robotics, semiconductor materials, and substantial overseas capital investment.",
      foreignRelations: "Anchored in the US-Japan alliance alongside deepened security and economic-security cooperation across Europe, Australia, and Southeast Asia.",
      strategicPartnerships: "Quad coordination, G7 economic-security alignment, and bilateral infrastructure financing in ASEAN and South Asia.",
      defencePolicy: "Ongoing implementation of updated National Security Strategy emphasising counterstrike capabilities, cyber resilience, and supply-chain security.",
      majorDevelopments: [
        "Semiconductor equipment and materials resilience subsidies",
        "Expanded trilateral maritime exercises",
        "Economic security clearance frameworks",
      ],
      historicalContext: "Post-1945 constitutional pacifism and rapid industrial reconstruction shaped modern civic institutions and alliance diplomacy.",
      indicators: { tradeOpenness: 42, digitalReadiness: 85, maritimeIndex: 88 },
      status: "published",
      isDemonstration: true,
      lastReviewedAt: daysAgo(10),
    },
    {
      id: "90000000-0000-4000-8000-000000000003",
      slug: "germany",
      name: "Germany",
      isoCode: "DE",
      regionId: "50000000-0000-4000-8000-000000000005",
      capital: "Berlin",
      populationEstimate: "~84 million",
      gdpNominalEstimate: "~$4.6 trillion",
      overview: "Demonstration Country Dossier: Europe's largest industrial economy undergoing structural energy transition and defence procurement reform.",
      politicalSystem: "Federal parliamentary republic composed of sixteen states (Länder) with proportional representation.",
      economySummary: "Export-oriented precision engineering, chemicals, automotive transition, and Mittelstand industrial clusters.",
      foreignRelations: "Central pillar of European Union and NATO collective security while recalibrating trade exposure to single-source supply chains.",
      strategicPartnerships: "EU single market integration, Franco-German industrial initiatives, and NATO eastern-flank commitments.",
      defencePolicy: "Multi-year procurement modernisation aimed at replenishing readiness stocks and integrating air-defence networks.",
      majorDevelopments: [
        "Grid expansion and LNG import diversification",
        "Defence procurement reform debates",
        "Industrial decarbonisation subsidies",
      ],
      historicalContext: "Post-1990 reunification consolidated democratic federalism within deepening European institutional integration.",
      indicators: { tradeOpenness: 88, digitalReadiness: 80, maritimeIndex: 64 },
      status: "published",
      isDemonstration: true,
      lastReviewedAt: daysAgo(14),
    },
    {
      id: "90000000-0000-4000-8000-000000000004",
      slug: "brazil",
      name: "Brazil",
      isoCode: "BR",
      regionId: "50000000-0000-4000-8000-000000000008",
      capital: "Brasília",
      populationEstimate: "~212 million",
      gdpNominalEstimate: "~$2.2 trillion",
      overview: "Demonstration Country Dossier: South America's largest economy and pivotal actor in global agricultural trade, biofuels, and climate diplomacy.",
      politicalSystem: "Federal presidential constitutional republic with bicameral National Congress.",
      economySummary: "Major global exporter of soy, iron ore, and energy commodities alongside diversified domestic services and aerospace manufacturing.",
      foreignRelations: "Advocates multipolar diplomatic engagement across Mercosur, BRICS, G20, and bilateral ties with North America, Europe, and Asia.",
      strategicPartnerships: "South Atlantic maritime cooperation and regional Amazon basin environmental coordination.",
      defencePolicy: "Focuses on border monitoring, naval modernisation, and aerospace dual-use capabilities.",
      majorDevelopments: [
        "Biofuel and renewable grid integration",
        "Port logistics upgrades",
        "Multilateral climate-finance proposals",
      ],
      historicalContext: "1988 constitution entrenched democratic governance and federal fiscal institutions.",
      indicators: { tradeOpenness: 36, digitalReadiness: 71, maritimeIndex: 69 },
      status: "published",
      isDemonstration: true,
      lastReviewedAt: daysAgo(15),
    },
    {
      id: "90000000-0000-4000-8000-000000000005",
      slug: "kenya",
      name: "Kenya",
      isoCode: "KE",
      regionId: "50000000-0000-4000-8000-000000000007",
      capital: "Nairobi",
      populationEstimate: "~56 million",
      gdpNominalEstimate: "~$115 billion",
      overview: "Demonstration Country Dossier: East African logistics, financial-technology, and diplomatic hub connecting Indian Ocean trade with inland corridors.",
      politicalSystem: "Presidential representative democratic republic with devolved county governments under the 2010 Constitution.",
      economySummary: "Regional leader in mobile financial services, geothermal energy generation, horticulture, and port transit.",
      foreignRelations: "Active mediator in East African Community and Horn of Africa peace initiatives, maintaining broad economic partnerships.",
      strategicPartnerships: "Port of Mombasa and Lamu corridor partnerships alongside multilateral peacekeeping contributions.",
      defencePolicy: "Emphasis on counter-insurgency coordination, maritime security off the Somali basin, and regional stability operations.",
      majorDevelopments: [
        "Geothermal renewable grid expansion",
        "Mombasa-Nairobi corridor logistics",
        "Regional mediation initiatives",
      ],
      historicalContext: "2010 constitutional devolution reshaped sub-national governance and fiscal allocation.",
      indicators: { tradeOpenness: 33, digitalReadiness: 68, maritimeIndex: 62 },
      status: "published",
      isDemonstration: true,
      lastReviewedAt: daysAgo(18),
    },
  ];

  const intelligenceEntries: IntelligenceEntry[] = [
    {
      id: "a0000000-0000-4000-8000-000000000001",
      slug: "red-sea-cable-repair-coordination-note",
      headline: "Commercial Vessel Rerouting and Subsea Repair Permit Delays in Southern Maritime Corridors",
      entryType: "situation_monitor",
      countryOrRegion: "Middle East / Indian Ocean",
      regionId: "50000000-0000-4000-8000-000000000004",
      subject: "Maritime Logistics & Telecoms",
      occurredAt: daysAgo(2),
      verificationStatus: "verified_public_record",
      confidenceAssessment: "High",
      analyticalContext:
        "Publicly disclosed shipping advisories and telecommunications operator notices show sustained transit rerouting around the Cape of Good Hope, elevating regional port congestion and lengthening cable maintenance schedules.",
      verificationMethodology: "Cross-checked against public maritime advisories and operator network status bulletins.",
      sources: [
        {
          id: "is-1",
          sourceName: "International Maritime Organization Public Circulars",
          sourceType: "public_document",
          publicationDate: daysAgo(2).slice(0, 10),
          reliabilityNote: "Official intergovernmental maritime safety notices.",
        },
      ],
      status: "published",
      createdAt: daysAgo(2),
    },
    {
      id: "a0000000-0000-4000-8000-000000000002",
      slug: "trans-caspian-rail-throughput-review",
      headline: "Public Customs Data Indicates Rising Container Transit Across Trans-Caspian Intermodal Links",
      entryType: "situation_monitor",
      countryOrRegion: "Central Asia",
      regionId: "50000000-0000-4000-8000-000000000009",
      subject: "Trade & Connectivity",
      occurredAt: daysAgo(4),
      verificationStatus: "corroborated_osint",
      confidenceAssessment: "Moderate",
      analyticalContext:
        "Port throughput reports from Caspian ferry terminals indicate incremental volume growth, though winter weather and rolling-stock imbalances still constrain year-round reliability.",
      verificationMethodology: "Corroborated using national railway quarterly statistical releases and port authority public bulletins.",
      sources: [
        {
          id: "is-2",
          sourceName: "National Railway & Port Authority Statistical Bulletins",
          sourceType: "public_dataset",
          publicationDate: daysAgo(4).slice(0, 10),
        },
      ],
      status: "published",
      createdAt: daysAgo(4),
    },
    {
      id: "a0000000-0000-4000-8000-000000000003",
      slug: "osint-port-expansion-berth-telemetry",
      headline: "Public Satellite Imagery Review: Deep-Water Container Terminal Berth Extension (Demonstration OSINT Brief)",
      entryType: "osint_research",
      countryOrRegion: "Southeast Asia",
      regionId: "50000000-0000-4000-8000-000000000003",
      subject: "Infrastructure & OSINT",
      occurredAt: daysAgo(8),
      verificationStatus: "verified_public_record",
      confidenceAssessment: "High",
      analyticalContext:
        "Comparison of multi-date public optical imagery (2023–2026) confirms completion of two additional deep-water gantry berths matching municipal port authority expansion filings.",
      verificationMethodology: "Historical optical imagery compared with publicly tendered civil engineering permits and port authority annual reports.",
      geolocationNote: "Public commercial port zone referenced in municipal harbour master notices.",
      sources: [
        {
          id: "is-3",
          sourceName: "Municipal Port Authority Public Annual Filings",
          sourceType: "public_registry",
          publicationDate: daysAgo(8).slice(0, 10),
        },
      ],
      status: "published",
      createdAt: daysAgo(8),
    },
    {
      id: "a0000000-0000-4000-8000-000000000004",
      slug: "osint-solar-grid-substation-corroboration",
      headline: "Open-Source Grid Corroboration: High-Voltage Interconnector Commissioning Milestones",
      entryType: "osint_research",
      countryOrRegion: "South Asia",
      regionId: "50000000-0000-4000-8000-000000000001",
      subject: "Energy Infrastructure",
      occurredAt: daysAgo(11),
      verificationStatus: "corroborated_osint",
      confidenceAssessment: "High",
      analyticalContext:
        "Regulatory grid operator commissioning notices align with public aerial construction milestones along cross-regional transmission corridors.",
      verificationMethodology: "Verified against national electricity regulator public orders and open geospatial land-use layers.",
      geolocationNote: "Grid corridor documented in public environmental impact assessment filings.",
      sources: [
        {
          id: "is-4",
          sourceName: "Electricity Regulator Public Commissioning Orders",
          sourceType: "public_document",
          publicationDate: daysAgo(11).slice(0, 10),
        },
      ],
      status: "published",
      createdAt: daysAgo(11),
    },
  ];

  const datasets: Dataset[] = [
    {
      id: "b0000000-0000-4000-8000-000000000001",
      slug: "regional-maritime-chokepoint-concentration",
      title: "Illustrative Maritime & Subsea Corridor Traffic Index (Demonstration Dataset)",
      category: "Maritime & Infrastructure",
      description: "Comparative index illustrating vessel transit density and subsea cable corridor concentration across major maritime passages.",
      methodology: "Synthesised from publicly published international shipping statistics and public submarine cable landing counts normalised on a 0–100 comparative index.",
      limitations: "Demonstration composite for analytical illustration; does not substitute for real-time commercial AIS feeds. Seasonal variations are smoothed.",
      coveragePeriod: "2021–2025 (Annual Baseline)",
      lastUpdatedLabel: "Q4 2026 (Demonstration)",
      chartType: "bar",
      seriesData: {
        labels: ["Strait of Malacca", "Suez / Red Sea", "Strait of Hormuz", "Panama Canal", "English Channel"],
        datasets: [
          { label: "Commercial Transit Index", data: [92, 74, 68, 61, 84] },
          { label: "Subsea Cable Concentration Index", data: [86, 91, 34, 42, 79] },
        ],
      },
      tabularData: [
        { corridor: "Strait of Malacca", transitIndex: 92, cableIndex: 86, primaryRisk: "Traffic congestion" },
        { corridor: "Suez / Red Sea", transitIndex: 74, cableIndex: 91, primaryRisk: "Regional security & rerouting" },
        { corridor: "Strait of Hormuz", transitIndex: 68, cableIndex: 34, primaryRisk: "Energy transit vulnerability" },
        { corridor: "Panama Canal", transitIndex: 61, cableIndex: 42, primaryRisk: "Hydrological draft limits" },
        { corridor: "English Channel", transitIndex: 84, cableIndex: 79, primaryRisk: "Dense fishing & anchor activity" },
      ],
      sources: [
        { id: "ds-1", sourceTitle: "UNCTAD Maritime Transport Review (Public)", publisher: "UNCTAD", accessedDate: "2026-10-01" },
        { id: "ds-2", sourceTitle: "Public Submarine Cable Topology Directory", publisher: "TeleGeography", accessedDate: "2026-10-01" },
      ],
      status: "published",
    },
    {
      id: "b0000000-0000-4000-8000-000000000002",
      slug: "critical-mineral-processing-concentration",
      title: "Illustrative Processing Concentration in Energy Transition Minerals (Demonstration Dataset)",
      category: "Geoeconomics & Trade",
      description: "Demonstrates geographic concentration across midstream refining stages versus raw extraction.",
      methodology: "Aggregated from public IEA and USGS mineral commodity summaries showing refining capacity share trajectories.",
      limitations: "Public annual figures reflect declared commercial refining capacity and may lag recent joint-venture commissioning.",
      coveragePeriod: "2020–2025",
      lastUpdatedLabel: "Q4 2026 (Demonstration)",
      chartType: "line",
      seriesData: {
        labels: ["2020", "2021", "2022", "2023", "2024", "2025"],
        datasets: [
          { label: "Diversified Partner Processing Share (%)", data: [24, 25, 27, 30, 33, 36] },
          { label: "Single-Dominant Hub Share (%)", data: [76, 75, 73, 70, 67, 64] },
        ],
      },
      tabularData: [
        { year: "2020", diversifiedShare: 24, dominantHubShare: 76 },
        { year: "2023", diversifiedShare: 30, dominantHubShare: 70 },
        { year: "2025", diversifiedShare: 36, dominantHubShare: 64 },
      ],
      sources: [{ id: "ds-3", sourceTitle: "Global Critical Minerals Outlook (Public)", publisher: "IEA", accessedDate: "2026-10-05" }],
      status: "published",
    },
  ];

  const timelines: Timeline[] = [
    {
      id: "c0000000-0000-4000-8000-000000000001",
      slug: "evolution-of-indopacific-minilateralism",
      title: "Evolution of Indo-Pacific Minilateral Frameworks (Demonstration Timeline)",
      description: "Key diplomatic milestones illustrating the shift toward issue-focused minilateral coordination.",
      regionId: "50000000-0000-4000-8000-000000000001",
      status: "published",
      events: [
        {
          id: "te-1",
          eventDateLabel: "2007",
          sortDate: "2007-05-01",
          title: "Initial Quadrilateral Exploratory Dialogue",
          summary: "Exploratory diplomatic consultations initiated among four Indo-Pacific democracies alongside maritime exercises.",
          sourceCitation: "Public diplomatic archives",
        },
        {
          id: "te-2",
          eventDateLabel: "2017",
          sortDate: "2017-11-12",
          title: "Re-establishment of Senior Officials Consultations",
          summary: "Working-level consultations resumed in Manila focusing on maritime connectivity and rules-based order.",
          sourceCitation: "Official foreign ministry readouts",
        },
        {
          id: "te-3",
          eventDateLabel: "2022",
          sortDate: "2022-05-24",
          title: "Indo-Pacific Maritime Domain Awareness Initiative (IPMDA)",
          summary: "Launch of cooperative satellite-derived maritime tracking support for littoral partners.",
          sourceCitation: "Public summit joint statement",
        },
        {
          id: "te-4",
          eventDateLabel: "2025",
          sortDate: "2025-09-15",
          title: "Expanded Subsea Cable & Critical Technology Working Tracks",
          summary: "Institutionalisation of shared resilience guidelines for subsea cables and semiconductor supply chains.",
          sourceCitation: "Public ministerial communiqués",
        },
      ],
    },
  ];

  const events: TddEvent[] = [
    {
      id: "d0000000-0000-4000-8000-000000000001",
      slug: "maritime-chokepoints-roundtable-demo",
      title: "[Demonstration Event] Strategic Roundtable: Subsea Infrastructure & Maritime Chokepoints",
      eventType: "Roundtable",
      description:
        "Demonstration Event: An interactive analytical roundtable examining how repair-ship logistics, sovereign permitting, and maritime insurance shape global telecommunications resilience.",
      coverImageUrl: "/covers/cover-maritime.svg",
      startsAt: daysAhead(14),
      endsAt: new Date(new Date(daysAhead(14)).getTime() + 90 * 60_000).toISOString(),
      timezone: "UTC",
      format: "Online",
      venueDetails: "Hosted via TDD Secure Briefing Room (link issued upon registration approval)",
      privateMeetingLink: "https://meet.example.org/tdd-demo-roundtable-01",
      registrationLimit: 120,
      status: "upcoming",
      isDemonstration: true,
      speakers: [
        {
          id: "sp-1",
          contributorId: "60000000-0000-4000-8000-000000000001",
          speakerName: "Dr. Aravind Mehta [Demonstration Profile]",
          speakerRole: "Chair & Research Director",
          organisation: "TDD",
        },
        {
          id: "sp-2",
          contributorId: "60000000-0000-4000-8000-000000000003",
          speakerName: "Tariq Al-Mansoor [Demonstration Profile]",
          speakerRole: "OSINT Infrastructure Fellow",
          organisation: "TDD",
        },
      ],
    },
    {
      id: "d0000000-0000-4000-8000-000000000002",
      slug: "osint-verification-workshop-demo",
      title: "[Demonstration Event] Methodological Workshop: Evidentiary Standards in Open-Source Research",
      eventType: "Workshop",
      description:
        "Demonstration Event: Practical seminar on provenance verification, archival cross-referencing, and confidence calibration for policy researchers.",
      coverImageUrl: "/covers/cover-osint.svg",
      startsAt: daysAhead(24),
      endsAt: new Date(new Date(daysAhead(24)).getTime() + 120 * 60_000).toISOString(),
      timezone: "UTC",
      format: "Hybrid",
      venueDetails: "Online Stream & Seminar Room (Demonstration Venue)",
      privateMeetingLink: "https://meet.example.org/tdd-demo-workshop-02",
      registrationLimit: 80,
      status: "upcoming",
      isDemonstration: true,
      speakers: [
        {
          id: "sp-3",
          contributorId: "60000000-0000-4000-8000-000000000003",
          speakerName: "Tariq Al-Mansoor [Demonstration Profile]",
          speakerRole: "Lead Instructor",
          organisation: "TDD Intelligence Desk",
        },
      ],
    },
    {
      id: "d0000000-0000-4000-8000-000000000003",
      slug: "geoeconomics-annual-lecture-demo",
      title: "[Demonstration Event] Public Lecture: Middle Powers & Industrial Sovereignty",
      eventType: "Public Lecture",
      description:
        "Demonstration Event: Public lecture and Q&A assessing how mid-sized economies navigate export controls, industrial subsidies, and mineral diplomacy.",
      coverImageUrl: "/covers/cover-economics.svg",
      startsAt: daysAhead(35),
      endsAt: new Date(new Date(daysAhead(35)).getTime() + 90 * 60_000).toISOString(),
      timezone: "UTC",
      format: "Online",
      venueDetails: "Public Livestream (registration required for Q&A access)",
      privateMeetingLink: "https://meet.example.org/tdd-demo-lecture-03",
      registrationLimit: 250,
      status: "upcoming",
      isDemonstration: true,
      speakers: [
        {
          id: "sp-4",
          contributorId: "60000000-0000-4000-8000-000000000002",
          speakerName: "Claire Vane [Demonstration Profile]",
          speakerRole: "Keynote Lecturer",
          organisation: "TDD",
        },
      ],
    },
  ];

  const websitePages: WebsitePage[] = [
    {
      id: "wp-1",
      slug: "privacy-policy",
      title: "Privacy Policy",
      subtitle: "Draft Institutional Framework — Subject to Legal Review Prior to Launch",
      contentMarkdown: `## Institutional Data Minimisation

*Notice: This template provides an operational baseline and should be reviewed by qualified legal counsel in your jurisdiction before public deployment.*

Thuggee and Dacoity Department (TDD) collects only the information necessary to deliver requested services: newsletter subscriptions, event registrations, and responses to enquiries.

### Information Collected

- **Newsletter Subscriptions**: Email address, optional name, selected research topics, and explicit consent timestamp.
- **Event Registrations**: Name, email, optional organisation, and attendance status.
- **Contact Enquiries**: Name, email, organisation, category, and message content.
- **Aggregated Analytics**: Non-identifying page view counts and publication download totals.

### Your Rights

You may unsubscribe from briefings or request deletion of your contact records at any time.`,
      pageType: "legal",
      isPublished: true,
      updatedAt: daysAgo(10),
    },
    {
      id: "wp-2",
      slug: "terms-of-use",
      title: "Terms of Use",
      subtitle: "Draft Institutional Framework — Subject to Legal Review Prior to Launch",
      contentMarkdown: `## Use of Published Research

*Notice: Obtain formal legal review before launching publicly.*

All analytical articles, research papers, datasets, and institutional commentary published on the TDD platform are provided for educational, scholarly, and policy research purposes.

### Citation & Attribution

Readers may cite TDD publications using the bibliographic references provided on each publication record.`,
      pageType: "legal",
      isPublished: true,
      updatedAt: daysAgo(10),
    },
    {
      id: "wp-3",
      slug: "cookie-policy",
      title: "Cookie Policy",
      subtitle: "Essential Session & Consent Preferences",
      contentMarkdown: `## Essential & Optional Cookies

TDD uses strictly necessary HttpOnly session cookies to secure authenticated editorial sessions and remember your cookie consent preference. Optional analytics remain inactive unless explicitly enabled.`,
      pageType: "legal",
      isPublished: true,
      updatedAt: daysAgo(10),
    },
    {
      id: "wp-4",
      slug: "editorial-policy",
      title: "Editorial Policy",
      subtitle: "Standards of Independence, Verification, and Accountability",
      contentMarkdown: `## Editorial Principles

1. **Independence**: TDD is an independent intellectual institution and does not represent any government, political party, intelligence agency, or law-enforcement organisation.
2. **Evidence & Lawful Sources**: All analysis relies on lawful, verifiable public records, scholarly literature, and transparent methodologies.
3. **Separating Fact from Hypothesis**: Verified observations are explicitly distinguished from analytical interpretations and scenario projections.
4. **Structured Peer & Editorial Review**: Researcher submissions pass through formal editorial review prior to publication.`,
      pageType: "institutional",
      isPublished: true,
      updatedAt: daysAgo(10),
    },
    {
      id: "wp-5",
      slug: "disclaimer",
      title: "Research Disclaimer",
      subtitle: "Institutional Independence & Demonstration Content Notice",
      contentMarkdown: `## Institutional Independence

The Thuggee and Dacoity Department (TDD) is an independent research and strategic analysis think tank. Its name reflects an intellectual commitment to uncovering hidden patterns and complex global networks; TDD is **not** a government department, intelligence service, military command, or law-enforcement body.

Demonstration profiles, events, and datasets marked as demonstration items exist for platform verification and should be replaced by administrators prior to public launch.`,
      pageType: "legal",
      isPublished: true,
      updatedAt: daysAgo(10),
    },
  ];

  const navigationItems: NavigationItem[] = [
    { id: "nav-1", label: "Home", href: "/", location: "header", displayOrder: 1, isVisible: true, openInNewTab: false },
    { id: "nav-2", label: "Research", href: "/research", location: "header", displayOrder: 2, isVisible: true, openInNewTab: false },
    { id: "nav-3", label: "Geopolitics", href: "/geopolitics", location: "header", displayOrder: 3, isVisible: true, openInNewTab: false },
    { id: "nav-4", label: "Strategic Affairs", href: "/strategic-affairs", location: "header", displayOrder: 4, isVisible: true, openInNewTab: false },
    { id: "nav-5", label: "Publications", href: "/publications", location: "header", displayOrder: 5, isVisible: true, openInNewTab: false },
    { id: "nav-6", label: "Data & Intelligence", href: "/intelligence", location: "header", displayOrder: 6, isVisible: true, openInNewTab: false },
    { id: "nav-7", label: "Contributors", href: "/contributors", location: "header", displayOrder: 7, isVisible: true, openInNewTab: false },
    { id: "nav-8", label: "Events", href: "/events", location: "header", displayOrder: 8, isVisible: true, openInNewTab: false },
    { id: "nav-9", label: "About TDD", href: "/about", location: "header", displayOrder: 9, isVisible: true, openInNewTab: false },
    { id: "nav-10", label: "Dispatch Registry", href: "/dispatch-registry", location: "header", displayOrder: 10, isVisible: true, openInNewTab: false },
    { id: "nav-11", label: "Contact", href: "/contact", location: "header", displayOrder: 11, isVisible: true, openInNewTab: false },
  ];

  const siteSettings: SiteSettings = {
    siteTitle: "Thuggee and Dacoity Department",
    siteAbbreviation: "TDD",
    tagline: "Insight Unveiled",
    heroStatement:
      "Understanding the forces, interests and ideas shaping our world through independent research, rigorous analysis and informed perspectives.",
    institutionalSummary:
      "The Thuggee and Dacoity Department (TDD) is an independent intellectual institution dedicated to geopolitical analysis, strategic affairs, security studies, economic developments, technology, history, and contemporary global affairs. TDD operates independently and does not represent any government, political party, intelligence agency, or law-enforcement organisation.",
    footerDescription:
      "An independent research and strategic analysis institution dedicated to evidence-based inquiry across geopolitics, international relations, economics, history, and global affairs.",
    contactEmail: "contact@tdd-research.org",
    pressEmail: "media@tdd-research.org",
    locationLabel: "Independent International Research Desk",
    logoLightUrl: "/logo-light.svg",
    logoDarkUrl: "/logo-dark.svg",
    faviconUrl: "/icon.svg",
    socialLinkedin: "https://www.linkedin.com",
    socialX: "https://x.com",
    socialInstagram: "https://www.instagram.com",
    socialYoutube: "https://www.youtube.com",
    seoDefaultTitle: "Thuggee and Dacoity Department (TDD) — Insight Unveiled",
    seoDefaultDescription:
      "An independent intellectual institution dedicated to geopolitical analysis, strategic affairs, security studies, economic developments, technology, history, and global affairs.",
    seoDefaultOgImage: "/og-default.svg",
    featuredArticleIds: includeDemoContent
      ? [
          "70000000-0000-4000-8000-000000000001",
          "70000000-0000-4000-8000-000000000002",
          "70000000-0000-4000-8000-000000000003",
          "70000000-0000-4000-8000-000000000004",
        ]
      : [],
    maintenanceMode: false,
    maintenanceMessage: "The TDD platform is currently undergoing scheduled editorial maintenance.",
    newsletterDoubleOptIn: true,
    demoContentRemoved: !includeDemoContent,
  };

  const mediaAssets: MediaAsset[] = [
    { id: "m-1", fileName: "cover-maritime.svg", storageBucket: "public-media", storagePath: "covers/cover-maritime.svg", publicUrl: "/covers/cover-maritime.svg", mimeType: "image/svg+xml", fileSizeBytes: 1240, altText: "Maritime corridors cover", isPrivate: false, createdAt: daysAgo(15) },
    { id: "m-2", fileName: "cover-economics.svg", storageBucket: "public-media", storagePath: "covers/cover-economics.svg", publicUrl: "/covers/cover-economics.svg", mimeType: "image/svg+xml", fileSizeBytes: 1120, altText: "Geoeconomics cover", isPrivate: false, createdAt: daysAgo(15) },
    { id: "m-3", fileName: "cover-osint.svg", storageBucket: "public-media", storagePath: "covers/cover-osint.svg", publicUrl: "/covers/cover-osint.svg", mimeType: "image/svg+xml", fileSizeBytes: 1080, altText: "OSINT verification cover", isPrivate: false, createdAt: daysAgo(15) },
  ];

  return {
    users,
    researchAreas,
    articleCategories,
    articleTags,
    contributors: includeDemoContent ? contributors : [],
    articles: includeDemoContent ? articles : [],
    articleVersions: [],
    editorialReviews: includeDemoContent ? editorialReviews : [],
    savedArticles: [],
    publicationCategories,
    publications: includeDemoContent ? publications : [],
    regions,
    countryProfiles: includeDemoContent ? countryProfiles : [],
    intelligenceEntries: includeDemoContent ? intelligenceEntries : [],
    datasets: includeDemoContent ? datasets : [],
    timelines: includeDemoContent ? timelines : [],
    events: includeDemoContent ? events : [],
    eventRegistrations: [],
    newsletterSubscribers: [],
    newsletterCampaigns: [],
    contactEnquiries: [],
    mediaAssets,
    websitePages,
    navigationItems,
    siteSettings,
    auditLogs: [
      {
        id: "aud-1",
        actorEmail: adminEmail,
        actorRole: "super_admin",
        action: "system.initialized",
        resourceType: "site_settings",
        resourceId: "global",
        metadata: { mode: "initial_seed" },
        createdAt: daysAgo(1),
      },
    ],
    analyticsEvents: [
      { id: "ae-1", eventType: "page_view", path: "/", createdAt: daysAgo(1) },
      { id: "ae-2", eventType: "article_view", resourceId: "70000000-0000-4000-8000-000000000001", topicSlug: "geopolitics", createdAt: daysAgo(1) },
      { id: "ae-3", eventType: "publication_download", resourceId: "80000000-0000-4000-8000-000000000001", topicSlug: "geopolitics-international-relations", createdAt: daysAgo(1) },
    ],
    consentRecords: [],
    passwordResetTokens: [],
  };
}

export function buildAnalyticsSummary(events: LocalStoreData["analyticsEvents"]): AnalyticsSummary {
  const topicCounts = new Map<string, number>();
  const searches: string[] = [];
  let totalPageViews = 0;
  let totalArticleViews = 0;
  let totalPublicationDownloads = 0;
  let totalSearches = 0;

  for (const ev of events) {
    if (ev.eventType === "page_view") totalPageViews++;
    if (ev.eventType === "article_view") totalArticleViews++;
    if (ev.eventType === "publication_download") totalPublicationDownloads++;
    if (ev.eventType === "search_query") {
      totalSearches++;
      if (ev.searchTerm && !searches.includes(ev.searchTerm)) searches.unshift(ev.searchTerm);
    }
    if (ev.topicSlug) {
      topicCounts.set(ev.topicSlug, (topicCounts.get(ev.topicSlug) ?? 0) + 1);
    }
  }

  return {
    totalPageViews,
    totalArticleViews,
    totalPublicationDownloads,
    totalSearches,
    topTopics: Array.from(topicCounts.entries())
      .map(([topic, count]) => ({ topic, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8),
    recentSearches: searches.slice(0, 8),
  };
}
