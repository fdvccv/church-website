import { LegalPage } from "@/components/sections/LegalPage";
import { getSite } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Accessibility", description: "Our commitment to an accessible website and campus.", path: "/accessibility" });

export default function AccessibilityPage() {
  const s = getSite();
  return <LegalPage title="Accessibility" updated="November 2026" body={`
We want everyone to be able to use this website and join us in person.

## Website

This site is designed to meet the Web Content Accessibility Guidelines (WCAG) 2.2 Level AA. It supports keyboard navigation, screen readers, text resizing and reduced-motion preferences.

## On campus

Step-free entrances, accessible restrooms, reserved parking and ASL interpretation (Sunday 9:00 am) are available. See [Church Information](/about/church-information) for details.

## Feedback

If you have difficulty using any part of this website, please email [${s.email}](mailto:${s.email}) or call ${s.phone} and we will help.
`} />;
}
