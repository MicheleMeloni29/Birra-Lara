import Header from "@/components/layout/header";
import ScrollHero, { type ScrollHeroSlide } from "@/components/home/scroll-hero";

const heroSlides: ScrollHeroSlide[] = [
  {
    id: "origini",
    eyebrow: "Dal 1999",
    title: "Birra Lara, birra agricola vera dal 1999.",
    topLines: ["Birra agricola", "Dal 1999"],
    contentPlacement: "bottom-left",
    imageSrc: "/HeroBackgrounds/Hero3.jpeg",
    imageAlt: "",
    imagePosition: "center 38%",
  },
  {
    id: "ingredienti",
    eyebrow: "Ingredienti Sardi",
    title: "La birra artigianale da ingredienti quasi esclusivamente sardi.",
    topLines: ["Artigianale", "Quasi solo Sardegna"],
    contentPlacement: "middle-left",
    imageSrc: "/HeroBackgrounds/Hero1.png",
    imageAlt: "",
    imagePosition: "center 42%",
  },
  {
    id: "microbirrificio",
    eyebrow: "Passione Vera",
    title: "Professionalita' e passione per una birra indimenticabile.",
    description:
      "Il microbirrificio LARA e' presente sul territorio ogliastrino e produce birra cruda, integra, non pastorizzata e non filtrata.",
    topLines: ["Microbirrificio Lara", "Ogliastra"],
    contentPlacement: "bottom-right",
    imageSrc: "/HeroBackgrounds/Hero2.png",
    imageAlt: "",
    imagePosition: "center 45%",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header activePath="/" sticky />

      <main className="flex-1">
        <ScrollHero slides={heroSlides} />
      </main>
    </div>
  );
}
