"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

import ScrollHeroBackgrounds from "./scroll-hero-backgrounds";
import ScrollHeroCopy from "./scroll-hero-copy";
import ScrollHeroMeta from "./scroll-hero-meta";
import ScrollHeroTrack from "./scroll-hero-track";
import type { ScrollHeroSlide } from "./scroll-hero.types";

type ScrollHeroProps = {
  slides: ScrollHeroSlide[];
  className?: string;
};

export type { ScrollHeroSlide } from "./scroll-hero.types";

export default function ScrollHero({ slides, className }: ScrollHeroProps) {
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
      aria-label="Hero introduttiva"
    >
      <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden md:top-[5.5rem] md:h-[calc(100svh-5.5rem)]">
        <ScrollHeroBackgrounds slides={slides} activeIndex={activeIndex} />

        <div className="absolute inset-0 bg-gradient-to-b from-tertiary/18 via-primary/42 to-primary/82" />

        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-primary/20 to-transparent" />

        <div className="relative z-10 flex h-full flex-col justify-between px-4 py-5 sm:px-6 md:px-8 md:py-9 lg:px-12">
          <div>
            <ScrollHeroMeta lines={activeSlide.topLines ?? [activeSlide.eyebrow]} />
          </div>

          <div
            className={joinClasses(
              "pb-3 sm:pb-4",
              getContentPlacementClassName(activeSlide.contentPlacement)
            )}
          >
            <ScrollHeroCopy key={activeSlide.id} slide={activeSlide} />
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
    case "middle-left":
      return "self-start md:pb-[20svh]";
    case "bottom-right":
      return "self-start md:ml-auto md:max-w-3xl md:text-right";
    case "bottom-left":
    default:
      return "self-start max-w-4xl";
  }
}
