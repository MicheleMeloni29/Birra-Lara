"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useState } from "react";

type HeaderNavItem = {
  href: string;
  label: string;
};

type HeaderActionItem = {
  href: string;
  label: string;
  icon: React.JSX.Element;
  badge?: string;
};

type HeaderProps = {
  activePath?: string;
  className?: string;
  sticky?: boolean;
  navigationItems?: HeaderNavItem[];
  cartCount?: string;
};

const defaultNavigationItems = [
  { href: "/", label: "Hero" },
  { href: "/birre", label: "Il Birrificio" },
  { href: "/birrificio", label: "I nostri prodottti" },
  { href: "/shop", label: "Shop" },
  { href: "/contatti", label: "Contatti" },
] satisfies HeaderNavItem[];

function joinClasses(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export default function Header({
  activePath = "/",
  className,
  sticky = false,
  navigationItems = defaultNavigationItems,
  cartCount = "1",
}: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const actions = buildActions(cartCount);

  const updateScrollProgress = useEffectEvent(() => {
    const scrollableHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    if (scrollableHeight <= 0) {
      setScrollProgress(0);
      return;
    }

    const nextProgress = Math.min(
      1,
      Math.max(0, window.scrollY / scrollableHeight)
    );

    setScrollProgress((currentProgress) =>
      currentProgress === nextProgress ? currentProgress : nextProgress
    );
  });

  useEffect(() => {
    let frame = 0;

    const requestUpdate = () => {
      if (frame) {
        return;
      }

      frame = window.requestAnimationFrame(() => {
        frame = 0;
        updateScrollProgress();
      });
    };

    requestUpdate();

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);

    return () => {
      if (frame) {
        window.cancelAnimationFrame(frame);
      }

      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, []);

  return (
    <header
      className={joinClasses(
        "w-full",
        sticky && "sticky top-0 z-50",
        className
      )}
    >
      <div className="relative w-full overflow-hidden border-b border-neutral/20 bg-primary text-neutral shadow-[0_18px_45px_rgba(0,0,0,0.24)]">
        <div className="flex min-h-16 items-center gap-4 px-4 py-3 md:grid md:min-h-[5.5rem] md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:px-8 lg:px-14">
          <div className="min-w-0">
            <Link
              href="/"
              className="inline-flex items-center text-[2.15rem] font-semibold tracking-[-0.04em] text-neutral transition-colors duration-200 hover:text-secondary sm:text-[2.45rem]"
            >
              <span className="font-display leading-none">Birra Lara</span>
            </Link>
          </div>

          <nav
            aria-label="Primary"
            className="hidden items-center justify-center gap-7 md:flex lg:gap-10"
          >
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.href === activePath ? "page" : undefined}
                className={joinClasses(
                  "relative inline-flex items-center py-2 text-sm font-semibold tracking-[0.02em] transition-colors duration-200",
                  item.href === activePath
                    ? "text-secondary after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-secondary"
                    : "text-neutral hover:text-secondary"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1.5 md:hidden">
            <Link
              href="/carrello"
              aria-label="Carrello"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-neutral transition-colors duration-200 hover:text-secondary"
            >
              <BagIcon />
            </Link>

            <button
              type="button"
              aria-label={isMobileMenuOpen ? "Chiudi menu" : "Apri menu"}
              aria-expanded={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen((open) => !open)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-neutral transition-colors duration-200 hover:text-secondary"
            >
              {isMobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>

          <div className="hidden items-center justify-end gap-2 md:flex">
            {actions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                aria-label={action.label}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-neutral transition-colors duration-200 hover:text-secondary"
              >
                {action.icon}
                {action.badge ? (
                  <span className="absolute right-1.5 top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-secondary px-1 text-[0.625rem] font-semibold leading-none text-primary">
                    {action.badge}
                  </span>
                ) : null}
              </Link>
            ))}
          </div>
        </div>

        {isMobileMenuOpen ? (
          <div className="border-t border-neutral/12 px-4 py-4 md:hidden">
            <div className="flex flex-col gap-6">
              <nav aria-label="Mobile" className="flex flex-col gap-1">
                {navigationItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={item.href === activePath ? "page" : undefined}
                    className={
                      item.href === activePath
                        ? "rounded-2xl bg-neutral/8 px-3 py-3 text-sm font-semibold text-secondary transition-colors duration-200 hover:text-secondary"
                        : "rounded-2xl px-3 py-3 text-sm font-semibold text-neutral transition-colors duration-200 hover:text-secondary"
                    }
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              <div className="flex items-center gap-2 border-t border-neutral/12 pt-4">
                {actions.map((action) => (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-neutral/12 text-neutral transition-colors duration-200 hover:text-secondary"
                    aria-label={action.label}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {action.icon}
                    {action.badge ? (
                      <span className="absolute right-1.5 top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-secondary px-1 text-[0.625rem] font-semibold leading-none text-primary">
                        {action.badge}
                      </span>
                    ) : null}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-neutral/12">
          <div
            className="h-full origin-left bg-secondary transition-transform duration-200 ease-out"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>
      </div>
    </header>
  );
}

function buildActions(cartCount: string): HeaderActionItem[] {
  return [
    {
      href: "/account",
      label: "Account",
      icon: <AccountIcon />,
    },
    {
      href: "/carrello",
      label: "Carrello",
      icon: <BagIcon />,
      badge: cartCount,
    },
  ];
}

function AccountIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="8" r="3.25" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6.75 8.5h10.5l-.8 11.5H7.55L6.75 8.5Z" />
      <path d="M9.5 9.25V7.75a2.5 2.5 0 1 1 5 0v1.5" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 6 12 12" />
      <path d="M18 6 6 18" />
    </svg>
  );
}
