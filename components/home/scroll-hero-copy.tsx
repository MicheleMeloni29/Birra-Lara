import type { ScrollHeroSlide } from "./scroll-hero.types";

type ScrollHeroCopyProps = {
  slide: ScrollHeroSlide;
};

export default function ScrollHeroCopy({ slide }: ScrollHeroCopyProps) {
  return (
    <article
      className={`text-neutral ${
        slide.contentPlacement === "center"
          ? "mx-auto max-w-3xl text-center"
          : slide.contentPlacement === "bottom-right"
            ? "ml-auto max-w-3xl text-right"
          : "max-w-3xl"
      }`}
    >
      <div className="space-y-4 sm:space-y-5">
        <h1
          className={`text-[2.35rem] leading-[0.96] font-semibold tracking-[-0.05em] text-neutral sm:text-[3rem] md:text-[3.9rem] lg:text-[4.9rem] ${
            slide.contentPlacement === "center"
              ? "mx-auto max-w-[14ch]"
              : slide.contentPlacement === "bottom-right"
                ? "ml-auto max-w-[13ch]"
              : "max-w-[14ch]"
          }`}
        >
          {slide.title}
        </h1>

        {slide.description ? (
          <p
            className={`text-sm leading-6 text-neutral/82 sm:text-base sm:leading-7 md:text-lg ${
              slide.contentPlacement === "center"
                ? "mx-auto max-w-[38ch]"
                : slide.contentPlacement === "bottom-right"
                  ? "ml-auto max-w-[34ch]"
                : "max-w-[38ch]"
            }`}
          >
            {slide.description}
          </p>
        ) : null}
      </div>
    </article>
  );
}
