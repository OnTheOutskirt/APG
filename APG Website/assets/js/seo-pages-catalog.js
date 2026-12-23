/* IA: nested SEO paths. Services at /<slug>/; topics at /<service>/<topic>/; industries at /industries/<slug>/. */
window.APG_SEO_PAGES = {
  "ia": {
    "note": "Clean nested URL scheme (no /services/ or /programs/ hubs). Services live at /<service-slug>/. Topic pages nest under their parent service as /<service-slug>/<topic-slug>/. Industries stay under /industries/<slug>/. What We Do remains the primary hub; these pages are not added to primary nav. Topic pages are limited to distinct search intents, not synonyms of parent hubs.",
    "servicesBase": "/",
    "topicsPattern": "/<service-slug>/<topic-slug>/",
    "industriesBase": "/industries/"
  },
  "services": [
    {
      "slug": "group-incentive-travel",
      "title": "Group Incentive Travel",
      "path": "/group-incentive-travel/"
    },
    {
      "slug": "meetings-and-events",
      "title": "Meetings & Corporate Events",
      "path": "/meetings-and-events/"
    },
    {
      "slug": "affinity-association-travel",
      "title": "Affinity & Association Travel",
      "path": "/affinity-association-travel/"
    }
  ],
  "topics": [
    {
      "slug": "presidents-club",
      "title": "President's Club Trips",
      "parent": "group-incentive-travel",
      "path": "/group-incentive-travel/presidents-club/"
    },
    {
      "slug": "sales-incentives",
      "title": "Sales Incentives",
      "parent": "group-incentive-travel",
      "path": "/group-incentive-travel/sales-incentives/"
    },
    {
      "slug": "employee-recognition",
      "title": "Employee Recognition",
      "parent": "group-incentive-travel",
      "path": "/group-incentive-travel/employee-recognition/"
    },
    {
      "slug": "customer-loyalty",
      "title": "Customer Loyalty",
      "parent": "group-incentive-travel",
      "path": "/group-incentive-travel/customer-loyalty/"
    },
    {
      "slug": "advertiser-incentives",
      "title": "Advertiser Incentives",
      "parent": "group-incentive-travel",
      "path": "/group-incentive-travel/advertiser-incentives/"
    },
    {
      "slug": "executive-retreats",
      "title": "Executive Retreats",
      "parent": "meetings-and-events",
      "path": "/meetings-and-events/executive-retreats/"
    },
    {
      "slug": "conferences",
      "title": "Conferences",
      "parent": "meetings-and-events",
      "path": "/meetings-and-events/conferences/"
    },
    {
      "slug": "leadership-meetings",
      "title": "Leadership Meetings",
      "parent": "meetings-and-events",
      "path": "/meetings-and-events/leadership-meetings/"
    },
    {
      "slug": "special-interest-groups",
      "title": "Special Interest Groups",
      "parent": "affinity-association-travel",
      "path": "/affinity-association-travel/special-interest-groups/"
    },
    {
      "slug": "member-experiences",
      "title": "Member Experiences",
      "parent": "affinity-association-travel",
      "path": "/affinity-association-travel/member-experiences/"
    }
  ],
  "industries": [
    {
      "slug": "media",
      "title": "Media",
      "path": "/industries/media/"
    },
    {
      "slug": "insurance",
      "title": "Insurance",
      "path": "/industries/insurance/"
    },
    {
      "slug": "financial-services",
      "title": "Financial Services",
      "path": "/industries/financial-services/"
    },
    {
      "slug": "technology",
      "title": "Technology",
      "path": "/industries/technology/"
    },
    {
      "slug": "healthcare",
      "title": "Healthcare",
      "path": "/industries/healthcare/"
    },
    {
      "slug": "associations",
      "title": "Associations",
      "path": "/industries/associations/"
    },
    {
      "slug": "franchises",
      "title": "Franchises",
      "path": "/industries/franchises/"
    },
    {
      "slug": "non-profits",
      "title": "Non-Profits",
      "path": "/industries/non-profits/"
    }
  ]
};
