(function (root) {
  /**
   * Shared experience catalog for APG, MAA, and AGT surfaces.
   * brands: "apg" (default portfolio), "maa", "agt"
   */
  root.APG_EXPERIENCES = [
    {
      id: "amalfi",
      brands: ["apg", "maa"],
      program: "incentive",
      region: "europe",
      href: "experiences/",
      image: "assets/img/amalfi-coast-terrace.jpg?v=20261219amalfi",
      alt: "A group of friends posing on a stone terrace overlooking the Amalfi Coast mountains and sea",
      place: "Amalfi Coast, Italy",
      title: "Along the Amalfi Coast",
      type: "President's Club"
    },
    {
      id: "maui-golf",
      brands: ["apg"],
      program: "incentive",
      region: "north-america",
      href: "experiences/",
      image: "assets/img/maui-coastal-golf.jpg?v=20261219golf",
      alt: "A golfer swinging from rocky Maui coastline above the Pacific Ocean",
      place: "Maui, Hawaii",
      title: "Golf in Paradise",
      type: "Customer Incentive Travel"
    },
    {
      id: "maui-bike",
      brands: ["apg"],
      program: "incentive",
      region: "north-america",
      href: "experiences/",
      image: "assets/img/maui-bike.jpg?v=20261221bike",
      alt: "Mountain bikers with orange bikes pausing on a Maui mountain road overlooking the Pacific coastline",
      place: "Maui, Hawaii",
      title: "Riding Above Maui",
      type: "Sales Incentive Travel"
    },
    {
      id: "utah-winter",
      brands: ["apg", "maa"],
      program: "incentive",
      region: "north-america",
      href: "experiences/",
      image: "assets/img/snowmobile-adventure.png",
      alt: "Riders on snowmobiles along a groomed trail through snowy woods",
      place: "Utah, USA",
      title: "A Winter Adventure",
      type: "Sales Incentive Travel"
    },
    {
      id: "napa-dressage",
      brands: ["apg"],
      program: "meetings",
      region: "north-america",
      href: "experiences/",
      image: "assets/img/dressage-golden-hour.jpg?v=20261219golden",
      alt: "A dressage rider on a bay horse performing at golden hour in a sand arena, with guests watching beneath oak trees strung with lights",
      place: "Napa Valley, California",
      title: "An Evening Under the Oaks",
      type: "Meetings & Corporate Events"
    },
    {
      id: "bahamas",
      brands: ["apg", "maa"],
      program: "incentive",
      region: "",
      href: "experiences/toes-in-the-sand/",
      image: "assets/img/Bahamas-2019_APG-scaled.jpg",
      alt: "Colleagues celebrating on a Bahamas beach during an incentive trip",
      place: "Bahamas, Caribbean",
      title: "Toes in the Sand",
      type: "Employee Recognition"
    },
    {
      id: "scotland",
      brands: ["apg", "maa"],
      program: "incentive",
      region: "europe",
      href: "experiences/",
      image: "assets/img/home/destinations/scotland.jpg",
      alt: "A stone castle reflected in a still loch, with golden hills behind it",
      place: "Highlands, Scotland",
      title: "Into the Scottish Highlands",
      type: "Channel Incentive"
    },
    {
      id: "porto",
      brands: ["apg"],
      program: "affinity",
      region: "europe",
      href: "experiences/",
      image: "assets/img/home/destinations/portugal.jpg",
      alt: "Colorful riverside buildings and boats along a Portuguese waterfront",
      place: "Porto, Portugal",
      title: "Along the Douro",
      type: "Affinity Travel"
    }
  ];

  root.APG_BRAND_LABELS = {
    apg: "Ascent Performance Group",
    maa: "Media Ascent Associates",
    agt: "Away Games Travel"
  };
})(typeof window !== "undefined" ? window : globalThis);