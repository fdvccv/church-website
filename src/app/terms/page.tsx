import { LegalPage } from "@/components/sections/LegalPage";
import { getSite } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Terms of Use", description: "Terms for using this website and its content.", path: "/terms" });

export default function TermsPage() {
  const s = getSite();
  return <LegalPage title="Terms of Use" updated="November 2026" body={`
By using this website you agree to these terms.

## Use of content

Teachings, articles and media on this site are provided for personal, non-commercial use and spiritual encouragement. You may share links freely. Please contact us before republishing content.

## Third-party services

This site links to and embeds third-party services (for example YouTube, Google Maps, event registration and online giving providers). We are not responsible for their content or practices.

## Accuracy

We work to keep schedules and event details current, but they may change. Please contact the church office to confirm details.

## Submissions

Do not submit information through this website that you are not comfortable sharing with church staff. In an emergency, call 911.

## Contact

Questions about these terms: [${s.email}](mailto:${s.email}).
`} />;
}
