export type ScrollHeroSlide = {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
  topLines?: string[];
  contentPlacement?: "bottom-left" | "middle-left" | "bottom-right";
  imageSrc: string;
  imageAlt: string;
  imagePosition?: string;
};
