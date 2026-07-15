"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useState } from "react";

import { useI18n } from "@/lib/i18n";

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

function joinClasses(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export default function Header({
  activePath = "/",
  className,
  sticky = false,
  navigationItems,
  cartCount = "1",
}: HeaderProps) {
  const { locale, messages, toggleLocale } = useI18n();
  const headerMessages = messages.header;
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const defaultNavigationItems = [
    { href: "/", label: headerMessages.navigation.home },
    { href: "/birrificio", label: headerMessages.navigation.brewery },
    { href: "/shop", label: headerMessages.navigation.shop },
  ] satisfies HeaderNavItem[];
  const resolvedNavigationItems = navigationItems ?? defaultNavigationItems;
  const menuActions = buildMenuActions(cartCount, headerMessages);
  const handleLocaleToggle = () => {
    setIsMobileMenuOpen(false);
    toggleLocale();
  };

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
            aria-label={headerMessages.aria.primaryNav}
            className="hidden items-center justify-center gap-7 md:flex lg:gap-10"
          >
            {resolvedNavigationItems.map((item) => (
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
            <LanguageToggleButton
              ariaLabel={headerMessages.aria.languageToggle}
              labels={headerMessages.language}
              locale={locale}
              onClick={handleLocaleToggle}
            />

            <button
              type="button"
              aria-label={
                isMobileMenuOpen
                  ? headerMessages.aria.closeMenu
                  : headerMessages.aria.openMenu
              }
              aria-expanded={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen((open) => !open)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-neutral transition-colors duration-200 hover:text-secondary"
            >
              {isMobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>

          <div className="hidden items-center justify-end gap-2 md:flex">
            <LanguageToggleButton
              ariaLabel={headerMessages.aria.languageToggle}
              labels={headerMessages.language}
              locale={locale}
              onClick={handleLocaleToggle}
            />
            {menuActions.map((action) => (
              <HeaderActionLink
                key={action.href}
                href={action.href}
                label={action.label}
                badge={action.badge}
                className="h-10 w-10 rounded-full text-neutral hover:text-secondary"
              >
                {action.icon}
              </HeaderActionLink>
            ))}
          </div>
        </div>

        {isMobileMenuOpen ? (
          <div className="border-t border-neutral/12 px-4 py-4 md:hidden">
            <div className="flex flex-col gap-6">
              <nav
                aria-label={headerMessages.aria.mobileNav}
                className="flex flex-col gap-1"
              >
                {resolvedNavigationItems.map((item) => (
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
                {menuActions.map((action) => (
                  <HeaderActionLink
                    key={action.href}
                    href={action.href}
                    label={action.label}
                    badge={action.badge}
                    className="h-11 w-11 rounded-full border border-neutral/12 text-neutral hover:text-secondary"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {action.icon}
                  </HeaderActionLink>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-neutral/12">
          <div
            className="h-full origin-left bg-secondary transition-transform duration-200 ease-out"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>
      </div>
    </header>
  );
}

type HeaderMessages = ReturnType<typeof useI18n>["messages"]["header"];

function buildMenuActions(
  cartCount: string,
  messages: HeaderMessages
): HeaderActionItem[] {
  return [
    {
      href: "/account",
      label: messages.actions.account,
      icon: <AccountIcon />,
    },
    {
      href: "/carrello",
      label: messages.actions.cart,
      icon: <BagIcon />,
      badge: cartCount,
    },
  ];
}

function HeaderActionLink({
  href,
  label,
  badge,
  className,
  onClick,
  children,
}: {
  href: string;
  label: string;
  badge?: string;
  className?: string;
  onClick?: () => void;
  children: React.JSX.Element;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      onClick={onClick}
      className={joinClasses(
        "group relative inline-flex items-center justify-center transition-colors duration-200",
        className
      )}
    >
      {children}
      {badge ? (
        <span className="absolute right-1.5 top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-secondary px-1 text-[0.625rem] font-semibold leading-none text-primary">
          {badge}
        </span>
      ) : null}
      <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-0.5 -translate-x-1/2 translate-y-0.5 whitespace-nowrap rounded-full bg-primary/82 px-2.5 py-1 font-label text-[0.65rem] font-semibold tracking-[0.08em] text-secondary opacity-0 shadow-[0_10px_24px_rgba(0,0,0,0.18)] transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
        {label}
      </span>
    </Link>
  );
}

function LanguageToggleButton({
  ariaLabel,
  labels,
  locale,
  onClick,
}: {
  ariaLabel: string;
  labels: {
    it: string;
    en: string;
  };
  locale: "it" | "en";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      className="inline-flex h-10 items-center justify-center gap-1 px-3 font-label text-[0.72rem] font-semibold tracking-[0.14em] transition-colors duration-200"
    >
      <span
        className={joinClasses(
          "transition-colors duration-200",
          locale === "it" ? "text-secondary" : "text-neutral"
        )}
      >
        {labels.it}
      </span>
      <span aria-hidden="true" className="opacity-45">
        /
      </span>
      <span
        className={joinClasses(
          "transition-colors duration-200",
          locale === "en" ? "text-secondary" : "text-neutral"
        )}
      >
        {labels.en}
      </span>
    </button>
  );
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
