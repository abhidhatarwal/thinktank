-- Per-role overview section & portal navigation visibility configuration on site_settings

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS portal_visibility JSONB NOT NULL DEFAULT '{
    "super_admin": {
      "overviewSections": {
        "metricsGrid": true,
        "recentManuscripts": true,
        "operationalActions": true,
        "activitySummary": true
      },
      "hiddenPages": []
    },
    "admin": {
      "overviewSections": {
        "metricsGrid": true,
        "recentManuscripts": true,
        "operationalActions": true,
        "activitySummary": true
      },
      "hiddenPages": []
    },
    "editor": {
      "overviewSections": {
        "metricsGrid": false,
        "recentManuscripts": true,
        "operationalActions": true,
        "activitySummary": false
      },
      "hiddenPages": []
    },
    "researcher": {
      "overviewSections": {
        "metricsGrid": false,
        "recentManuscripts": true,
        "operationalActions": true,
        "activitySummary": false
      },
      "hiddenPages": []
    }
  }'::jsonb;
