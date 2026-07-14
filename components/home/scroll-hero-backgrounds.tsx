import Image from "next/image";

import type { ScrollHeroSlide } from "./scroll-hero.types";

type ScrollHeroBackgroundsProps = {
  slides: ScrollHeroSlide[];
  activeIndex: number;
};

export default function ScrollHeroBackgrounds({
  slides,
  activeIndex,
}: ScrollHeroBackgroundsProps) {
  return (
    <div className="absolute inset-0">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          aria-hidden="true"
          className={`absolute inset-0 transition-all duration-[1400ms] ease-out ${
            activeIndex === index
              ? "scale-100 opacity-100"
              : "scale-105 opacity-0"
          }`}
        >
          <Image
            src={slide.imageSrc}
            alt={slide.imageAlt}
            fill
            preload={index === 0}
            sizes="100vw"
            className="object-cover"
            style={{
              objectPosition: slide.imagePosition ?? "center",
              transform: `scale(${slide.imageScale ?? 1})`,
            }}
          />
        </div>
      ))}
    </div>
  );
}
