"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cta, site } from "@/content/site";
import { navDirect, navGroups, navHome, serviceGroups, serviceHref } from "@/content/nav";
import { track } from "@/lib/analytics";
import { LinkButton } from "@/components/ui/Button";

/**
 * Site header: a floating pill with the logo, the menus and the two actions.
 *
 * Menus (content/nav.ts) open on hover, and also on click, on keyboard focus and on touch,
 * because hover alone leaves out everyone not using a mouse:
 *  - Hover opens at once and closes a moment after the pointer leaves, so moving
 *    diagonally from the button into the panel does not shut it.
 *  - Click or Enter toggles; Escape closes; tabbing out closes.
 *  - Only one menu is open at a time.
 *
 * "Treatments" is a wide panel listing everything the practice offers, in the practice's
 * own seven groups (content/nav.ts). The other menus are short lists with a line of
 * explanation under each link.
 *
 * The phone number sits beside the booking button, because those are the two ways to make
 * an appointment and belong together.
 *
 * Below lg the bar collapses to a Menu button; the panel it opens carries the same groups.
 */

const CLOSE_DELAY_MS = 160;

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const navRef = useRef<HTMLElement>(null);

  // Close everything on navigation, otherwise a menu stays open over the new page.
  useEffect(() => {
    setMenuOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  // The pill lifts slightly once it stops sitting flush with the top of the page.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!openMenu) return;
    function onPointerDown(event: MouseEvent) {
      if (!navRef.current?.contains(event.target as Node)) setOpenMenu(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenMenu(null);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu]);

  const cancelClose = () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const openNow = (name: string) => {
    cancelClose();
    setOpenMenu(name);
  };
  const closeSoon = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpenMenu(null), CLOSE_DELAY_MS);
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const groupActive = (links: { href: string }[]) =>
    links.some((link) => !link.href.includes("#") && isActive(link.href));

  const barItem = (active: boolean) =>
    `flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-[0.9rem] font-medium transition-colors xl:px-3 ${
      active ? "bg-brand-50 text-brand-800" : "text-ink-600 hover:bg-ink-50 hover:text-ink-900"
    }`;

  /** A bar button with a panel that opens on hover, click or focus. */
  const menu = (name: string, active: boolean, wide: boolean, panel: ReactNode) => {
    const open = openMenu === name;
    return (
      <div
        key={name}
        className={wide ? "" : "relative"}
        onMouseEnter={() => openNow(name)}
        onMouseLeave={closeSoon}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpenMenu(null);
        }}
      >
        <button
          type="button"
          onClick={() => (open ? setOpenMenu(null) : openNow(name))}
          aria-expanded={open}
          aria-controls={`menu-${name}`}
          className={barItem(active || open)}
        >
          {name}
          <svg
            width="10"
            height="6"
            viewBox="0 0 10 6"
            fill="none"
            aria-hidden="true"
            className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          >
            <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        {/* The top padding (not a margin) bridges the gap between button and panel, so the
            pointer never leaves the menu on the way down. */}
        <div
          id={`menu-${name}`}
          hidden={!open}
          className={
            wide
              ? "absolute inset-x-0 top-full z-50 pt-3"
              : "absolute left-1/2 top-full z-50 w-[19rem] -translate-x-1/2 pt-3"
          }
        >
          <div className="menu-in overflow-hidden rounded-[var(--radius-card)] border border-ink-100 bg-white shadow-[var(--shadow-lift)]">
            {panel}
          </div>
        </div>
      </div>
    );
  };

  const treatmentsPanel = (
    <div className="max-h-[calc(100dvh-8rem)] overflow-y-auto">
      <div className="grid grid-cols-4 gap-x-6 gap-y-7 p-7">
        {serviceGroups.map((group) => (
          <div key={group.title}>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600">
              {group.title}
            </p>
            <ul className="mt-2.5 grid gap-0.5">
              {group.services.map((service) => {
                const href = serviceHref(service);
                return (
                  <li key={service.label}>
                    {href ? (
                      <Link
                        href={href}
                        className={`-mx-2 block rounded-lg px-2 py-1.5 text-[0.92rem] transition-colors hover:bg-brand-50 hover:text-brand-800 ${
                          service.page ? "font-semibold text-ink-900" : "text-ink-700"
                        }`}
                      >
                        {service.label}
                      </Link>
                    ) : (
                      <span className="block py-1.5 text-[0.92rem] text-ink-500">{service.label}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        {/* Eighth cell of the grid: the two things to do next. */}
        <div className="flex flex-col justify-between rounded-2xl bg-brand-800 p-5 text-white">
          <p className="font-display text-xl leading-snug">Not sure what you need?</p>
          <p className="mt-2 text-sm leading-relaxed text-brand-100">
            Book a check-up and the dentist will tell you, with a written plan and price.
          </p>
          <Link
            href={cta.book.href}
            onClick={() => track("book_click", { cta_location: "header-menu" })}
            className="mt-4 inline-block self-start rounded-full bg-gold-500 px-4 py-2 text-sm font-semibold text-ink-900 transition-colors hover:bg-gold-400"
          >
            {cta.book.label}
          </Link>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 bg-ink-50/60 px-7 py-3.5 text-sm">
        <Link href="/treatments" className="font-semibold text-brand-700 hover:underline">
          Treatment guides, with prices <span aria-hidden="true">&rarr;</span>
        </Link>
        <span className="text-ink-500">
          Bold opens a treatment guide. The rest open the price list.
        </span>
        <span className="text-ink-600">
          In pain today?{" "}
          <Link href={cta.emergency.href} className="font-semibold text-urgent-700 hover:underline">
            Emergency appointments
          </Link>
        </span>
      </div>
    </div>
  );

  return (
    <header className="sticky top-0 z-40 pt-3 sm:pt-4">
      {/* Wider than the page container: the nav needs the extra room to sit on one line. */}
      <div className="mx-auto w-full max-w-[92rem] px-4 sm:px-6 lg:px-8">
        {/* Floating pill rather than a full-width bar - keeps the page feeling open.
            `relative` so the wide Treatments panel can span the pill's full width. */}
        <div
          className={`relative flex items-center justify-between gap-3 rounded-full border border-ink-100 bg-white px-3 py-2.5 transition-shadow duration-300 ${
            scrolled ? "shadow-[var(--shadow-lift)]" : "shadow-[var(--shadow-soft)]"
          }`}
        >
          <div className="flex shrink-0 items-center gap-2.5">
            <Link href="/" className="flex items-center px-1 py-1" aria-label={`${site.name} home`}>
              <Image
                src="/brand/ldic-logo.png"
                alt=""
                width={230}
                height={144}
                priority
                /* Renders ~64-70px wide. Without `sizes`, next/image picked a 640px-wide
                   candidate for it - 26KB to draw a 70px logo. */
                sizes="(min-width: 1024px) 72px, 64px"
                className="h-10 w-auto lg:h-11"
              />
            </Link>
          </div>

          <nav ref={navRef} aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
            <Link
              href={navHome.href}
              className={barItem(pathname === "/")}
              aria-current={pathname === "/" ? "page" : undefined}
            >
              {navHome.label}
            </Link>

            {menu("Treatments", isActive("/treatments"), true, treatmentsPanel)}

            {navGroups.slice(0, 2).map((group) =>
              menu(
                group.label,
                groupActive(group.links),
                false,
                <ul className="grid gap-0.5 p-2.5">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="block rounded-xl px-3.5 py-2.5 transition-colors hover:bg-brand-50"
                      >
                        <span className="block text-[0.95rem] font-semibold text-ink-900">{link.label}</span>
                        {link.note ? <span className="block text-sm text-ink-500">{link.note}</span> : null}
                      </Link>
                    </li>
                  ))}
                </ul>,
              ),
            )}

            {navDirect.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={barItem(isActive(link.href))}
                aria-current={isActive(link.href) ? "page" : undefined}
              >
                {link.short ? (
                  <>
                    <span className="xl:hidden">{link.short}</span>
                    <span className="max-xl:hidden">{link.label}</span>
                  </>
                ) : (
                  link.label
                )}
              </Link>
            ))}

            {navGroups.slice(2).map((group) =>
              menu(
                group.label,
                groupActive(group.links),
                false,
                <>
                  <ul className="grid gap-0.5 p-2.5">
                    {group.links.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="block rounded-xl px-3.5 py-2.5 transition-colors hover:bg-brand-50"
                        >
                          <span className="block text-[0.95rem] font-semibold text-ink-900">{link.label}</span>
                          {link.note ? <span className="block text-sm text-ink-500">{link.note}</span> : null}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={cta.call.href}
                    onClick={() => track("phone_click", { cta_location: "header-menu" })}
                    className="flex flex-col gap-0.5 whitespace-nowrap border-t border-ink-100 bg-ink-50/60 px-6 py-3.5 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
                  >
                    Call {site.phone}
                    <span className="font-normal text-ink-500">Mon to Fri, 9am to 5:30pm</span>
                  </a>
                </>,
              ),
            )}
          </nav>

          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            {/* Emergency has its own button only where there is room; it is always in the
                Patients menu and at the foot of the Treatments panel. */}
            <Link
              href={cta.emergency.href}
              className="hidden items-center gap-1.5 rounded-full border border-urgent-100 px-3.5 py-2 text-[0.85rem] font-semibold text-urgent-700 transition-colors hover:border-urgent-600/30 hover:bg-urgent-50 min-[1440px]:flex"
            >
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-urgent-600" />
              Emergency
            </Link>
            <a
              href={cta.call.href}
              onClick={() => track("phone_click", { cta_location: "header" })}
              aria-label={`Call ${site.phone}`}
              className="flex items-center gap-2 whitespace-nowrap rounded-full border border-brand-700 px-3 py-2 text-[0.9rem] font-semibold text-brand-800 transition-colors hover:bg-brand-50 xl:px-4"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </svg>
              {/* Number hidden between lg and xl, where only the icon fits. */}
              <span className="max-xl:hidden">{site.phone}</span>
            </a>
            <LinkButton
              href={cta.book.href}
              variant="gold"
              size="sm"
              onClick={() => track("book_click", { cta_location: "header" })}
            >
              {cta.book.label}
            </LinkButton>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="flex items-center gap-2 rounded-full border border-ink-200 px-4 py-2 text-sm font-semibold text-ink-700 transition-colors hover:bg-ink-50 lg:hidden"
          >
            {menuOpen ? "Close" : "Menu"}
            <svg width="16" height="12" viewBox="0 0 16 12" fill="none" aria-hidden="true">
              {menuOpen ? (
                <path d="M2 2l12 8M14 2L2 10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              ) : (
                <path d="M1 1.5h14M1 6h14M1 10.5h14" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>

        {menuOpen ? (
          <div
            id="mobile-menu"
            className="mt-2 overflow-hidden rounded-[var(--radius-card)] border border-ink-100 bg-white shadow-[var(--shadow-lift)] lg:hidden"
          >
            <nav aria-label="Mobile" className="max-h-[calc(100dvh-8rem)] overflow-y-auto p-4">
              <Link
                href={navHome.href}
                className={`block rounded-xl px-3 py-2 font-medium transition-colors ${
                  pathname === "/" ? "bg-brand-50 text-brand-800" : "text-ink-800 hover:bg-ink-50"
                }`}
              >
                {navHome.label}
              </Link>

              {serviceGroups.map((group) => (
                <div key={group.title} className="mt-5">
                  <MobileHeading>{group.title}</MobileHeading>
                  <ul className="mt-1.5 grid gap-0.5 sm:grid-cols-2">
                    {group.services.map((service) => {
                      const href = serviceHref(service);
                      return (
                        <li key={service.label}>
                          {href ? (
                            <Link
                              href={href}
                              className={`block rounded-xl px-3 py-2 transition-colors hover:bg-ink-50 ${
                                service.page ? "font-medium text-ink-800" : "text-sm text-ink-600"
                              }`}
                            >
                              {service.label}
                            </Link>
                          ) : (
                            <span className="block px-3 py-2 text-sm text-ink-500">{service.label}</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}

              {[
                ...navGroups.slice(0, 2),
                { label: "Costs & referrals", href: "/pricing", links: navDirect },
                ...navGroups.slice(2),
              ].map((group) => (
                <div key={group.label} className="mt-5">
                  <MobileHeading>{group.label}</MobileHeading>
                  <ul className="mt-1.5 grid gap-0.5 sm:grid-cols-2">
                    {group.links.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className={`block rounded-xl px-3 py-2 font-medium transition-colors ${
                            !link.href.includes("#") && isActive(link.href)
                              ? "bg-brand-50 text-brand-800"
                              : "text-ink-800 hover:bg-ink-50"
                          }`}
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <div className="mt-5 grid gap-2 border-t border-ink-100 pt-4">
                <LinkButton
                  href={cta.book.href}
                  variant="gold"
                  size="lg"
                  onClick={() => track("book_click", { cta_location: "mobile-menu" })}
                >
                  {cta.book.label}
                </LinkButton>
                <LinkButton
                  href={cta.emergency.href}
                  variant="outline"
                  size="lg"
                  className="border-urgent-600/30 text-urgent-700 hover:bg-urgent-50"
                >
                  {cta.emergency.label}
                </LinkButton>
                <LinkButton
                  href={cta.call.href}
                  variant="ghost"
                  size="lg"
                  onClick={() => track("phone_click", { cta_location: "mobile-menu" })}
                >
                  {cta.call.label}
                </LinkButton>
              </div>
            </nav>
          </div>
        ) : null}
      </div>
    </header>
  );
}

function MobileHeading({ children }: { children: ReactNode }) {
  return (
    <p className="px-3 text-xs font-semibold uppercase tracking-[0.14em] text-brand-600">{children}</p>
  );
}
