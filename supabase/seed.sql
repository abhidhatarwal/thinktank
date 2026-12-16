-- ============================================================================
-- THUGGEE AND DACOITY DEPARTMENT (TDD)
-- Demonstration Seed Data
-- Note: Contributors, events, and country dossiers seeded below are clearly
-- marked demonstration records for development and editorial replacement.
-- ============================================================================

-- 1. Roles
INSERT INTO public.roles (id, slug, name, description, hierarchy_level) VALUES
  ('10000000-0000-4000-8000-000000000001', 'super_admin', 'Super Admin', 'Complete platform control, security, roles, settings, and audit logs.', 100),
  ('10000000-0000-4000-8000-000000000002', 'admin', 'Administrator', 'Manage website content, contributors, publications, events, enquiries, and newsletter.', 80),
  ('10000000-0000-4000-8000-000000000003', 'editor', 'Editor', 'Create, edit, review, approve, and schedule research articles.', 60),
  ('10000000-0000-4000-8000-000000000004', 'researcher', 'Researcher / Author', 'Create and submit draft research articles and manage own submissions.', 40),
  ('10000000-0000-4000-8000-000000000005', 'subscriber', 'Subscriber', 'Public reader with bookmarking and newsletter preference access.', 10)
ON CONFLICT (slug) DO NOTHING;

-- 2. Permissions
INSERT INTO public.permissions (code, resource, action, description) VALUES
  ('articles.create', 'articles', 'create', 'Create draft research articles'),
  ('articles.edit_own', 'articles', 'update', 'Edit own draft or revision-required articles'),
  ('articles.review', 'articles', 'review', 'Review and request revisions on submissions'),
  ('articles.publish', 'articles', 'publish', 'Approve, schedule, and publish articles'),
  ('publications.manage', 'publications', 'manage', 'Upload and manage research publications'),
  ('contributors.manage', 'contributors', 'manage', 'Add, edit, and deactivate contributor profiles'),
  ('events.manage', 'events', 'manage', 'Manage institutional events and registrations'),
  ('newsletter.manage', 'newsletter', 'manage', 'Manage subscribers and send campaigns'),
  ('enquiries.manage', 'contact_enquiries', 'manage', 'Review and respond to contact enquiries'),
  ('settings.manage', 'site_settings', 'manage', 'Modify institutional settings and navigation'),
  ('users.manage', 'profiles', 'manage', 'Manage staff accounts and role assignments'),
  ('audit.read', 'audit_logs', 'read', 'Inspect platform audit trail')
ON CONFLICT (code) DO NOTHING;

-- 3. Research Areas (10 verticals from specification)
INSERT INTO public.research_areas (id, slug, name, short_description, overview, key_questions, icon_name, display_order) VALUES
  ('20000000-0000-4000-8000-000000000001', 'geopolitics-international-relations', 'Geopolitics & International Relations', 'Examining shifting power alignments, multilateral institutions, and regional strategic balances.', 'This research programme analyses structural transitions in the international system, examining alliance durability, middle-power diplomacy, maritime corridors, and institutional governance across continents.', '["How are middle powers hedging between competing strategic blocs?", "Which maritime chokepoints face acute governance and infrastructure strain?"]'::jsonb, 'Globe2', 1),
  ('20000000-0000-4000-8000-000000000002', 'national-security-strategic-studies', 'National Security & Strategic Studies', 'Assessing doctrine, deterrence, critical infrastructure resilience, and hybrid security dynamics.', 'Focuses on grand strategy, deterrence stability, grey-zone competition, energy security, and the institutional architecture of national resilience.', '["How do states maintain deterrence credibility below armed conflict thresholds?"]'::jsonb, 'Shield', 2),
  ('20000000-0000-4000-8000-000000000003', 'defence-military-affairs', 'Defence & Military Affairs', 'Analysing force modernisation, defence procurement, doctrine evolution, and theatre logistics.', 'Tracks defence industrial capacity, unmanned systems integration, doctrinal reform, and regional military balances using open-source budgetary and technical records.', '["How are dual-use supply chains reshaping defence industrial readiness?"]'::jsonb, 'Compass', 3),
  ('20000000-0000-4000-8000-000000000004', 'intelligence-studies-osint', 'Intelligence Studies & OSINT', 'Advancing lawful open-source verification, analytical tradecraft, and evidentiary standards.', 'Dedicated to methodological rigour in open-source verification, satellite and maritime telemetry interpretation, archival corroboration, and structured analytic techniques.', '["What verification thresholds distinguish corroborated OSINT from unverified claims?"]'::jsonb, 'Eye', 4),
  ('20000000-0000-4000-8000-000000000005', 'global-economics-trade', 'Global Economics & Trade', 'Investigating supply-chain realignment, sanctions architecture, sovereign debt, and industrial policy.', 'Studies how geoeconomic instruments—export controls, payment corridors, industrial subsidies, and mineral partnerships—reshape cross-border trade and monetary stability.', '["How are friend-shoring policies altering capital and commodity flows?"]'::jsonb, 'BarChart3', 5),
  ('20000000-0000-4000-8000-000000000006', 'foreign-policy-diplomacy', 'Foreign Policy & Diplomacy', 'Tracking bilateral statecraft, minilateral summits, treaty negotiations, and diplomatic norms.', 'Examines diplomatic decision-making, Track II dialogue mechanisms, consular governance, and the negotiation dynamics of emerging multilateral coalitions.', '["Where are minilateral groupings replacing consensus-based multilateral treaties?"]'::jsonb, 'Landmark', 6),
  ('20000000-0000-4000-8000-000000000007', 'technology-cyber-policy', 'Technology & Cyber Policy', 'Evaluating semiconductor governance, AI regulation, submarine cables, and digital sovereignty.', 'Analyses the strategic intersection of frontier computation, cyber norms, critical digital infrastructure, and regulatory fragmentation across jurisdictions.', '["How does submarine cable ownership affect regional information resilience?"]'::jsonb, 'Cpu', 7),
  ('20000000-0000-4000-8000-000000000008', 'history-political-thought', 'History & Political Thought', 'Situating contemporary crises within longue-durée institutional history and strategic theory.', 'Revisits historical statecraft, colonial administrative legacies, trade routes, and foundational strategic treatises to illuminate recurring structural patterns.', '["What historical precedents clarify modern non-state network governance?"]'::jsonb, 'BookOpen', 8),
  ('20000000-0000-4000-8000-000000000009', 'governance-public-policy', 'Governance & Public Policy', 'Studying state capacity, regulatory design, institutional accountability, and public administration.', 'Assesses how administrative reform, fiscal federal systems, judicial independence, and public service delivery shape national stability and reform durability.', '["Which institutional feedback loops sustain long-term regulatory capacity?"]'::jsonb, 'Scale', 9),
  ('20000000-0000-4000-8000-000000000010', 'emerging-global-challenges', 'Emerging Global Challenges', 'Addressing climate geopolitics, resource competition, demographic shifts, and transnational risks.', 'Researches cross-border stressors including critical water basins, energy transition minerals, urban migration pressures, and pandemic preparedness.', '["How do transboundary water agreements respond to intensifying hydrological volatility?"]'::jsonb, 'Layers', 10)
ON CONFLICT (slug) DO NOTHING;

-- 4. Article Categories
INSERT INTO public.article_categories (id, slug, name, description, research_area_id, display_order) VALUES
  ('30000000-0000-4000-8000-000000000001', 'geopolitics', 'Geopolitics', 'Structural power dynamics and regional realignments.', '20000000-0000-4000-8000-000000000001', 1),
  ('30000000-0000-4000-8000-000000000002', 'international-relations', 'International Relations', 'Diplomacy, alliances, and multilateral governance.', '20000000-0000-4000-8000-000000000006', 2),
  ('30000000-0000-4000-8000-000000000003', 'national-security', 'National Security', 'Deterrence, resilience, and strategic risk.', '20000000-0000-4000-8000-000000000002', 3),
  ('30000000-0000-4000-8000-000000000004', 'defence', 'Defence', 'Military doctrine, logistics, and industrial readiness.', '20000000-0000-4000-8000-000000000003', 4),
  ('30000000-0000-4000-8000-000000000005', 'economics', 'Economics', 'Trade architecture, industrial policy, and geoeconomics.', '20000000-0000-4000-8000-000000000005', 5),
  ('30000000-0000-4000-8000-000000000006', 'technology', 'Technology', 'Digital infrastructure, AI governance, and cyber policy.', '20000000-0000-4000-8000-000000000007', 6),
  ('30000000-0000-4000-8000-000000000007', 'history', 'History', 'Historical statecraft and political philosophy.', '20000000-0000-4000-8000-000000000008', 7),
  ('30000000-0000-4000-8000-000000000008', 'strategic-affairs', 'Strategic Affairs', 'Grand strategy, intelligence tradecraft, and multi-domain analysis.', '20000000-0000-4000-8000-000000000004', 8),
  ('30000000-0000-4000-8000-000000000009', 'public-policy', 'Public Policy', 'Institutional capacity, governance, and regulation.', '20000000-0000-4000-8000-000000000009', 9)
ON CONFLICT (slug) DO NOTHING;

-- 5. Publication Categories (9 categories from Section 7)
INSERT INTO public.publication_categories (id, slug, name, description, display_order) VALUES
  ('40000000-0000-4000-8000-000000000001', 'research-papers', 'Research Papers', 'Peer-reviewed long-form analytical research papers.', 1),
  ('40000000-0000-4000-8000-000000000002', 'policy-briefs', 'Policy Briefs', 'Concise, decision-oriented briefs for policymakers and researchers.', 2),
  ('40000000-0000-4000-8000-000000000003', 'white-papers', 'White Papers', 'Authoritative institutional frameworks on complex structural issues.', 3),
  ('40000000-0000-4000-8000-000000000004', 'working-papers', 'Working Papers', 'Preliminary research circulated for scholarly dialogue and critique.', 4),
  ('40000000-0000-4000-8000-000000000005', 'special-reports', 'Special Reports', 'Comprehensive multi-author investigations into strategic developments.', 5),
  ('40000000-0000-4000-8000-000000000006', 'strategic-assessments', 'Strategic Assessments', 'Periodic evaluations of regional security and economic trajectories.', 6),
  ('40000000-0000-4000-8000-000000000007', 'discussion-papers', 'Discussion Papers', 'Exploratory essays advancing new analytical hypotheses.', 7),
  ('40000000-0000-4000-8000-000000000008', 'annual-reports', 'Annual Reports', 'Institutional yearbooks and research programme reviews.', 8),
  ('40000000-0000-4000-8000-000000000009', 'research-monographs', 'Research Monographs', 'Book-length historical and strategic studies.', 9)
ON CONFLICT (slug) DO NOTHING;

-- 6. Regions (9 regional hubs from Section 8C)
INSERT INTO public.regions (id, slug, name, summary, strategic_significance, key_dynamics, display_order) VALUES
  ('50000000-0000-4000-8000-000000000001', 'south-asia', 'South Asia', 'Examining continental connectivity, maritime Indian Ocean security, and domestic institutional trajectories.', 'Central crossroads between Indo-Pacific sea lanes, Eurasian land corridors, and rapidly expanding digital economies.', '["Indian Ocean maritime domain awareness", "Cross-border river basin governance", "Digital public infrastructure expansion"]'::jsonb, 1),
  ('50000000-0000-4000-8000-000000000002', 'east-asia', 'East Asia', 'Tracking industrial supply chains, maritime stability, and strategic deterrence architecture.', 'Global hub for advanced semiconductor fabrication, maritime commerce, and major-power strategic competition.', '["Semiconductor chokepoints", "Maritime freedom of navigation", "Demographic transition & industrial automation"]'::jsonb, 2),
  ('50000000-0000-4000-8000-000000000003', 'southeast-asia', 'Southeast Asia', 'Analysing ASEAN centrality, archipelagic corridors, and middle-power economic hedging.', 'Straddles critical straits linking the Pacific and Indian Oceans while anchoring diversified manufacturing.', '["Strait of Malacca resilience", "Critical mineral processing", "ASEAN minilateral alignments"]'::jsonb, 3),
  ('50000000-0000-4000-8000-000000000004', 'middle-east', 'Middle East', 'Evaluating maritime chokepoints, energy diversification, and diplomatic normalisation frameworks.', 'Connects European, African, and Asian trade corridors amidst rapid sovereign-wealth industrial transformation.', '["Red Sea shipping risk", "Sovereign AI and energy transition", "Regional security architecture"]'::jsonb, 4),
  ('50000000-0000-4000-8000-000000000005', 'europe', 'Europe', 'Monitoring defence industrial integration, energy independence, and regulatory diplomacy.', 'Navigating collective security restructuring alongside assertive technology and trade regulation.', '["European defence procurement integration", "Grid decarbonisation & LNG corridors", "Cross-border regulatory standards"]'::jsonb, 5),
  ('50000000-0000-4000-8000-000000000006', 'north-america', 'North America', 'Assessing industrial policy, alliance commitments, and technological governance.', 'Anchored by integrated continental manufacturing, reserve currency infrastructure, and frontier R&D ecosystems.', '["Near-shoring industrial supply chains", "Export-control coordination", "Critical infrastructure cyber resilience"]'::jsonb, 6),
  ('50000000-0000-4000-8000-000000000007', 'africa', 'Africa', 'Studying continental free trade implementation, critical minerals, and urban governance.', 'Rapidly urbanising continent holding key transition-mineral reserves and evolving regional security mechanisms.', '["AfCFTA corridor development", "Debt restructuring & sovereign finance", "Sahel and Horn security dynamics"]'::jsonb, 7),
  ('50000000-0000-4000-8000-000000000008', 'latin-america', 'Latin America', 'Reviewing lithium supply chains, agricultural trade diplomacy, and institutional resilience.', 'Key supplier of energy transition minerals and agricultural exports navigating multipolar investment.', '["Lithium triangle governance", "Port infrastructure investments", "Regional environmental diplomacy"]'::jsonb, 8),
  ('50000000-0000-4000-8000-000000000009', 'central-asia', 'Central Asia', 'Analysing middle-corridor transit networks, water diplomacy, and multi-vector foreign policy.', 'Landlocked Eurasian pivot balancing infrastructure links across East Asia, South Asia, and Europe.', '["Trans-Caspian trade corridor", "Glacial melt & transboundary water", "Multi-vector diplomatic balancing"]'::jsonb, 9)
ON CONFLICT (slug) DO NOTHING;

-- 7. Demonstration Contributors (5 profiles clearly marked as demonstration)
INSERT INTO public.contributors (id, slug, full_name, role_title, position_summary, biography, academic_qualifications, professional_experience, research_interests, is_demonstration, is_active, is_featured, display_order) VALUES
  ('60000000-0000-4000-8000-000000000001', 'aravind-mehta-demo', 'Dr. Aravind Mehta [Demonstration Profile]', 'Research Director', 'Director of Strategic Studies & Maritime Geopolitics (Demonstration Profile)', 'Demonstration profile created to illustrate institutional contributor pages. Focuses on Indo-Pacific maritime corridors, doctrinal evolution, and open-source logistics verification.', 'Demonstration Record — Illustrative Academic Background in International Relations', 'Demonstration Record — 14 years in strategic policy analysis and comparative institutional research.', '["Maritime Geopolitics", "Deterrence Theory", "Indian Ocean Corridors"]'::jsonb, TRUE, TRUE, TRUE, 1),
  ('60000000-0000-4000-8000-000000000002', 'claire-vane-demo', 'Claire Vane [Demonstration Profile]', 'Senior Research Fellow', 'Senior Fellow in Geoeconomics & Supply Chain Architecture (Demonstration Profile)', 'Demonstration profile created to illustrate economic policy authorship. Examines sovereign debt mechanisms, export controls, and critical mineral refining networks.', 'Demonstration Record — Illustrative Graduate Training in International Political Economy', 'Demonstration Record — Former policy analyst researching industrial policy and trade corridors.', '["Geoeconomics", "Critical Minerals", "Sanctions Architecture"]'::jsonb, TRUE, TRUE, TRUE, 2),
  ('60000000-0000-4000-8000-000000000003', 'tariq-al-mansoor-demo', 'Tariq Al-Mansoor [Demonstration Profile]', 'Research Fellow', 'Fellow in Open-Source Verification & Infrastructure Security (Demonstration Profile)', 'Demonstration profile illustrating TDD Intelligence Desk authorship. Specialises in lawful public-record verification, submarine cable resilience, and port telemetry.', 'Demonstration Record — Illustrative MSc in Security & Data Methodology', 'Demonstration Record — Specialises in structured analytic techniques and verifiable OSINT workflows.', '["OSINT Methodology", "Submarine Cables", "Port Telemetry"]'::jsonb, TRUE, TRUE, TRUE, 3),
  ('60000000-0000-4000-8000-000000000004', 'elena-rostova-demo', 'Dr. Elena K. Novak [Demonstration Profile]', 'Visiting Fellow', 'Visiting Fellow in European Security & Technology Regulation (Demonstration Profile)', 'Demonstration profile illustrating cross-regional comparative research on European defence industrial capacity and cross-border digital standards.', 'Demonstration Record — Illustrative Doctorate in Comparative Politics', 'Demonstration Record — Contributor to European policy dialogues and regulatory research.', '["Defence Industrial Policy", "Technology Regulation", "European Security"]'::jsonb, TRUE, TRUE, FALSE, 4),
  ('60000000-0000-4000-8000-000000000005', 'kenji-takahashi-demo', 'Kenji Takahashi [Demonstration Profile]', 'Editorial Board Member', 'Editorial Board Member — Historical Statecraft & East Asian Affairs (Demonstration Profile)', 'Demonstration profile illustrating editorial oversight and long-durée historical analysis of trade networks and institutional governance.', 'Demonstration Record — Illustrative Background in Diplomatic History', 'Demonstration Record — Senior reviewer overseeing citation standards and analytical objectivity.', '["Diplomatic History", "East Asian Trade", "Institutional Theory"]'::jsonb, TRUE, TRUE, FALSE, 5)
ON CONFLICT (slug) DO NOTHING;

-- 8. Demonstration Articles (8 analytical articles)
INSERT INTO public.articles (
  id, slug, title, subtitle, abstract, body_markdown, cover_image_url, cover_image_alt,
  contributor_id, category_id, research_area_id, status, article_type, is_featured, is_tdd_perspective,
  reading_time_minutes, footnotes, citations, bibliography, published_at
) VALUES
  (
    '70000000-0000-4000-8000-000000000001',
    'chokepoints-and-subsea-resilience-2026',
    'Chokepoints Beneath the Surface: Subsea Cable Corridors and Maritime Resilience',
    'Why undersea telecommunications infrastructure has become an understated determinant of geopolitical leverage',
    'Over ninety-five percent of intercontinental data traffic traverses submarine fibre-optic cables concentrated through narrow maritime corridors. This analysis examines corridor redundancy, repair-vessel capacity, and multilateral governance frameworks.',
    E'## Executive Context\n\nModern strategic competition is frequently measured through naval deployments and tariff schedules, yet the foundational circulatory system of global finance, diplomacy, and cloud computation lies along the seabed. Narrow passages—most notably the Red Sea, the Strait of Malacca, and the Luzon Strait—concentrate dozens of high-capacity cables within kilometres of one another.\n\n> "Not everything strategic is visible above the waterline; systemic resilience increasingly depends on repair capacity, routing diversity, and transparent seabed governance."\n\n## Structural Vulnerabilities in Repair Logistics\n\nPublicly filed maritime registries indicate that the global fleet of specialised cable-repair vessels remains small and geographically uneven. When multiple outages coincide with heightened maritime insurance premiums, mean time to repair lengthens from days to weeks.\n\n| Corridor | Primary Risk Driver | Mitigation Mechanism | Confidence |\n| --- | --- | --- | --- |\n| Red Sea / Bab el-Mandeb | Surface instability & anchor drag | Overland trans-peninsula bypasses | High |\n| Strait of Malacca | High-density shipping traffic | Dual-route Sunda/Lombok diversity | High |\n| Trans-Arctic Proposals | Seasonal ice & capital cost | Satellite & low-latitude redundancy | Moderate |\n\n## Policy Recommendations\n\n1. Establish regional mutual-aid protocols for rapid cable-ship transit clearances.[^1]\n2. Mandate corridor diversification disclosures for sovereign digital infrastructure procurement.[^2]\n3. Expand open-source maritime awareness sharing among coastal port authorities.\n\n## Conclusion\n\nInfrastructure that remains invisible during periods of stability often becomes decisive during systemic shocks. Institutional foresight requires mapping dependencies before disruption forces improvised responses.',
    '/covers/cover-maritime.svg',
    'Abstract cartographic diagram of maritime sea lanes and subsea corridors',
    '60000000-0000-4000-8000-000000000001',
    '30000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000001',
    'published',
    'analysis',
    TRUE,
    FALSE,
    8,
    '[{"id":"1","text":"International Cable Protection Committee (ICPC) public governance recommendations on territorial permitting timelines."},{"id":"2","text":"Comparative review of national critical digital infrastructure resilience frameworks (2023–2025)."}]'::jsonb,
    '[{"key":"ICPC-2025","citation":"International Cable Protection Committee, Public Guidance on Subsea Infrastructure Resilience, 2025."}]'::jsonb,
    '["International Cable Protection Committee (2025). Subsea Cable Resilience Principles.","TeleGeography Public Submarine Cable Map Metadata (2025)."]'::jsonb,
    NOW() - INTERVAL '3 days'
  ),
  (
    '70000000-0000-4000-8000-000000000002',
    'middle-power-hedging-supply-chains',
    'The Architecture of Selective Alignment: Middle Powers and Critical Mineral Corridors',
    'How resource-holding states negotiate industrial sovereignty amid competing trade blocs',
    'Rather than choosing exclusive geopolitical camps, mid-sized industrial and resource-exporting economies are constructing overlapping bilateral agreements to retain downstream processing value.',
    E'## Beyond Binary Alignment\n\nConventional commentary frequently frames global trade fragmentation as a clean bifurcation into two rival spheres. Empirical trade and investment records suggest a more intricate pattern: middle powers actively leverage competition among major industrial importers to secure domestic refining, technology transfer, and multi-currency settlement options.\n\n## Downstream Value Capture\n\nExport restrictions on raw ores paired with joint-venture refining mandates have altered bargaining leverage in lithium, nickel, and rare-earth supply chains.\n\n> "Alignment today is issue-specific and transactional: a state may coordinate defence logistics with one partner while anchoring mineral processing with another."\n\n## Analytical Takeaways\n\n- Supply-chain resilience strategies that ignore domestic value-addition expectations in partner countries face recurring policy reversals.\n- Transparent environmental and labour standards offer a durable competitive advantage when backed by predictable long-term off-take financing.[^1]',
    '/covers/cover-economics.svg',
    'Geometric trade network illustration in deep navy and antique gold',
    '60000000-0000-4000-8000-000000000002',
    '30000000-0000-4000-8000-000000000005',
    '20000000-0000-4000-8000-000000000005',
    'published',
    'analysis',
    TRUE,
    FALSE,
    7,
    '[{"id":"1","text":"Derived from publicly disclosed bilateral critical-mineral framework memoranda (2022–2025)."}]'::jsonb,
    '[]'::jsonb,
    '["UNCTAD World Investment Report Public Dataset (2025).","IEA Critical Minerals Policy Tracker (Public Edition)."]'::jsonb,
    NOW() - INTERVAL '6 days'
  ),
  (
    '70000000-0000-4000-8000-000000000003',
    'evidentiary-standards-open-source-verification',
    'Evidentiary Discipline in Open-Source Analysis: Separating Signal from Synthetic Noise',
    'Institutional standards for corroborating public imagery, telemetry, and archival records',
    'As open-source intelligence becomes central to public policy debate, the risk of premature attribution and synthetic media distortion rises. This paper outlines TDD''s verification ladder.',
    E'## The Verification Imperative\n\nOpen-source research democratised access to satellite imagery, maritime AIS broadcasts, and corporate registries. Yet speed incentives often reward confident headlines over methodological humility.\n\n## Four-Stage Corroboration Model\n\n1. **Provenance Audit**: Verify original capture metadata, archive timestamps, and chain of custody.\n2. **Physical Cross-Check**: Corroborate visual landmarks against historical terrain and shadow geometry.\n3. **Multi-Modal Confirmation**: Pair imagery with independent customs, shipping, or civil aviation logs.\n4. **Explicit Uncertainty Labelling**: Distinguish verified public facts from analytical inference.\n\n> "Never present unverified claims as confirmed intelligence; disciplined uncertainty is the hallmark of serious analysis."',
    '/covers/cover-osint.svg',
    'Precision meridian grid representing analytical verification',
    '60000000-0000-4000-8000-000000000003',
    '30000000-0000-4000-8000-000000000008',
    '20000000-0000-4000-8000-000000000004',
    'published',
    'perspective',
    TRUE,
    TRUE,
    6,
    '[]'::jsonb,
    '[]'::jsonb,
    '["Berkeley Protocol on Digital Open Source Investigations (OHCHR, 2022)."]'::jsonb,
    NOW() - INTERVAL '9 days'
  ),
  (
    '70000000-0000-4000-8000-000000000004',
    'defence-industrial-surge-capacity-constraints',
    'Industrial Depth Over Inventory: Reassessing Defence Procurement Timelines',
    'Why sub-tier component bottlenecks define modern strategic readiness',
    'Public budget announcements rarely capture multi-year lead times in precision castings, energetics, and skilled aerospace tooling.',
    E'## The Illusion of Headline Budgets\n\nDefence appropriations frequently dominate policy commentary, yet fiscal authorisation does not automatically translate into industrial throughput. Across multiple regions, sub-tier suppliers face multi-year backlogs in specialised alloys and microelectronics.\n\n## Structural Remedies\n\nMulti-year procurement commitments, standardised commercial-off-the-shelf components where viable, and transparent supply-chain stress testing are proving more consequential than single-year budget spikes.',
    '/covers/cover-defence.svg',
    'Architectural blueprint geometry in navy and gold',
    '60000000-0000-4000-8000-000000000004',
    '30000000-0000-4000-8000-000000000004',
    '20000000-0000-4000-8000-000000000003',
    'published',
    'analysis',
    TRUE,
    FALSE,
    9,
    '[]'::jsonb,
    '[]'::jsonb,
    '["SIPRI Military Expenditure Public Database.","OECD Industrial Supply Chain Resilience Studies."]'::jsonb,
    NOW() - INTERVAL '12 days'
  ),
  (
    '70000000-0000-4000-8000-000000000005',
    'sovereign-compute-and-semiconductor-diplomacy',
    'Sovereign Compute and Export Controls: The New Grammar of Technology Diplomacy',
    'How fabrication ecosystems and energy grids intersect in frontier AI governance',
    'Access to advanced lithography, packaging capacity, and low-cost baseload electricity now underpins national technology strategies.',
    E'## Compute as Strategic Infrastructure\n\nSemiconductor policy has expanded from trade tariffs into comprehensive ecosystem diplomacy covering design software, extreme ultraviolet equipment, memory bandwidth, and data-centre power availability.\n\n## Regulatory Divergence\n\nStates balancing innovation speed with risk governance face persistent tension between open-weight scientific collaboration and export-control enforcement.',
    '/covers/cover-tech.svg',
    'Minimalist semiconductor circuit lattice artwork',
    '60000000-0000-4000-8000-000000000003',
    '30000000-0000-4000-8000-000000000006',
    '20000000-0000-4000-8000-000000000007',
    'published',
    'analysis',
    FALSE,
    FALSE,
    7,
    '[]'::jsonb,
    '[]'::jsonb,
    '["OECD AI Policy Observatory Public Briefings."]'::jsonb,
    NOW() - INTERVAL '15 days'
  ),
  (
    '70000000-0000-4000-8000-000000000006',
    'historical-lessons-transregional-trade-networks',
    'Informal Networks and State Authority: Historical Perspectives on Cross-Border Commerce',
    'Revisiting nineteenth-century administrative archives to understand modern regulatory gaps',
    'An examination of how historical state administrations confronted decentralised commercial and illicit networks across fragmented jurisdictions.',
    E'## Looking Beyond Surface Narratives\n\nThroughout the nineteenth century, expanding imperial and commercial jurisdictions repeatedly underestimated the adaptability of decentralised overland networks. Administrative records reveal a recurring pattern: institutional reform succeeded only when legal clarity, local knowledge, and evidentiary discipline replaced reactive coercion.\n\n## Contemporary Parallels\n\nModern cross-border financial and digital networks exhibit comparable jurisdictional asymmetries, underscoring why analytical clarity must precede policy design.',
    '/covers/cover-history.svg',
    'Archival cartographic linework illustration',
    '60000000-0000-4000-8000-000000000005',
    '30000000-0000-4000-8000-000000000007',
    '20000000-0000-4000-8000-000000000008',
    'published',
    'perspective',
    FALSE,
    TRUE,
    10,
    '[]'::jsonb,
    '[]'::jsonb,
    '["Comparative Studies in Nineteenth-Century Trade & Administrative History."]'::jsonb,
    NOW() - INTERVAL '18 days'
  ),
  (
    '70000000-0000-4000-8000-000000000007',
    'minilateral-diplomacy-fragmented-order',
    'Minilateralism Without Paralysis: Coalitions of Capability in Contemporary Diplomacy',
    'Why targeted three-to-five-state groupings are outpacing universal treaty bodies',
    'As consensus procedures stall in legacy multilateral institutions, issue-driven minilateral coalitions are emerging as pragmatic policy instruments.',
    E'## Functional Coalitions\n\nFrom maritime domain awareness in the Indo-Pacific to green shipping corridors in Europe, governments increasingly rely on smaller, flexible coalitions anchored in shared technical capabilities rather than ideological uniformity.\n\n## Limits of Minilateralism\n\nWithout transparent linkage to broader international law, fragmented groupings risk duplicating standards and excluding smaller developing states.',
    '/covers/cover-diplomacy.svg',
    'Interlocking diplomatic geometry illustration',
    '60000000-0000-4000-8000-000000000001',
    '30000000-0000-4000-8000-000000000002',
    '20000000-0000-4000-8000-000000000006',
    'published',
    'briefing',
    FALSE,
    FALSE,
    6,
    '[]'::jsonb,
    '[]'::jsonb,
    '["Chatham House & Global Governance Literature Survey (Public Sources)."]'::jsonb,
    NOW() - INTERVAL '22 days'
  ),
  (
    '70000000-0000-4000-8000-000000000008',
    'state-capacity-digital-public-infrastructure',
    'Digital Public Infrastructure and Institutional Trust: Governance Lessons from Emerging Economies',
    'Balancing interoperable identity and payment rails with statutory privacy safeguards',
    'Open-protocol digital public infrastructure can lower transaction friction at national scale, provided independent oversight keeps pace with adoption.',
    E'## Architectural Choices Matter\n\nCountries deploying open-API digital payment and verification layers demonstrate measurable gains in financial inclusion. However, durable public trust hinges on statutory data minimisation, independent grievance redressal, and transparent security audits.\n\n## Core Design Principles\n\n- Open standards over proprietary lock-in.\n- Explicit legislative privacy guardrails prior to mandatory integration.\n- Offline resilience for rural and disaster-affected regions.',
    '/covers/cover-policy.svg',
    'Clean institutional grid diagram',
    '60000000-0000-4000-8000-000000000002',
    '30000000-0000-4000-8000-000000000009',
    '20000000-0000-4000-8000-000000000009',
    'published',
    'analysis',
    FALSE,
    TRUE,
    7,
    '[]'::jsonb,
    '[]'::jsonb,
    '["World Bank GovTech Public Reference Notes."]'::jsonb,
    NOW() - INTERVAL '26 days'
  )
ON CONFLICT (slug) DO NOTHING;

-- 9. Demonstration Publications (4 research papers / reports)
INSERT INTO public.publications (
  id, slug, title, subtitle, abstract, category_id, research_area_id, author_name, contributor_id,
  cover_image_url, pdf_url, page_count, publication_year, published_at, doi, keywords,
  citation_apa, citation_chicago, citation_mla, is_public, is_featured, status, download_count
) VALUES
  (
    '80000000-0000-4000-8000-000000000001',
    'indian-ocean-maritime-corridors-2026',
    'Maritime Corridors and Critical Infrastructure in the Indian Ocean Basin',
    'TDD Research Paper No. 01 (Demonstration Publication)',
    'A comparative strategic assessment of port infrastructure, subsea cable landings, and maritime domain awareness cooperation across the Indian Ocean littoral.',
    '40000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000001',
    'Dr. Aravind Mehta [Demonstration Profile]',
    '60000000-0000-4000-8000-000000000001',
    '/covers/cover-maritime.svg',
    '/api/publications/80000000-0000-4000-8000-000000000001/download',
    42,
    2026,
    NOW() - INTERVAL '5 days',
    '10.5555/tdd.demo.2026.001',
    ARRAY['Indian Ocean', 'Maritime Security', 'Subsea Cables', 'Infrastructure'],
    'Mehta, A. (2026). Maritime Corridors and Critical Infrastructure in the Indian Ocean Basin (Demonstration Paper No. 01). Thuggee and Dacoity Department.',
    'Mehta, Aravind. "Maritime Corridors and Critical Infrastructure in the Indian Ocean Basin." Thuggee and Dacoity Department Research Paper No. 01 (2026).',
    'Mehta, Aravind. "Maritime Corridors and Critical Infrastructure in the Indian Ocean Basin." Thuggee and Dacoity Department, 2026.',
    TRUE, TRUE, 'published', 148
  ),
  (
    '80000000-0000-4000-8000-000000000002',
    'geoeconomic-fragmentation-mineral-policy-brief',
    'Critical Mineral Refining & Export Governance: Options for Middle Powers',
    'TDD Policy Brief No. 04 (Demonstration Publication)',
    'Evaluates processing bottlenecks, environmental compliance standards, and joint-venture financing models in battery and rare-earth value chains.',
    '40000000-0000-4000-8000-000000000002',
    '20000000-0000-4000-8000-000000000005',
    'Claire Vane [Demonstration Profile]',
    '60000000-0000-4000-8000-000000000002',
    '/covers/cover-economics.svg',
    '/api/publications/80000000-0000-4000-8000-000000000002/download',
    18,
    2026,
    NOW() - INTERVAL '14 days',
    '10.5555/tdd.demo.2026.002',
    ARRAY['Critical Minerals', 'Geoeconomics', 'Trade Policy'],
    'Vane, C. (2026). Critical Mineral Refining & Export Governance: Options for Middle Powers (Demonstration Policy Brief No. 04). Thuggee and Dacoity Department.',
    'Vane, Claire. "Critical Mineral Refining & Export Governance: Options for Middle Powers." Thuggee and Dacoity Department Policy Brief No. 04 (2026).',
    'Vane, Claire. "Critical Mineral Refining & Export Governance: Options for Middle Powers." Thuggee and Dacoity Department, 2026.',
    TRUE, TRUE, 'published', 94
  ),
  (
    '80000000-0000-4000-8000-000000000003',
    'osint-verification-standards-white-paper',
    'Open-Source Verification Protocol for Policy Institutions',
    'TDD White Paper (Demonstration Publication)',
    'Establishes transparent evidentiary standards, confidence-level definitions, and source documentation rules for lawful public-source analysis.',
    '40000000-0000-4000-8000-000000000003',
    '20000000-0000-4000-8000-000000000004',
    'Tariq Al-Mansoor [Demonstration Profile]',
    '60000000-0000-4000-8000-000000000003',
    '/covers/cover-osint.svg',
    '/api/publications/80000000-0000-4000-8000-000000000003/download',
    29,
    2026,
    NOW() - INTERVAL '21 days',
    '10.5555/tdd.demo.2026.003',
    ARRAY['OSINT', 'Methodology', 'Verification', 'Research Integrity'],
    'Al-Mansoor, T. (2026). Open-Source Verification Protocol for Policy Institutions. Thuggee and Dacoity Department.',
    'Al-Mansoor, Tariq. "Open-Source Verification Protocol for Policy Institutions." Thuggee and Dacoity Department White Paper (2026).',
    'Al-Mansoor, Tariq. "Open-Source Verification Protocol for Policy Institutions." Thuggee and Dacoity Department, 2026.',
    TRUE, TRUE, 'published', 112
  ),
  (
    '80000000-0000-4000-8000-000000000004',
    'eurasian-transit-corridors-special-report',
    'Trans-Eurasian Land & Rail Corridors: Capacity, Customs, and Strategic Risk',
    'TDD Special Report (Demonstration Publication)',
    'Assesses multimodal rail throughput, gauge-break friction, and insurance constraints across Central Asian and Caucasian transit routes.',
    '40000000-0000-4000-8000-000000000005',
    '20000000-0000-4000-8000-000000000001',
    'Dr. Elena K. Novak [Demonstration Profile]',
    '60000000-0000-4000-8000-000000000004',
    '/covers/cover-history.svg',
    '/api/publications/80000000-0000-4000-8000-000000000004/download',
    54,
    2025,
    NOW() - INTERVAL '45 days',
    '10.5555/tdd.demo.2025.004',
    ARRAY['Eurasia', 'Connectivity', 'Trade Corridors'],
    'Novak, E. K. (2025). Trans-Eurasian Land & Rail Corridors: Capacity, Customs, and Strategic Risk. Thuggee and Dacoity Department.',
    'Novak, Elena K. "Trans-Eurasian Land & Rail Corridors: Capacity, Customs, and Strategic Risk." Thuggee and Dacoity Department Special Report (2025).',
    'Novak, Elena K. "Trans-Eurasian Land & Rail Corridors: Capacity, Customs, and Strategic Risk." Thuggee and Dacoity Department, 2025.',
    TRUE, TRUE, 'published', 76
  )
ON CONFLICT (slug) DO NOTHING;

-- 10. Demonstration Country Profiles (5 countries)
INSERT INTO public.country_profiles (
  id, slug, name, iso_code, region_id, capital, population_estimate, gdp_nominal_estimate,
  overview, political_system, economy_summary, foreign_relations, strategic_partnerships,
  defence_policy, major_developments, historical_context, indicators, status, is_demonstration
) VALUES
  (
    '90000000-0000-4000-8000-000000000001', 'india', 'India', 'IN', '50000000-0000-4000-8000-000000000001',
    'New Delhi', '~1.44 billion (UN reference)', '~$3.9 trillion (IMF reference)',
    'Demonstration Country Dossier: Federal parliamentary republic and major Indo-Pacific maritime and continental economy balancing strategic autonomy with minilateral partnerships.',
    'Federal parliamentary constitutional republic with bicameral legislature, independent judiciary, and multi-party electoral competition.',
    'Services-led growth accompanied by expanding electronics manufacturing, public digital payment rails, and infrastructure investment.',
    'Multi-alignment diplomacy engaging Quad partners, BRICS frameworks, European trade negotiations, and Global South development initiatives.',
    'Strategic and defence-technology partnerships across North America, Europe, Japan, France, and Indian Ocean littoral states.',
    'Prioritises maritime domain awareness in the Indian Ocean, northern border infrastructure, and domestic defence industrial indigenisation.',
    '["Expansion of domestic semiconductor assembly initiatives","Indian Ocean maritime logistics partnerships","Digital public infrastructure export frameworks"]'::jsonb,
    'Post-1947 non-aligned foundations evolved after 1991 economic liberalisation into pragmatic strategic autonomy.',
    '{"tradeOpenness": 45, "digitalReadiness": 78, "maritimeIndex": 82}'::jsonb, 'published', TRUE
  ),
  (
    '90000000-0000-4000-8000-000000000002', 'japan', 'Japan', 'JP', '50000000-0000-4000-8000-000000000002',
    'Tokyo', '~123 million', '~$4.1 trillion',
    'Demonstration Country Dossier: Advanced industrial democracy anchoring East Asian maritime stability, precision manufacturing, and economic security diplomacy.',
    'Unitary parliamentary constitutional monarchy with bicameral National Diet.',
    'High-precision manufacturing, robotics, semiconductor materials, and substantial overseas capital investment.',
    'Anchored in the US-Japan alliance alongside deepened security and economic-security cooperation across Europe, Australia, and Southeast Asia.',
    'Quad coordination, G7 economic-security alignment, and bilateral infrastructure financing in ASEAN and South Asia.',
    'Ongoing implementation of updated National Security Strategy emphasising counterstrike capabilities, cyber resilience, and supply-chain security.',
    '["Semiconductor equipment and materials resilience subsidies","Expanded trilateral maritime exercises","Economic security clearance frameworks"]'::jsonb,
    'Post-1945 constitutional pacifism and rapid industrial reconstruction shaped modern civic institutions and alliance diplomacy.',
    '{"tradeOpenness": 42, "digitalReadiness": 85, "maritimeIndex": 88}'::jsonb, 'published', TRUE
  ),
  (
    '90000000-0000-4000-8000-000000000003', 'germany', 'Germany', 'DE', '50000000-0000-4000-8000-000000000005',
    'Berlin', '~84 million', '~$4.6 trillion',
    'Demonstration Country Dossier: Europe''s largest industrial economy undergoing structural energy transition and defence procurement reform.',
    'Federal parliamentary republic composed of sixteen states (Länder) with proportional representation.',
    'Export-oriented precision engineering, chemicals, automotive transition, and Mittelstand industrial clusters.',
    'Central pillar of European Union and NATO collective security while recalibrating trade exposure to single-source supply chains.',
    'EU single market integration, Franco-German industrial initiatives, and NATO eastern-flank commitments.',
    'Multi-year procurement modernisation aimed at replenishing readiness stocks and integrating air-defence networks.',
    '["Grid expansion and LNG import diversification","Defence procurement reform debates","Industrial decarbonisation subsidies"]'::jsonb,
    'Post-1990 reunification consolidated democratic federalism within deepening European institutional integration.',
    '{"tradeOpenness": 88, "digitalReadiness": 80, "maritimeIndex": 64}'::jsonb, 'published', TRUE
  ),
  (
    '90000000-0000-4000-8000-000000000004', 'brazil', 'Brazil', 'BR', '50000000-0000-4000-8000-000000000008',
    'Brasília', '~212 million', '~$2.2 trillion',
    'Demonstration Country Dossier: South America''s largest economy and pivotal actor in global agricultural trade, biofuels, and climate diplomacy.',
    'Federal presidential constitutional republic with bicameral National Congress.',
    'Major global exporter of soy, iron ore, and energy commodities alongside diversified domestic services and aerospace manufacturing.',
    'Advocates multipolar diplomatic engagement across Mercosur, BRICS, G20, and bilateral ties with North America, Europe, and Asia.',
    'South Atlantic maritime cooperation and regional Amazon basin environmental coordination.',
    'Focuses on border monitoring, naval modernisation, and aerospace dual-use capabilities.',
    '["Biofuel and renewable grid integration","Port logistics upgrades","Multilateral climate-finance proposals"]'::jsonb,
    '1988 constitution entrenched democratic governance and federal fiscal institutions.',
    '{"tradeOpenness": 36, "digitalReadiness": 71, "maritimeIndex": 69}'::jsonb, 'published', TRUE
  ),
  (
    '90000000-0000-4000-8000-000000000005', 'kenya', 'Kenya', 'KE', '50000000-0000-4000-8000-000000000007',
    'Nairobi', '~56 million', '~$115 billion',
    'Demonstration Country Dossier: East African logistics, financial-technology, and diplomatic hub connecting Indian Ocean trade with inland corridors.',
    'Presidential representative democratic republic with devolved county governments under the 2010 Constitution.',
    'Regional leader in mobile financial services, geothermal energy generation, horticulture, and port transit.',
    'Active mediator in East African Community and Horn of Africa peace initiatives, maintaining broad economic partnerships.',
    'Port of Mombasa and Lamu corridor partnerships alongside multilateral peacekeeping contributions.',
    'Emphasis on counter-insurgency coordination, maritime security off the Somali basin, and regional stability operations.',
    '["Geothermal renewable grid expansion","Mombasa-Nairobi corridor logistics","Regional mediation initiatives"]'::jsonb,
    '2010 constitutional devolution reshaped sub-national governance and fiscal allocation.',
    '{"tradeOpenness": 33, "digitalReadiness": 68, "maritimeIndex": 62}'::jsonb, 'published', TRUE
  )
ON CONFLICT (slug) DO NOTHING;

-- 11. Global Situation Monitor & OSINT Entries
INSERT INTO public.intelligence_entries (
  id, slug, headline, entry_type, country_or_region, region_id, subject, occurred_at,
  verification_status, confidence_assessment, analytical_context, verification_methodology, geolocation_note, status
) VALUES
  (
    'a0000000-0000-4000-8000-000000000001',
    'red-sea-cable-repair-coordination-note',
    'Commercial Vessel Rerouting and Subsea Repair Permit Delays in Southern Maritime Corridors',
    'situation_monitor',
    'Middle East / Indian Ocean',
    '50000000-0000-4000-8000-000000000004',
    'Maritime Logistics & Telecoms',
    NOW() - INTERVAL '2 days',
    'verified_public_record',
    'High',
    'Publicly disclosed shipping advisories and telecommunications operator notices show sustained transit rerouting around the Cape of Good Hope, elevating regional port congestion and lengthening cable maintenance schedules.',
    'Cross-checked against public maritime advisories and operator network status bulletins.',
    NULL,
    'published'
  ),
  (
    'a0000000-0000-4000-8000-000000000002',
    'trans-caspian-rail-throughput-review',
    'Public Customs Data Indicates Rising Container Transit Across Trans-Caspian Intermodal Links',
    'situation_monitor',
    'Central Asia',
    '50000000-0000-4000-8000-000000000009',
    'Trade & Connectivity',
    NOW() - INTERVAL '4 days',
    'corroborated_osint',
    'Moderate',
    'Port throughput reports from Caspian ferry terminals indicate incremental volume growth, though winter weather and rolling-stock imbalances still constrain year-round reliability.',
    'Corroborated using national railway quarterly statistical releases and port authority public bulletins.',
    NULL,
    'published'
  ),
  (
    'a0000000-0000-4000-8000-000000000003',
    'osint-port-expansion-berth-telemetry',
    'Public Satellite Imagery Review: Deep-Water Container Terminal Berth Extension (Demonstration OSINT Brief)',
    'osint_research',
    'Southeast Asia',
    '50000000-0000-4000-8000-000000000003',
    'Infrastructure & OSINT',
    NOW() - INTERVAL '8 days',
    'verified_public_record',
    'High',
    'Comparison of multi-date public optical imagery (2023–2026) confirms completion of two additional deep-water gantry berths matching municipal port authority expansion filings.',
    'Historical optical imagery compared with publicly tendered civil engineering permits and port authority annual reports.',
    'Public commercial port zone referenced in municipal harbour master notices.',
    'published'
  ),
  (
    'a0000000-0000-4000-8000-000000000004',
    'osint-solar-grid-substation-corroboration',
    'Open-Source Grid Corroboration: High-Voltage Interconnector Commissioning Milestones',
    'osint_research',
    'South Asia',
    '50000000-0000-4000-8000-000000000001',
    'Energy Infrastructure',
    NOW() - INTERVAL '11 days',
    'corroborated_osint',
    'High',
    'Regulatory grid operator commissioning notices align with public aerial construction milestones along cross-regional transmission corridors.',
    'Verified against national electricity regulator public orders and open geospatial land-use layers.',
    'Grid corridor documented in public environmental impact assessment filings.',
    'published'
  )
ON CONFLICT (slug) DO NOTHING;

-- 12. Datasets (Section 8E)
INSERT INTO public.datasets (
  id, slug, title, category, description, methodology, limitations, coverage_period, last_updated_label, chart_type, series_data, tabular_data, status
) VALUES
  (
    'b0000000-0000-4000-8000-000000000001',
    'regional-maritime-chokepoint-concentration',
    'Illustrative Maritime & Subsea Corridor Traffic Index (Demonstration Dataset)',
    'Maritime & Infrastructure',
    'Comparative index illustrating vessel transit density and subsea cable corridor concentration across major maritime passages.',
    'Synthesised from publicly published international shipping statistics and public submarine cable landing counts normalised on a 0–100 comparative index.',
    'Demonstration composite for analytical illustration; does not substitute for real-time commercial AIS feeds. Seasonal weather variations are smoothed.',
    '2021–2025 (Annual Baseline)',
    'Updated Q4 2026 (Demonstration)',
    'bar',
    '{"labels":["Strait of Malacca","Suez / Red Sea","Strait of Hormuz","Panama Canal","English Channel"],"datasets":[{"label":"Commercial Transit Index","data":[92,74,68,61,84]},{"label":"Subsea Cable Concentration Index","data":[86,91,34,42,79]}]}'::jsonb,
    '[{"corridor":"Strait of Malacca","transitIndex":92,"cableIndex":86,"primaryRisk":"Traffic congestion"},{"corridor":"Suez / Red Sea","transitIndex":74,"cableIndex":91,"primaryRisk":"Regional security & rerouting"},{"corridor":"Strait of Hormuz","transitIndex":68,"cableIndex":34,"primaryRisk":"Energy transit vulnerability"},{"corridor":"Panama Canal","transitIndex":61,"cableIndex":42,"primaryRisk":"Hydrological draft limits"},{"corridor":"English Channel","transitIndex":84,"cableIndex":79,"primaryRisk":"Dense fishing & anchor activity"}]'::jsonb,
    'published'
  ),
  (
    'b0000000-0000-4000-8000-000000000002',
    'critical-mineral-processing-concentration',
    'Illustrative Processing Concentration in Energy Transition Minerals (Demonstration Dataset)',
    'Geoeconomics & Trade',
    'Demonstrates geographic concentration across midstream refining stages versus raw extraction.',
    'Aggregated from public IEA and USGS mineral commodity summaries showing top-three processor share percentages.',
    'Public annual figures reflect declared commercial refining capacity and may lag recent joint-venture commissioning.',
    '2024–2025 Baseline',
    'Updated Q4 2026 (Demonstration)',
    'line',
    '{"labels":["2020","2021","2022","2023","2024","2025"],"datasets":[{"label":"Diversified Partner Processing Share (%)","data":[24,25,27,30,33,36]},{"label":"Single-Dominant Hub Share (%)","data":[76,75,73,70,67,64]}]}'::jsonb,
    '[{"year":"2020","diversifiedShare":24,"dominantHubShare":76},{"year":"2023","diversifiedShare":30,"dominantHubShare":70},{"year":"2025","diversifiedShare":36,"dominantHubShare":64}]'::jsonb,
    'published'
  )
ON CONFLICT (slug) DO NOTHING;

-- 13. Timelines (Section 8D)
INSERT INTO public.timelines (id, slug, title, description, region_id, status) VALUES
  (
    'c0000000-0000-4000-8000-000000000001',
    'evolution-of-indopacific-minilateralism',
    'Evolution of Indo-Pacific Minilateral Frameworks (Demonstration Timeline)',
    'Key diplomatic milestones illustrating the shift toward issue-focused minilateral coordination.',
    '50000000-0000-4000-8000-000000000001',
    'published'
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.timeline_events (timeline_id, event_date_label, sort_date, title, summary, source_citation) VALUES
  ('c0000000-0000-4000-8000-000000000001', '2007', '2007-05-01', 'Initial Quadrilateral Exploratory Dialogue', 'Exploratory diplomatic consultations initiated among four Indo-Pacific democracies alongside maritime exercises.', 'Public diplomatic archives'),
  ('c0000000-0000-4000-8000-000000000001', '2017', '2017-11-12', 'Re-establishment of Senior Officials Consultations', 'Working-level consultations resumed in Manila focusing on maritime connectivity and rules-based order.', 'Official foreign ministry readouts'),
  ('c0000000-0000-4000-8000-000000000001', '2022', '2022-05-24', 'Indo-Pacific Maritime Domain Awareness Initiative (IPMDA)', 'Launch of cooperative satellite-derived maritime tracking support for littoral partners.', 'Public summit joint statement'),
  ('c0000000-0000-4000-8000-000000000001', '2025', '2025-09-15', 'Expanded Subsea Cable & Critical Technology Working Tracks', 'Institutionalisation of shared resilience guidelines for subsea cables and semiconductor supply chains.', 'Public ministerial communiqués')
ON CONFLICT DO NOTHING;

-- 14. Demonstration Events (3 events marked as demonstration)
INSERT INTO public.events (
  id, slug, title, event_type, description, cover_image_url, starts_at, ends_at, timezone,
  format, venue_details, private_meeting_link, registration_limit, status, is_demonstration
) VALUES
  (
    'd0000000-0000-4000-8000-000000000001',
    'maritime-chokepoints-roundtable-demo',
    '[Demonstration Event] Strategic Roundtable: Subsea Infrastructure & Maritime Chokepoints',
    'Roundtable',
    'Demonstration Event: An interactive analytical roundtable examining how repair-ship logistics, sovereign permitting, and maritime insurance shape global telecommunications resilience.',
    '/covers/cover-maritime.svg',
    NOW() + INTERVAL '14 days',
    NOW() + INTERVAL '14 days' + INTERVAL '90 minutes',
    'UTC',
    'Online',
    'Hosted via TDD Secure Briefing Room (link issued upon registration approval)',
    'https://meet.example.org/tdd-demo-roundtable-01',
    120,
    'upcoming',
    TRUE
  ),
  (
    'd0000000-0000-4000-8000-000000000002',
    'osint-verification-workshop-demo',
    '[Demonstration Event] Methodological Workshop: Evidentiary Standards in Open-Source Research',
    'Workshop',
    'Demonstration Event: Practical seminar on provenance verification, archival cross-referencing, and confidence calibration for policy researchers.',
    '/covers/cover-osint.svg',
    NOW() + INTERVAL '24 days',
    NOW() + INTERVAL '24 days' + INTERVAL '2 hours',
    'UTC',
    'Hybrid',
    'Online Stream & Seminar Room (Demonstration Venue)',
    'https://meet.example.org/tdd-demo-workshop-02',
    80,
    'upcoming',
    TRUE
  ),
  (
    'd0000000-0000-4000-8000-000000000003',
    'geoeconomics-annual-lecture-demo',
    '[Demonstration Event] Public Lecture: Middle Powers & Industrial Sovereignty',
    'Public Lecture',
    'Demonstration Event: Public lecture and Q&A assessing how mid-sized economies navigate export controls, industrial subsidies, and mineral diplomacy.',
    '/covers/cover-economics.svg',
    NOW() + INTERVAL '35 days',
    NOW() + INTERVAL '35 days' + INTERVAL '90 minutes',
    'UTC',
    'Online',
    'Public Livestream (registration required for Q&A access)',
    'https://meet.example.org/tdd-demo-lecture-03',
    250,
    'upcoming',
    TRUE
  )
ON CONFLICT (slug) DO NOTHING;

-- 15. Site Settings
INSERT INTO public.site_settings (
  setting_key, site_title, site_abbreviation, tagline, hero_statement,
  institutional_summary, footer_description, contact_email, press_email,
  social_linkedin, social_x, social_instagram, social_youtube
) VALUES (
  'global',
  'Thuggee and Dacoity Department',
  'TDD',
  'Insight Unveiled',
  'Understanding the forces, interests and ideas shaping our world through independent research, rigorous analysis and informed perspectives.',
  'The Thuggee and Dacoity Department (TDD) is an independent intellectual institution dedicated to geopolitical analysis, strategic affairs, security studies, economic developments, technology, history, and global affairs. TDD operates independently and does not represent any government, political party, intelligence agency, or law-enforcement organisation.',
  'An independent research and strategic analysis institution dedicated to evidence-based inquiry across geopolitics, international relations, economics, history, and emerging global affairs.',
  'contact@tdd-research.org',
  'media@tdd-research.org',
  'https://www.linkedin.com',
  'https://x.com',
  'https://www.instagram.com',
  'https://www.youtube.com'
) ON CONFLICT (setting_key) DO NOTHING;

-- 16. Legal & Institutional Website Pages
INSERT INTO public.website_pages (slug, title, subtitle, content_markdown, page_type, is_published) VALUES
  ('privacy-policy', 'Privacy Policy', 'Draft Framework — Subject to Formal Legal Review Prior to Production Launch', E'## Institutional Data Minimization\n\n*Note: This policy text provides an institutional baseline framework and must undergo formal legal review tailored to your operating jurisdiction prior to public launch.*\n\nThuggee and Dacoity Department (TDD) collects only the personal information strictly necessary to deliver requested services such as newsletter subscriptions, event registrations, and responses to contact enquiries.\n\n### Information Collected\n\n- **Newsletter**: Email address, optional name, selected research topics, and explicit consent timestamp.\n- **Contact Enquiries**: Name, email address, optional affiliation, enquiry category, and message content.\n- **Aggregated Analytics**: Non-identifying page view counts and publication download totals.\n\n### Your Rights\n\nSubscribers may withdraw consent or unsubscribe at any time via the unsubscribe link included in every mailing.', 'legal', TRUE),
  ('terms-of-use', 'Terms of Use', 'Draft Framework — Subject to Formal Legal Review Prior to Production Launch', E'## Use of Published Research\n\n*Note: This document is a baseline institutional framework and should be reviewed by legal counsel before launch.*\n\nAll analytical articles, research papers, and datasets published on the TDD platform are provided for informational, academic, and policy research purposes.\n\n### Citation & Attribution\n\nReaders and researchers are welcome to cite TDD publications using the bibliographic citations supplied on each publication record.', 'legal', TRUE),
  ('cookie-policy', 'Cookie Policy', 'Essential Session & Consent Preferences', E'## How TDD Uses Cookies\n\nTDD uses strictly necessary cookies to maintain authenticated editorial sessions and remember your cookie consent preference.\n\nOptional analytics cookies are disabled unless explicitly enabled through the cookie preference banner.', 'legal', TRUE),
  ('editorial-policy', 'Editorial Policy', 'Standards of Independence, Verification, and Accountability', E'## Editorial Independence & Verification\n\n1. **Independence**: TDD is an independent research institution and does not represent any government, political party, intelligence agency, or law-enforcement organisation.\n2. **Verification**: All factual claims rely on lawful, verifiable public records, peer-reviewed literature, and transparent methodology.\n3. **Distinction of Inference**: Analytical hypotheses and scenarios are clearly distinguished from corroborated evidence.\n4. **Editorial Review**: Researcher submissions undergo structured editorial review prior to publication.', 'institutional', TRUE),
  ('disclaimer', 'Research Disclaimer', 'Scope of Analysis & Institutional Independence', E'## Institutional Disclaimer\n\nThe Thuggee and Dacoity Department (TDD) is an independent, non-governmental intellectual institution. Its historical name reflects an analytical focus on uncovering hidden structural patterns and complex networks—it is not a government department, intelligence service, military body, or law-enforcement agency.\n\nDemonstration profiles, sample datasets, and illustrative events marked as demonstration records are placeholders intended to be replaced by editorial administrators.', 'legal', TRUE)
ON CONFLICT (slug) DO NOTHING;

-- 17. Navigation Items
INSERT INTO public.navigation_items (label, href, location, display_order, is_visible) VALUES
  ('Home', '/', 'header', 1, TRUE),
  ('Research', '/research', 'header', 2, TRUE),
  ('Geopolitics', '/geopolitics', 'header', 3, TRUE),
  ('Strategic Affairs', '/strategic-affairs', 'header', 4, TRUE),
  ('Publications', '/publications', 'header', 5, TRUE),
  ('Data & Intelligence', '/intelligence', 'header', 6, TRUE),
  ('Contributors', '/contributors', 'header', 7, TRUE),
  ('Events', '/events', 'header', 8, TRUE),
  ('About TDD', '/about', 'header', 9, TRUE),
  ('Dispatch Registry', '/dispatch-registry', 'header', 10, TRUE),
  ('Contact', '/contact', 'header', 11, TRUE)
ON CONFLICT DO NOTHING;
