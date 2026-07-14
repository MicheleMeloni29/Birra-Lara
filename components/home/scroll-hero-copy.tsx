import type { ScrollHeroSlide } from "./scroll-hero.types";

type ScrollHeroCopyProps = {
  slide: ScrollHeroSlide;
};

export default function ScrollHeroCopy({ slide }: ScrollHeroCopyProps) {
  return (
    <article className="max-w-3xl text-neutral">
      <div className="space-y-4 sm:space-y-5">
        <h1 className="max-w-[14ch] text-[2.35rem] leading-[0.96] font-semibold tracking-[-0.05em] text-neutral sm:text-[3rem] md:text-[3.9rem] lg:text-[4.9rem]">
          {slide.title}
        </h1>

        {slide.description ? (
          <p className="max-w-[38ch] text-sm leading-6 text-neutral/82 sm:text-base sm:leading-7 md:text-lg">
            {slide.description}
          </p>
        ) : null}
      </div>
    </article>
  );
}
