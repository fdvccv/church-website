/**
 * Site navigation. Structural (developer-maintained); page content itself
 * lives in /content and is edited through the CMS.
 */
export type NavLink = { label: string; href: string; description?: string };
export type NavGroup = { heading?: string; links: NavLink[] };
export type NavItem = {
  label: string;
  href: string;
  /** Overview link label shown at the top of the dropdown */
  overview?: string;
  groups?: NavGroup[];
  feature?: { title: string; text: string; href: string; cta: string; image: string; imageAlt: string };
};

export const mainNav: NavItem[] = [
  {
    label: "About",
    href: "/about",
    overview: "About our church",
    groups: [
      {
        links: [
          { label: "I'm New", href: "/im-new", description: "Plan your first visit" },
          { label: "Our Beliefs", href: "/about/beliefs", description: "What we believe and why" },
          { label: "Leadership", href: "/about/leadership", description: "Pastors and elders" },
          { label: "Staff", href: "/about/staff", description: "Who to contact" },
          { label: "Church Information", href: "/about/church-information", description: "Campus, parking, accessibility" },
          { label: "Contact", href: "/contact", description: "Get in touch" },
        ],
      },
    ],
    feature: { title: "Plan your visit", text: "Service times, what to expect, and what we offer for kids.", href: "/im-new", cta: "Plan a visit", image: "/images/welcome.jpg", imageAlt: "" },
  },
  {
    label: "Ministries",
    href: "/ministries",
    overview: "Ministry directory",
    groups: [
      { heading: "Adults", links: [{ label: "Couples", href: "/ministries/couples" }, { label: "Men", href: "/ministries/men" }, { label: "Women", href: "/ministries/women" }] },
      { heading: "Families & Kids", links: [{ label: "Kids", href: "/ministries/kids" }, { label: "Family Ministry", href: "/ministries/family" }] },
      { heading: "Students", links: [{ label: "Junior High", href: "/ministries/junior-high" }, { label: "High School", href: "/ministries/high-school" }] },
      { heading: "Language & Access", links: [{ label: "Spanish Ministry", href: "/ministries/spanish" }, { label: "Deaf Ministry", href: "/ministries/deaf" }] },
    ],
  },
  {
    label: "Media",
    href: "/media",
    overview: "Media overview",
    groups: [
      {
        links: [
          { label: "Latest Teaching", href: "/media/latest", description: "This week's message" },
          { label: "Teaching Library", href: "/media/teachings", description: "Search every teaching" },
          { label: "Live", href: "/media/live", description: "Watch services online" },
          { label: "Worship", href: "/media/worship", description: "Our worship ministry" },
          { label: "Media Resources", href: "/media/resources", description: "Podcast, app, and more" },
        ],
      },
    ],
    feature: { title: "Teaching Library", text: "Browse by book of the Bible, series, speaker, or topic.", href: "/media/teachings", cta: "Browse teachings", image: "/images/bible-open.jpg", imageAlt: "" },
  },
  {
    label: "Events",
    href: "/events",
    overview: "Upcoming events",
    groups: [
      {
        links: [
          { label: "Upcoming Events", href: "/events", description: "Special events and classes" },
          { label: "Recurring Events", href: "/events/recurring", description: "Weekly and monthly groups" },
          { label: "Event Calendar", href: "/events/calendar", description: "Month-by-month view" },
        ],
      },
    ],
  },
  {
    label: "Community",
    href: "/community",
    overview: "Community overview",
    groups: [
      {
        links: [
          { label: "Community Resources", href: "/community", description: "Care for every season" },
          { label: "Support Ministries", href: "/community/support", description: "Grief, recovery, counseling" },
          { label: "Church Resources", href: "/community/resources", description: "Baptism, dedication, membership" },
          { label: "Prayer Requests", href: "/prayer", description: "Let us pray for you" },
        ],
      },
    ],
  },
  {
    label: "Serve",
    href: "/serve",
    overview: "Serving overview",
    groups: [
      {
        links: [
          { label: "Find Ways to Serve", href: "/serve", description: "Explore serving teams" },
          { label: "Ministry Application", href: "/serve/apply", description: "Take the first step" },
        ],
      },
    ],
  },
  {
    label: "Missions",
    href: "/missions",
    overview: "Missions overview",
    groups: [
      {
        links: [
          { label: "Local Outreach", href: "/missions/local-outreach", description: "Our neighbors and city" },
          { label: "Compassion Ministry", href: "/missions/compassion", description: "Food, visits, and care" },
          { label: "International Missions", href: "/missions/international", description: "Partners around the world" },
        ],
      },
    ],
  },
];

export const footerNav: { heading: string; links: NavLink[] }[] = [
  {
    heading: "Visit",
    links: [
      { label: "I'm New", href: "/im-new" },
      { label: "Service Times", href: "/im-new#service-times" },
      { label: "Our Beliefs", href: "/about/beliefs" },
      { label: "Leadership", href: "/about/leadership" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    heading: "Ministries",
    links: [
      { label: "Kids", href: "/ministries/kids" },
      { label: "Students", href: "/ministries/high-school" },
      { label: "Women", href: "/ministries/women" },
      { label: "Men", href: "/ministries/men" },
      { label: "Spanish", href: "/ministries/spanish" },
      { label: "All Ministries", href: "/ministries" },
    ],
  },
  {
    heading: "Get Involved",
    links: [
      { label: "Teaching Library", href: "/media/teachings" },
      { label: "Watch Live", href: "/media/live" },
      { label: "Events", href: "/events" },
      { label: "Serve", href: "/serve" },
      { label: "Missions", href: "/missions" },
      { label: "Prayer Requests", href: "/prayer" },
      { label: "Give", href: "/give" },
    ],
  },
];
