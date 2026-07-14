import type { StaticImageData } from "next/image";

export type ScrollHeroSlide = {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
  topLines?: string[];
  contentPlacement?: "top-left" | "center" | "bottom-left" | "bottom-right";
  imageSrc: string | StaticImageData;
  imageAlt: string;
  imagePosition?: string;
  imageScale?: number;
};
