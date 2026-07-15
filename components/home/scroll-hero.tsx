"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

import ScrollHeroBackgrounds from "./scroll-hero-backgrounds";
import ScrollHeroCopy from "./scroll-hero-copy";
import ScrollHeroMeta from "./scroll-hero-meta";
import ScrollHeroTrack from "./scroll-hero-track";
import type { ScrollHeroSlide } from "./scroll-hero.types";

type ScrollHeroProps = {
  ariaLabel: string;
  slides: ScrollHeroSlide[];
  className?: string;
};

export type { ScrollHeroSlide } from "./scroll-hero.types";

export default function ScrollHero({
  ariaLabel,
  slides,
  className,
}: ScrollHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const updateActiveIndex = useEffectEvent(() => {
    if (slides.length === 0) {
      setActiveIndex(0);
      return;
    }

    const section = sectionRef.current;

    if (!section) {
      return;
    }

    const slideStepElement = section.querySelector<HTMLElement>("[data-hero-step]");

    if (!slideStepElement) {
      return;
    }

    const slideStepHeight = slideStepElement.offsetHeight;
    const relativeScroll = clamp(
      -section.getBoundingClientRect().top,
      0,
      slideStepHeight * (slides.length - 1)
    );
    const nextIndex = Math.min(
      slides.length - 1,
      Math.round(relativeScroll / Math.max(slideStepHeight, 1))
    );

    setActiveIndex((currentIndex) =>
      currentIndex === nextIndex ? currentIndex : nextIndex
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
        updateActiveIndex();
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
  }, [slides.length]);

  if (slides.length === 0) {
    return null;
  }

  const activeSlide = slides[activeIndex];

  return (
    <section
      ref={sectionRef}
      className={joinClasses("relative", className)}
      aria-label={ariaLabel}
    >
      <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden md:top-[5.5rem] md:h-[calc(100svh-5.5rem)]">
        <ScrollHeroBackgrounds slides={slides} activeIndex={activeIndex} />

        <div className="absolute inset-0 bg-gradient-to-b from-tertiary/18 via-primary/42 to-primary/82" />

        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-primary/20 to-transparent" />

        <div className="relative z-10 flex h-full flex-col px-4 py-5 sm:px-6 md:px-8 md:py-9 lg:px-12">
          <div
            className={joinClasses(
              "flex w-full flex-1",
              getContentAreaClassName(activeSlide.contentPlacement)
            )}
          >
            <div
              className={joinClasses(
                "w-full",
                getContentPlacementClassName(activeSlide.contentPlacement)
              )}
            >
              <div className="space-y-5 sm:space-y-6">
                <ScrollHeroMeta
                  alignment={getMetaAlignment(activeSlide.contentPlacement)}
                  lines={activeSlide.topLines ?? [activeSlide.eyebrow]}
                />
                <ScrollHeroCopy key={activeSlide.id} slide={activeSlide} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <ScrollHeroTrack slides={slides} />
    </section>
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function joinClasses(...classes: Array<string | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function getContentPlacementClassName(
  placement: ScrollHeroSlide["contentPlacement"]
) {
  switch (placement) {
    case "top-left":
      return "max-w-4xl pt-1 sm:pt-2";
    case "center":
      return "self-center mx-auto text-center";
    case "bottom-right":
      return "ml-auto max-w-3xl pb-3 text-right sm:pb-4";
    case "bottom-left":
    default:
      return "self-start max-w-4xl pb-3 sm:pb-4";
  }
}

function getContentAreaClassName(
  placement: ScrollHeroSlide["contentPlacement"]
) {
  switch (placement) {
    case "top-left":
      return "items-start";
    case "center":
      return "items-center justify-center";
    case "bottom-right":
      return "items-end";
    case "bottom-left":
    default:
      return "items-end";
  }
}

function getMetaAlignment(
  placement: ScrollHeroSlide["contentPlacement"]
) {
  switch (placement) {
    case "center":
      return "center";
    case "bottom-right":
      return "end";
    case "top-left":
    case "bottom-left":
    default:
      return "start";
  }
}
