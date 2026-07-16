"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import Button from "@/components/ui/button";

export type BreweryIntroSlide = {
  id: string;
  eyebrow: string;
  description: string;
  imageSrc: string | StaticImageData;
  imageAlt: string;
  imagePosition?: string;
  imageScale?: number;
};

type BreweryIntroProps = {
  ariaLabel: string;
  sectionLabel: string;
  slides: BreweryIntroSlide[];
  ctaHref: string;
  ctaLabel: string;
  className?: string;
};

export default function BreweryIntro({
  ariaLabel,
  sectionLabel,
  slides,
  ctaHref,
  ctaLabel,
  className,
}: BreweryIntroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const activeIndexRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);
  const transitionTimeoutRef = useRef<number | null>(null);
  const wheelGestureLockedRef = useRef(false);
  const wheelGestureTimeoutRef = useRef<number | null>(null);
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

    const slideStepElement =
      section.querySelector<HTMLElement>("[data-brewery-step]");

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

  const moveToSlide = useEffectEvent((nextIndex: number) => {
    const section = sectionRef.current;

    if (!section || slides.length === 0) {
      return;
    }

    const slideStepElement =
      section.querySelector<HTMLElement>("[data-brewery-step]");

    if (!slideStepElement) {
      return;
    }

    const boundedIndex = clamp(nextIndex, 0, slides.length - 1);
    const targetTop =
      window.scrollY +
      section.getBoundingClientRect().top +
      slideStepElement.offsetHeight * boundedIndex;

    if (transitionTimeoutRef.current) {
      window.clearTimeout(transitionTimeoutRef.current);
    }

    isTransitioningRef.current = true;
    setActiveIndex(boundedIndex);

    window.scrollTo({
      top: targetTop,
      behavior: "smooth",
    });

    transitionTimeoutRef.current = window.setTimeout(() => {
      isTransitioningRef.current = false;
      transitionTimeoutRef.current = null;
      updateActiveIndex();
    }, 700);
  });

  const moveOutOfSection = useEffectEvent((direction: 1 | -1) => {
    const section = sectionRef.current;

    if (!section) {
      return;
    }

    const stickyTopOffset = window.innerWidth >= 768 ? 88 : 64;
    const sectionTop = window.scrollY + section.getBoundingClientRect().top;
    const exitTop =
      direction > 0
        ? sectionTop +
          section.offsetHeight -
          window.innerHeight +
          stickyTopOffset +
          2
        : Math.max(sectionTop - stickyTopOffset - 2, 0);

    if (transitionTimeoutRef.current) {
      window.clearTimeout(transitionTimeoutRef.current);
    }

    isTransitioningRef.current = true;

    window.scrollTo({
      top: exitTop,
      behavior: "smooth",
    });

    transitionTimeoutRef.current = window.setTimeout(() => {
      isTransitioningRef.current = false;
      transitionTimeoutRef.current = null;
      updateActiveIndex();
    }, 700);
  });

  const stepSlide = useEffectEvent((direction: 1 | -1) => {
    if (slides.length === 0) {
      return false;
    }

    const section = sectionRef.current;

    if (!section) {
      return false;
    }

    const stickyTopOffset = window.innerWidth >= 768 ? 88 : 64;
    const sectionRect = section.getBoundingClientRect();
    const isSectionActive =
      sectionRect.top <= stickyTopOffset && sectionRect.bottom >= window.innerHeight;

    if (!isSectionActive) {
      return false;
    }

    if (isTransitioningRef.current) {
      return true;
    }

    const currentIndex = activeIndexRef.current;
    const nextIndex = clamp(currentIndex + direction, 0, slides.length - 1);

    if (nextIndex === currentIndex) {
      moveOutOfSection(direction);
      return true;
    }

    moveToSlide(nextIndex);
    return true;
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
      if (transitionTimeoutRef.current) {
        window.clearTimeout(transitionTimeoutRef.current);
      }

      if (wheelGestureTimeoutRef.current) {
        window.clearTimeout(wheelGestureTimeoutRef.current);
      }

      if (frame) {
        window.cancelAnimationFrame(frame);
      }

      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, [slides.length]);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    const handleWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) < 2) {
        return;
      }

      const section = sectionRef.current;

      if (!section) {
        return;
      }

      const stickyTopOffset = window.innerWidth >= 768 ? 88 : 64;
      const sectionRect = section.getBoundingClientRect();
      const isSectionActive =
        sectionRect.top <= stickyTopOffset &&
        sectionRect.bottom >= window.innerHeight;

      if (!isSectionActive) {
        return;
      }

      event.preventDefault();

      if (wheelGestureTimeoutRef.current) {
        window.clearTimeout(wheelGestureTimeoutRef.current);
      }

      wheelGestureTimeoutRef.current = window.setTimeout(() => {
        wheelGestureLockedRef.current = false;
        wheelGestureTimeoutRef.current = null;
      }, 180);

      if (wheelGestureLockedRef.current) {
        return;
      }

      wheelGestureLockedRef.current = true;

      const direction: 1 | -1 = event.deltaY > 0 ? 1 : -1;

      stepSlide(direction);
    };

    const handleTouchStart = (event: TouchEvent) => {
      touchStartYRef.current = event.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (event: TouchEvent) => {
      const startY = touchStartYRef.current;
      const currentY = event.touches[0]?.clientY;

      if (startY === null || currentY === undefined) {
        return;
      }

      const deltaY = startY - currentY;

      if (Math.abs(deltaY) < 28) {
        return;
      }

      const direction: 1 | -1 = deltaY > 0 ? 1 : -1;

      if (stepSlide(direction)) {
        event.preventDefault();
        touchStartYRef.current = null;
      }
    };

    const resetTouch = () => {
      touchStartYRef.current = null;
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", resetTouch);
    window.addEventListener("touchcancel", resetTouch);

    return () => {
      if (wheelGestureTimeoutRef.current) {
        window.clearTimeout(wheelGestureTimeoutRef.current);
      }

      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", resetTouch);
      window.removeEventListener("touchcancel", resetTouch);
    };
  }, [slides.length]);

  if (slides.length === 0) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      aria-label={ariaLabel}
      className={joinClasses("relative bg-neutral text-primary", className)}
    >
      <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden border-y border-primary/8 bg-neutral md:top-[5.5rem] md:h-[calc(100svh-5.5rem)]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(197,160,89,0.16),_transparent_36%),radial-gradient(circle_at_bottom_right,_rgba(13,34,38,0.1),_transparent_30%)]" />
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-secondary/10 to-transparent" />
        <div className="absolute left-[7%] top-[14%] h-28 w-28 rounded-full border border-secondary/20 bg-secondary/8 blur-2xl sm:h-36 sm:w-36" />
        <div className="absolute bottom-[14%] right-[10%] h-32 w-32 rounded-full border border-primary/8 bg-primary/[0.035] blur-3xl sm:h-40 sm:w-40" />

        <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col px-4 py-6 sm:px-6 sm:py-7 md:px-8 md:py-8 lg:px-12">
          <div className="mb-5 flex items-center justify-between gap-4 sm:mb-6">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-10 bg-secondary/70" />
              <span className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary/68">
                {sectionLabel}
              </span>
            </div>

            <div className="hidden items-center gap-2 md:flex">
              {slides.map((slide, index) => (
                <span
                  key={slide.id}
                  aria-hidden="true"
                  className={joinClasses(
                    "h-1.5 rounded-full transition-all duration-500 ease-out",
                    activeIndex === index
                      ? "w-10 bg-secondary"
                      : "w-3 bg-primary/18"
                  )}
                />
              ))}
            </div>
          </div>

          <div className="grid flex-1 grid-rows-[minmax(0,0.95fr)_minmax(0,1.05fr)] gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:grid-rows-1 md:items-center md:gap-10 lg:gap-14">
            <div className="relative order-2 min-h-[19.5rem] md:order-1 md:min-h-[24rem]">
              {slides.map((slide, index) => (
                <article
                  key={slide.id}
                  aria-hidden={activeIndex !== index}
                  className={joinClasses(
                    "absolute inset-0 flex flex-col justify-center transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    getSceneMotionClassName(index, activeIndex)
                  )}
                >
                  <div className="space-y-5">
                    <div className="space-y-3">
                      <span className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-secondary">
                        {slide.eyebrow}
                      </span>
                    </div>

                    <p className="max-w-[46ch] text-[0.98rem] leading-7 text-primary/78 sm:text-[1.04rem] sm:leading-8 md:text-[1.08rem]">
                      {slide.description}
                    </p>

                    <div className="flex items-center pt-2">
                      <Button
                        href={ctaHref}
                        trailingIcon={<ArrowRightIcon />}
                      >
                        {ctaLabel}
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="relative order-1 h-[17rem] sm:h-[21rem] md:order-2 md:h-[28rem]">
              <div className="relative h-full w-full">
                {slides.map((slide, index) => (
                  <div
                    key={slide.id}
                    aria-hidden={activeIndex !== index}
                    className={joinClasses(
                      "absolute inset-0 transition-all duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                      getImageMotionClassName(index, activeIndex)
                    )}
                  >
                    <Image
                      src={slide.imageSrc}
                      alt={slide.imageAlt}
                      fill
                      preload={index === 0}
                      sizes="(min-width: 1024px) 40vw, (min-width: 768px) 46vw, 88vw"
                      className="object-contain"
                      style={{
                        objectPosition: slide.imagePosition ?? "center",
                        transform: `scale(${slide.imageScale ?? 1})`,
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="relative z-0">
        {slides.map((slide) => (
          <div
            key={slide.id}
            data-brewery-step
            className="h-[115svh] sm:h-[108svh] md:h-[96svh]"
          />
        ))}
      </div>
    </section>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4"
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

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function joinClasses(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function getSceneMotionClassName(index: number, activeIndex: number) {
  if (index === activeIndex) {
    return "translate-y-0 opacity-100 blur-0";
  }

  return index < activeIndex
    ? "-translate-y-6 opacity-0 blur-sm"
    : "translate-y-6 opacity-0 blur-sm";
}

function getImageMotionClassName(index: number, activeIndex: number) {
  if (index === activeIndex) {
    return "z-20 translate-y-0 scale-100 opacity-100";
  }

  return index < activeIndex
    ? "z-10 -translate-y-4 scale-[0.985] opacity-0"
    : "z-0 translate-y-4 scale-[1.03] opacity-0";
}
