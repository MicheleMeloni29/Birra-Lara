"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";

import Button from "@/components/ui/button";

export type ProductCarouselItem = {
  id: string;
  name: string;
  style: string;
  format: string;
  abv: string;
  description: string;
  imageSrc: string | StaticImageData;
  imageAlt: string;
  imagePosition?: string;
  imageScale?: number;
};

type ProductsCarouselProps = {
  sectionAriaLabel: string;
  carouselAriaLabel: string;
  eyebrow?: string;
  title: string;
  items: ProductCarouselItem[];
  previousLabel: string;
  nextLabel: string;
  expandLabel: string;
  collapseLabel: string;
  ctaHref: string;
  ctaLabel: string;
  className?: string;
};

export default function ProductsCarousel({
  sectionAriaLabel,
  carouselAriaLabel,
  eyebrow = "Collezione Artigianale",
  title,
  items,
  previousLabel,
  nextLabel,
  expandLabel,
  collapseLabel,
  ctaHref,
  ctaLabel,
  className,
}: ProductsCarouselProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
  const repeatCount = 15;
  const startCopyIndex = Math.floor(repeatCount / 2);
  const loopedItems = Array.from({ length: repeatCount }, (_, copyIndex) =>
    items.map((item) => ({
      ...item,
      loopKey: `${item.id}-${copyIndex}`,
    }))
  ).flat();

  useEffect(() => {
    const viewport = viewportRef.current;

    if (!viewport || items.length === 0) {
      return;
    }

    const setInitialPosition = () => {
      viewport.scrollLeft = getCardStep(viewport) * items.length * startCopyIndex;
    };

    setInitialPosition();
    window.addEventListener("resize", setInitialPosition);

    return () => {
      window.removeEventListener("resize", setInitialPosition);
    };
  }, [items.length, startCopyIndex]);

  if (items.length === 0) {
    return null;
  }

  const hasMultipleItems = items.length > 1;

  return (
    <section
      aria-label={sectionAriaLabel}
      className={joinClasses(
        "relative overflow-hidden bg-secondary/20",
        className
      )}
    >
      <div className="absolute inset-0" />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 md:px-8 lg:px-12 lg:py-24">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-10 bg-secondary/80" />
              <span className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary/68">
                {eyebrow}
              </span>
            </div>

            <h2 className="max-w-[12ch] text-[2.4rem] font-semibold leading-[0.94] tracking-[-0.05em] text-primary sm:text-[3rem] md:text-[3.5rem]">
              {title}
            </h2>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <CarouselButton
              label={previousLabel}
              direction="previous"
              disabled={!hasMultipleItems}
              onClick={() => scrollCarouselByStep(viewportRef.current, -1)}
            />
            <CarouselButton
              label={nextLabel}
              direction="next"
              disabled={!hasMultipleItems}
              onClick={() => scrollCarouselByStep(viewportRef.current, 1)}
            />
          </div>
        </div>

        <div
          ref={viewportRef}
          role="list"
          aria-label={carouselAriaLabel}
          className="mt-10 flex gap-5 overflow-x-auto pb-4 scroll-smooth snap-x snap-mandatory md:gap-6"
          style={{
            scrollPaddingInline: "1rem",
            WebkitOverflowScrolling: "touch",
            overscrollBehaviorX: "contain",
          }}
        >
          {loopedItems.map((item) => (
            <article
              key={item.loopKey}
              role="listitem"
              data-product-card
              className="flex w-[86%] min-h-[34rem] flex-none snap-start flex-col bg-transparent sm:w-[68%] md:w-[47%] lg:w-[31.6%]"
            >
              <div className="relative overflow-hidden  bg-neutral/88 p-5 shadow-[0_24px_60px_rgba(45,27,13,0.08)] sm:p-6">
                <div className="absolute inset-x-0 top-0 h-px " />
                <div className="relative aspect-[5/4] overflow-hidden">
                  <div className="absolute inset-0" />
                  <div
                    className="relative h-full w-full"
                    style={{
                      transform: `scale(${item.imageScale ?? 1})`,
                    }}
                  >
                    <Image
                      src={item.imageSrc}
                      alt={item.imageAlt}
                      fill
                      sizes="(min-width: 1024px) 28vw, (min-width: 768px) 44vw, (min-width: 640px) 62vw, 84vw"
                      className="object-contain"
                      style={{
                        objectPosition: item.imagePosition ?? "center",
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-3 px-1 pb-2 pt-6 text-left">
                <h3 className="text-[1.85rem] font-semibold tracking-[-0.04em] text-primary">
                  {item.name}
                </h3>

                <p className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                  {item.style}
                </p>

                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-primary/65">
                  {item.format} / {item.abv}
                </p>

                <div className="flex min-h-[6.75rem] flex-1 flex-col">
                  <p
                    className={joinClasses(
                      "max-w-[32ch] text-sm leading-7 text-primary/76 sm:text-[0.96rem]",
                      expandedItems[item.id]
                        ? "block"
                        : "overflow-hidden [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2]"
                    )}
                  >
                    {item.description}
                  </p>

                  {shouldShowDescriptionToggle(item.description) ? (
                    <button
                      type="button"
                      aria-expanded={expandedItems[item.id] === true}
                      onClick={() =>
                        setExpandedItems((currentState) => ({
                          ...currentState,
                          [item.id]: !currentState[item.id],
                        }))
                      }
                      className="mt-3 inline-flex w-fit items-center text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-primary/68 transition-colors duration-200 hover:text-primary"
                    >
                      {expandedItems[item.id] ? collapseLabel : expandLabel}
                    </button>
                  ) : (
                    <div aria-hidden="true" className="mt-3 h-[1.05rem]" />
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 flex justify-start md:mt-10">
          <Button
            href={ctaHref}
            className="border-primary bg-primary text-[rgba(197,160,89,0.2)] hover:border-primary hover:bg-transparent hover:text-primary"
            trailingIcon={<CtaArrowRightIcon />}
          >
            {ctaLabel}
          </Button>
        </div>
      </div>
    </section>
  );
}

type CarouselButtonProps = {
  label: string;
  direction: "previous" | "next";
  disabled: boolean;
  onClick: () => void;
};

function CarouselButton({
  label,
  direction,
  disabled,
  onClick,
}: CarouselButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={joinClasses(
        "inline-flex h-11 w-11 items-center justify-center border border-primary/16 bg-neutral/72 text-primary transition-all duration-200",
        disabled
          ? "cursor-not-allowed opacity-35"
          : "hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-neutral"
      )}
    >
      {direction === "previous" ? <ArrowLeftIcon /> : <ArrowRightIcon />}
    </button>
  );
}

function ArrowLeftIcon() {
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
      <path d="M19 12H6.5" />
      <path d="m11 17-5-5 5-5" />
    </svg>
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
      <path d="m13 7 5 5-5 5" />
    </svg>
  );
}

function CtaArrowRightIcon() {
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

function scrollCarouselByStep(
  viewport: HTMLDivElement | null,
  direction: -1 | 1
) {
  if (!viewport) {
    return;
  }

  viewport.scrollBy({
    left: getCardStep(viewport) * direction,
    behavior: "smooth",
  });
}

function getCardStep(viewport: HTMLDivElement) {
  const firstCard = viewport.querySelector<HTMLElement>("[data-product-card]");
  const fallbackWidth = viewport.clientWidth * 0.88;

  if (!firstCard) {
    return fallbackWidth;
  }

  return firstCard.offsetWidth + getGap(viewport);
}

function getGap(element: HTMLElement) {
  const styles = window.getComputedStyle(element);
  const gapValue =
    styles.columnGap !== "normal" ? styles.columnGap : styles.gap;
  const gap = Number.parseFloat(gapValue);

  return Number.isFinite(gap) ? gap : 0;
}

function shouldShowDescriptionToggle(description: string) {
  return description.length > 155;
}

function joinClasses(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
