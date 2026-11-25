import { SectionOverview } from "@/components/sections/SectionOverview";
import { getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Community", description: "Support ministries, care, prayer, and church resources for every season of life.", path: "/community" });

export default function CommunityPage() {
  const p = getPage("community");
  return (
    <SectionOverview title={p.title} intro={p.intro} crumbs={[{ label: "Community" }]} image="/images/dinner.jpg" links={[
      { href: "/community/support", title: "Support Ministries", summary: "Grief support, recovery ministry, and biblical counseling referrals.", image: "/images/reach-hands.jpg", eyebrow: "Care" },
      { href: "/community/resources", title: "Church Resources", summary: "Baptism, child dedication, and membership.", image: "/images/family-beach.jpg", eyebrow: "Next steps" },
      { href: "/prayer", title: "Prayer Requests", summary: "Share a confidential request with our pastoral prayer team.", image: "/images/prayer-hands.jpg", eyebrow: "Prayer" },
      { href: "/missions/compassion", title: "Food & Practical Help", summary: "Weekly food pantry, meal train, and care home ministry.", image: "/images/volunteers-boxes.jpg", eyebrow: "Compassion" },
      { href: "/events/recurring", title: "Groups That Meet Weekly", summary: "Prayer meetings, studies, and support groups throughout the week.", image: "/images/men.jpg", eyebrow: "Community" },
      { href: "/contact", title: "Talk With a Pastor", summary: "Reach out to the church office to request a conversation or visit.", image: "/images/coffee.jpg", eyebrow: "Pastoral care" },
    ]} />
  );
}
