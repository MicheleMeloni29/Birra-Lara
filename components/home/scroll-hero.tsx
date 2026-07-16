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

  const moveToSlide = useEffectEvent((nextIndex: number) => {
    const section = sectionRef.current;

    if (!section || slides.length === 0) {
      return;
    }

    const slideStepElement =
      section.querySelector<HTMLElement>("[data-hero-step]");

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

  const moveOutOfHero = useEffectEvent((direction: 1 | -1) => {
    const section = sectionRef.current;

    if (!section) {
      return;
    }

    const stickyTopOffset = window.innerWidth >= 768 ? 88 : 64;
    const sectionTop = window.scrollY + section.getBoundingClientRect().top;
    const exitTop =
      direction > 0
        ? sectionTop + section.offsetHeight - window.innerHeight + stickyTopOffset + 2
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
    const isHeroActive =
      sectionRect.top <= stickyTopOffset && sectionRect.bottom >= window.innerHeight;

    if (!isHeroActive) {
      return false;
    }

    if (isTransitioningRef.current) {
      return true;
    }

    const currentIndex = activeIndexRef.current;
    const nextIndex = clamp(currentIndex + direction, 0, slides.length - 1);

    if (nextIndex === currentIndex) {
      moveOutOfHero(direction);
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
      const isHeroActive =
        sectionRect.top <= stickyTopOffset && sectionRect.bottom >= window.innerHeight;

      if (!isHeroActive) {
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
