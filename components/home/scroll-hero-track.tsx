import type { ScrollHeroSlide } from "./scroll-hero.types";

type ScrollHeroTrackProps = {
  slides: ScrollHeroSlide[];
};

export default function ScrollHeroTrack({ slides }: ScrollHeroTrackProps) {
  return (
    <div aria-hidden="true" className="relative z-0">
      {slides.map((slide) => (
        <div
          key={slide.id}
          data-hero-step
          className="h-[115svh] sm:h-[108svh] md:h-[100svh]"
        />
      ))}
    </div>
  );
}
