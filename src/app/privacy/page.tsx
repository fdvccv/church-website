import { LegalPage } from "@/components/sections/LegalPage";
import { getSite } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Privacy Policy", description: "How we collect, use and protect personal information submitted through this website.", path: "/privacy" });

export default function PrivacyPage() {
  const s = getSite();
  return <LegalPage title="Privacy Policy" updated="November 2026" body={`
${s.name} ("we", "us") respects your privacy. This policy explains what information this website collects and how we use it.

## Information you give us

When you submit a form (plan a visit, contact, prayer request, ministry application, or event registration) we collect the information you enter, such as your name, email, phone number and message. **Prayer requests and ministry applications are treated as confidential** and are shared only with the pastoral staff and ministry leaders who need them.

## How we use it

- To respond to you and follow up on your request
- To prepare for your visit or event registration
- To process a ministry application, which may include a background check for roles serving children or students (with your separate consent)

We **do not sell or rent** your information, and we do not add you to marketing lists without your permission.

## Online giving

Online gifts are processed by a third-party giving provider. Payment details are entered on the provider's secure site and are never received or stored by this website. Please review the provider's privacy policy.

## Embedded content

Videos are embedded using YouTube's privacy-enhanced mode and load only when you press play. Maps are provided by Google Maps. These services may collect data under their own privacy policies.

## Cookies and analytics

This website does not use advertising cookies. If analytics are enabled, we use a privacy-focused tool that does not use cookies or track you across sites.

## Security and retention

Form submissions are transmitted over an encrypted connection and delivered to church staff. We keep submissions only as long as needed for the purpose they were given.

## Children

This website is not directed to children under 13, and we do not knowingly collect their personal information online. Parents register children for programs.

## Your choices

You may ask us to access, correct, or delete your information by emailing [${s.email}](mailto:${s.email}).

## Contact

${s.name} · ${s.address.street}, ${s.address.city}, ${s.address.region} ${s.address.postalCode} · ${s.phone}
`} />;
}
