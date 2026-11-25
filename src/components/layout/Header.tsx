import Link from "next/link";
import { mainNav } from "@/config/navigation";
import { getServices, getSite } from "@/lib/content";
import { formatTime } from "@/lib/dates";
import { buttonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { DesktopNav } from "./DesktopNav";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";

export function serviceSummary(services: ReturnType<typeof getServices>): string {
  const sunday = services.filter((s) => s.day === "Sunday" && s.language === "English").map((s) => formatTime(s.time).replace(":00", ""));
  const sundayStr = sunday.length ? `Sundays ${sunday.join(" & ")}` : "";
  const others = services.filter((s) => s.day !== "Sunday").map((s) => `${s.day}s ${formatTime(s.time).replace(":00", "")}`);
  return [sundayStr, ...others].filter(Boolean).join(" · ");
}

export function Header() {
  const site = getSite();
  const summary = serviceSummary(getServices());
  return (
    <>
      <div className="hidden bg-navy text-paper/85 md:block">
        <div className="container-page flex h-10 items-center justify-between text-[0.82rem]">
          <p className="flex items-center gap-2">
            <Icon name="clock" size={15} className="text-accent" />
            {summary}
            <span aria-hidden="true" className="mx-1 text-paper/30">|</span>
            <Icon name="pin" size={15} className="text-accent" />
            {site.address.city}, {site.address.region}
          </p>
          <ul className="flex items-center gap-5">
            <li><Link href="/im-new" className="hover:text-paper">I&apos;m New</Link></li>
            <li><Link href="/media/live" className="inline-flex items-center gap-1.5 hover:text-paper"><Icon name="radio" size={15} />Watch Live</Link></li>
            <li><Link href="/prayer" className="hover:text-paper">Prayer</Link></li>
            <li><Link href="/contact" className="hover:text-paper">Contact</Link></li>
          </ul>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-line bg-paper">
        <div className="container-page flex h-[4.5rem] items-center justify-between gap-4 lg:h-20">
          <Logo name={site.name} />
          <DesktopNav items={mainNav} />
          <div className="flex items-center gap-1 sm:gap-2">
            <Link href="/search" className="grid h-11 w-11 place-items-center rounded-sm text-ink hover:bg-sand">
              <Icon name="search" size={21} />
              <span className="sr-only">Search</span>
            </Link>
            <span className="hidden xl:block"><Link href="/im-new" className={buttonClasses("secondary", "sm", "whitespace-nowrap")}>Plan a Visit</Link></span>
            <span className="hidden sm:block"><Link href="/give" className={buttonClasses("primary", "sm")}>Give</Link></span>
            <MobileNav items={mainNav} serviceSummary={summary} />
          </div>
        </div>
      </header>
    </>
  );
}
