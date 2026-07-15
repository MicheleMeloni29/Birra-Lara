"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import Button from "@/components/ui/button";

const VIDEO_END_PROGRESS = 0.94;
const CONTENT_REVEAL_START = 0.975;

type ContactsSectionProps = {
  ariaLabel: string;
  sectionLabel: string;
  title: string;
  locationLabel: string;
  addressLines: string[];
  emailLabel: string;
  emailValue: string;
  phoneLabel: string;
  phoneValue: string;
  instagramLabel: string;
  facebookLabel: string;
  mapPosterSrc: string;
  mapPosterAlt: string;
  mapCardTitle: string;
  mapCardDescription: string;
  mapCtaHref: string;
  mapCtaLabel: string;
  instagramHref?: string;
  facebookHref?: string;
  mapVideoSrc?: string;
  className?: string;
};

export default function ContactsSection({
  ariaLabel,
  sectionLabel,
  title,
  locationLabel,
  addressLines,
  emailLabel,
  emailValue,
  phoneLabel,
  phoneValue,
  instagramLabel,
  facebookLabel,
  mapPosterSrc,
  mapPosterAlt,
  mapCardTitle,
  mapCardDescription,
  mapCtaHref,
  mapCtaLabel,
  instagramHref,
  facebookHref,
  mapVideoSrc,
  className,
}: ContactsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const durationRef = useRef(0);
  const targetTimeRef = useRef(0);
  const rafRef = useRef(0);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const emailHref = `mailto:${emailValue}`;
  const phoneHref = `tel:${phoneValue.replace(/\s+/g, "")}`;
  const videoProgress = clamp(scrollProgress / VIDEO_END_PROGRESS, 0, 1);
  const contentReveal = easeOutCubic(
    clamp(
      (scrollProgress - CONTENT_REVEAL_START) / (1 - CONTENT_REVEAL_START),
      0,
      1
    )
  );
  const veilOpacity = 0.34 + videoProgress * 0.18;

  useEffect(() => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    const handleLoadedMetadata = () => {
      durationRef.current = Number.isFinite(video.duration) ? video.duration : 0;
      video.pause();
      setIsVideoReady(durationRef.current > 0);
      targetTimeRef.current = 0;

      if (durationRef.current > 0) {
        video.currentTime = 0;
      }
    };

    if (video.readyState >= 1) {
      handleLoadedMetadata();
    }

    video.addEventListener("loadedmetadata", handleLoadedMetadata);

    return () => {
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
    };
  }, [mapVideoSrc]);

  useEffect(() => {
    const syncScroll = () => {
      const section = sectionRef.current;

      if (!section) {
        return;
      }

      const rect = section.getBoundingClientRect();
      const scrollRange = Math.max(section.offsetHeight - window.innerHeight, 1);
      const nextProgress = clamp(-rect.top / scrollRange, 0, 1);

      setScrollProgress((currentProgress) =>
        Math.abs(currentProgress - nextProgress) < 0.001
          ? currentProgress
          : nextProgress
      );

      if (durationRef.current <= 0) {
        return;
      }

      targetTimeRef.current =
        Math.max(durationRef.current - 0.01, 0) *
        clamp(nextProgress / VIDEO_END_PROGRESS, 0, 1);
    };

    const tick = () => {
      const video = videoRef.current;

      if (video && durationRef.current > 0) {
        const delta = targetTimeRef.current - video.currentTime;

        if (Math.abs(delta) > 0.001) {
          video.currentTime += delta * 0.14;
        } else if (video.currentTime !== targetTimeRef.current) {
          video.currentTime = targetTimeRef.current;
        }
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    syncScroll();
    rafRef.current = window.requestAnimationFrame(tick);
    window.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("resize", syncScroll);

    return () => {
      window.removeEventListener("scroll", syncScroll);
      window.removeEventListener("resize", syncScroll);

      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <section
      id="contacts"
      ref={sectionRef}
      aria-label={ariaLabel}
      className={joinClasses("relative bg-background text-primary", className)}
    >
      <div className="relative h-[300svh] min-h-[136rem] md:h-[280svh]">
        <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden bg-primary md:top-[5.5rem] md:h-[calc(100svh-5.5rem)]">
          <div className="absolute inset-0 overflow-hidden bg-primary">
            {mapVideoSrc ? (
              <video
                ref={videoRef}
                aria-hidden="true"
                muted
                playsInline
                preload="auto"
                poster={mapPosterSrc}
                className={joinClasses(
                  "h-full w-full object-cover transition-opacity duration-500",
                  isVideoReady ? "opacity-100" : "opacity-0"
                )}
                style={{
                  filter:
                    "grayscale(1) sepia(0.36) saturate(0.5) contrast(1.08) brightness(0.72) hue-rotate(338deg)",
                }}
              >
                <source src={mapVideoSrc} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            ) : null}

            <div
              className={joinClasses(
                "absolute inset-0 transition-opacity duration-500",
                isVideoReady && mapVideoSrc ? "opacity-0" : "opacity-100"
              )}
            >
              <Image
                src={mapPosterSrc}
                alt={mapPosterAlt}
                fill
                sizes="100vw"
                className="object-cover"
              />
            </div>

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(197,160,89,0.24),transparent_28%),radial-gradient(circle_at_84%_22%,rgba(13,34,38,0.34),transparent_34%),linear-gradient(180deg,rgba(13,8,4,0.24)_0%,rgba(13,8,4,0.52)_100%)] mix-blend-multiply"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-primary transition-opacity duration-300"
              style={{ opacity: veilOpacity }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-background/20 to-transparent"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-primary/85 to-transparent"
            />
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10">
            <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 md:px-8 lg:px-12 lg:pb-8">
              <div
                className="pointer-events-auto transition-[opacity,transform] duration-500"
                style={{
                  opacity: contentReveal,
                  transform: `translateY(${(1 - contentReveal) * 56}px) scale(${0.96 + contentReveal * 0.04})`,
                }}
              >
                <div className="grid gap-8 p-5 sm:p-6 md:gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:p-8">
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="h-px w-10 bg-secondary/80"
                        />
                        <span className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-neutral/76">
                          {sectionLabel}
                        </span>
                      </div>

                      <h2 className="max-w-[10ch] text-[2.2rem] font-semibold leading-[0.94] tracking-[-0.05em] text-neutral [text-shadow:0_12px_30px_rgba(0,0,0,0.42)] sm:text-[2.8rem] lg:text-[3.35rem]">
                        {title}
                      </h2>
                    </div>

                    <div className="space-y-6">
                      <ContactDetail
                        icon={<PinIcon />}
                        label={locationLabel}
                        content={
                          <address className="space-y-1 not-italic text-[0.98rem] leading-7 text-neutral/82 [text-shadow:0_8px_22px_rgba(0,0,0,0.36)]">
                            {addressLines.map((line) => (
                              <p key={line}>{line}</p>
                            ))}
                          </address>
                        }
                      />

                      <ContactDetail
                        icon={<MailIcon />}
                        label={emailLabel}
                        content={
                          <Link
                            href={emailHref}
                            className="text-[0.98rem] leading-7 text-neutral/82 [text-shadow:0_8px_22px_rgba(0,0,0,0.36)] transition-colors duration-200 hover:text-secondary"
                          >
                            {emailValue}
                          </Link>
                        }
                      />

                      <ContactDetail
                        icon={<PhoneIcon />}
                        label={phoneLabel}
                        content={
                          <Link
                            href={phoneHref}
                            className="text-[0.98rem] leading-7 text-neutral/82 [text-shadow:0_8px_22px_rgba(0,0,0,0.36)] transition-colors duration-200 hover:text-secondary"
                          >
                            {phoneValue}
                          </Link>
                        }
                      />
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <SocialLink
                        href={instagramHref}
                        label={instagramLabel}
                        icon={<InstagramIcon />}
                      />
                      <SocialLink
                        href={facebookHref}
                        label={facebookLabel}
                        icon={<FacebookIcon />}
                      />
                    </div>
                  </div>

                  <div className="flex h-full flex-col justify-end">
                    <div className="border border-neutral/14 bg-background/28 p-5 shadow-[0_18px_35px_rgba(0,0,0,0.14)] backdrop-blur-[2px] sm:p-6">
                      <div className="space-y-3">
                        <h3 className="text-[1.55rem] font-semibold leading-tight tracking-[-0.04em] text-neutral [text-shadow:0_10px_28px_rgba(0,0,0,0.4)]">
                          {mapCardTitle}
                        </h3>

                        <p className="max-w-[28ch] text-[0.96rem] leading-7 text-neutral/80 [text-shadow:0_8px_22px_rgba(0,0,0,0.34)]">
                          {mapCardDescription}
                        </p>

                        <Button
                          href={mapCtaHref}
                          className="rounded-none border-0 px-0 py-0 text-[0.68rem] uppercase tracking-[0.18em] text-secondary hover:translate-y-0 hover:border-transparent hover:bg-transparent hover:text-primary focus-visible:outline-offset-2"
                          trailingIcon={<ArrowRightIcon />}
                        >
                          {mapCtaLabel}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactDetail({
  icon,
  label,
  content,
}: {
  icon: React.JSX.Element;
  label: string;
  content: React.JSX.Element;
}) {
  return (
    <div className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-4 gap-y-2">
      <span
        aria-hidden="true"
        className="mt-1 inline-flex h-5 w-5 items-center justify-center text-secondary"
      >
        {icon}
      </span>

      <div className="space-y-1">
        <p className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-secondary">
          {label}
        </p>
        {content}
      </div>
    </div>
  );
}

function SocialLink({
  href,
  label,
  icon,
}: {
  href?: string;
  label: string;
  icon: React.JSX.Element;
}) {
  const className =
    "inline-flex h-14 w-14 items-center justify-center rounded-[1.15rem] border border-neutral/18 bg-background/12 text-neutral shadow-[0_10px_26px_rgba(45,27,13,0.05)] backdrop-blur-[2px] transition-all duration-200";

  if (!href) {
    return (
      <span
        aria-label={label}
        className={`${className} cursor-default opacity-70`}
      >
        {icon}
      </span>
    );
  }

  return (
    <Link
      href={href}
      aria-label={label}
      className={`${className} hover:-translate-y-0.5 hover:border-secondary hover:text-secondary`}
    >
      {icon}
    </Link>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-[0.875rem] w-[0.875rem]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h12.5" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-[1.125rem] w-[1.125rem]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 21s6-5.45 6-11a6 6 0 1 0-12 0c0 5.55 6 11 6 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-[1.125rem] w-[1.125rem]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 7.5h16v9H4z" />
      <path d="m5 8 7 6 7-6" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-[1.125rem] w-[1.125rem]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6.8 4.5h2.8l1.2 3.5-1.75 1.6a14.6 14.6 0 0 0 5.35 5.35L16 13.2l3.5 1.2v2.8a1.5 1.5 0 0 1-1.62 1.5 15.88 15.88 0 0 1-12.58-12.58A1.5 1.5 0 0 1 6.8 4.5Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3.75" y="3.75" width="16.5" height="16.5" rx="4.25" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="17.15" cy="6.85" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="currentColor"
    >
      <path d="M13.28 20.25v-6.57h2.21l.33-2.56h-2.54V9.48c0-.74.2-1.24 1.26-1.24h1.35V5.95a18.53 18.53 0 0 0-1.96-.1c-1.94 0-3.27 1.18-3.27 3.36v1.91H8.45v2.56h2.21v6.57h2.62Z" />
    </svg>
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function easeOutCubic(value: number) {
  return 1 - (1 - value) ** 3;
}

function joinClasses(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
