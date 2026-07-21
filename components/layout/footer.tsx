"use client";

import Link from "next/link";

import { useI18n } from "@/lib/i18n";

const legalLinks = [
  { href: "/privacy-policy", key: "privacyPolicy" },
  { href: "/terms-of-service", key: "termsOfService" },
  { href: "/cookie-policy", key: "cookiePolicy" },
] as const;

export default function Footer() {
  const { messages } = useI18n();
  const footerMessages = messages.footer;

  return (
    <footer className="bg-primary text-neutral">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-6 py-14 text-center sm:px-8 sm:py-16 md:px-10 md:py-20">
        <Link
          href="/"
          className="font-display text-[1.9rem] font-semibold tracking-[-0.04em] text-neutral transition-colors duration-200 hover:text-secondary sm:text-[2.15rem]"
        >
          {footerMessages.brand}
        </Link>

        <nav
          aria-label={footerMessages.aria.legalNavigation}
          className="mt-8 flex flex-col items-center gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-10 sm:gap-y-3"
        >
          {legalLinks.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="font-label text-[0.78rem] font-semibold tracking-[0.08em] text-neutral/64 transition-colors duration-200 hover:text-secondary sm:text-[0.82rem]"
            >
              {footerMessages.links[item.key]}
            </Link>
          ))}
        </nav>

        <div className="mt-8 flex max-w-[42rem] flex-wrap items-center justify-center gap-x-2 gap-y-1.5 text-[0.92rem] leading-6 font-medium text-neutral/66 sm:mt-10 sm:text-[1.02rem] sm:leading-8">
          {footerMessages.legalChunks.map((chunk) => (
            <span key={chunk} className="whitespace-nowrap">
              {chunk}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
