import Link from "next/link";
import { mainNav } from "@/config/navigation";
import { getServices, getSite } from "@/lib/content";
import { dayName, formatTime } from "@/lib/dates";
import { buttonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { DesktopNav } from "./DesktopNav";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";

export function serviceSummary(services: ReturnType<typeof getServices>): string {
  const short = (t: string) => formatTime(t).replace(":00", "");
  const sunday = services.filter((s) => s.day === "Sunday" && s.language === "Español").map((s) => short(s.time));
  const sundayStr = sunday.length ? `Domingos ${sunday.join(" y ")}` : "";
  const others = services.filter((s) => s.day !== "Sunday" && s.language === "Español").map((s) => `${dayName(s.day)} ${short(s.time)}`);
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
            <li><Link href="/soy-nuevo" className="hover:text-paper">Soy nuevo</Link></li>
            <li><Link href="/medios/en-vivo" className="inline-flex items-center gap-1.5 hover:text-paper"><Icon name="radio" size={15} />En vivo</Link></li>
            <li><Link href="/oracion" className="hover:text-paper">Oración</Link></li>
            <li><Link href="/contacto" className="hover:text-paper">Contacto</Link></li>
          </ul>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-line bg-paper">
        <div className="container-page flex h-[4.5rem] items-center justify-between gap-4 lg:h-20">
          <Logo name={site.name} />
          <DesktopNav items={mainNav} />
          <div className="flex items-center gap-1 sm:gap-2">
            <Link href="/buscar" className="grid h-11 w-11 place-items-center rounded-sm text-ink hover:bg-sand">
              <Icon name="search" size={21} />
              <span className="sr-only">Buscar</span>
            </Link>
            <span className="hidden 2xl:block"><Link href="/soy-nuevo" className={buttonClasses("secondary", "sm", "whitespace-nowrap")}>Planea tu visita</Link></span>
            <span className="hidden sm:block"><Link href="/ofrendar" className={buttonClasses("primary", "sm")}>Ofrendar</Link></span>
            <MobileNav items={mainNav} serviceSummary={summary} />
          </div>
        </div>
      </header>
    </>
  );
}
