import Header from "@/components/layout/header";
import BreweryIntro, {
  type BreweryIntroSlide,
} from "@/components/home/brewery-intro";
import ProductsCarousel, {
  type ProductCarouselItem,
} from "@/components/home/products-carousel";
import ScrollHero, { type ScrollHeroSlide } from "@/components/home/scroll-hero";
import breweryHigh from "@/public/Birrificio_home_images/BirrificioLaraAlto.png";
import breweryPlant from "@/public/Birrificio_home_images/BirrificioLara_impianti.jpeg";
import breweryProduct from "@/public/Birrificio_home_images/BirrificioLara_prodotto.jpg";
import hero1 from "@/public/HeroBackgrounds/Hero1.jpeg";
import hero2 from "@/public/HeroBackgrounds/Hero2.png";
import hero3 from "@/public/HeroBackgrounds/Hero3.jpeg";

const heroSlides: ScrollHeroSlide[] = [
  {
    id: "birrificio",
    eyebrow: "Dal 1999",
    title: "Birra Lara, birra agricola vera dal 1999.",
    topLines: ["Birrificio Lara"],
    contentPlacement: "top-left",
    imageSrc: hero1,
    imageAlt: "",
    imagePosition: "center 42%",
  },
  {
    id: "produzione",
    eyebrow: "Ingredienti Sardi",
    title: "La birra artigianale da ingredienti quasi esclusivamente sardi.",
    topLines: ["Produzione"],
    contentPlacement: "center",
    imageSrc: hero2,
    imageAlt: "",
    imagePosition: "center 45%",
  },
  {
    id: "prodotto-finale",
    eyebrow: "Passione Vera",
    title: "Professionalita' e passione per una birra indimenticabile.",
    topLines: ["Prodotto finito"],
    contentPlacement: "bottom-right",
    imageSrc: hero3,
    imageAlt: "",
    imagePosition: "center 38%",
  },
];

const breweryIntroSlides: BreweryIntroSlide[] = [
  {
    id: "qualita",
    eyebrow: "Tradizione Fiamminga",
    description:
      'Bere una Birra Lara significa scegliere una birra di alta qualita, cruda, integra, non filtrata e non pastorizzata. Birra Lara viene prodotta secondo la tradizione fiamminga, rivisitata dal mastro birraio secondo gusti personali, con un tocco di "terroir" dato dall\'utilizzo di prodotti legati al territorio.',
    imageSrc: breweryHigh,
    imageAlt: "Veduta del birrificio Birra Lara",
    imagePosition: "center 42%",
    imageScale: 1.02,
  },
  {
    id: "persone",
    eyebrow: "Le Persone",
    description:
      "La personalita e la creativita del birraio Gianni Piroddi emergono nei prodotti di linea classica, mentre l'apporto di Francesca Lara si riflette nella produzione di quattro birre di frumento, ognuna con caratteristiche, personalita e gusti unici.",
    imageSrc: breweryPlant,
    imageAlt: "Impianti del birrificio Birra Lara",
    imagePosition: "center 52%",
    imageScale: 1.01,
  },
  {
    id: "essenza",
    eyebrow: "L'Essenza",
    description:
      "In ogni appagante bevuta, si assapora la complessita e la semplicita di pochi ingredienti che, uniti sapientemente, danno vita ad una bevanda unica, la piu' antica, la piu' amata.",
    imageSrc: breweryProduct,
    imageAlt: "Prodotto finale del birrificio Birra Lara",
    imagePosition: "center 50%",
  },
];

const productItems: ProductCarouselItem[] = [
  {
    id: "don-bat",
    name: "Don Bat",
    style: "Pale Ale",
    format: "Bottiglia 33 cl",
    abv: "5,2% vol.",
    description:
      "Una bionda artigianale fresca e scorrevole, con profilo aromatico pulito e finale secco pensato per accompagnare ogni occasione.",
    imageSrc: breweryProduct,
    imageAlt: "Birra artigianale Birra Lara in bottiglia",
    imagePosition: "center 54%",
    imageScale: 0.92,
  },
  {
    id: "gennargentlu",
    name: "Gennargentlu",
    style: "Stout",
    format: "Bottiglia 33 cl",
    abv: "6,8% vol.",
    description:
      "Scura e intensa, con note tostate di caffe e cacao che lasciano spazio a una bevuta morbida, profonda e persistente.",
    imageSrc: breweryProduct,
    imageAlt: "Selezione di prodotti Birra Lara",
    imagePosition: "center 48%",
    imageScale: 0.98,
  },
  {
    id: "lara-blanche",
    name: "Lara Blanche",
    style: "Blanche",
    format: "Bottiglia 33 cl",
    abv: "4,9% vol.",
    description:
      "Birra di frumento dal carattere leggero e speziato, con una tessitura soffice e un finale agrumato che invita al sorso successivo.",
    imageSrc: breweryProduct,
    imageAlt: "Linea di birre artigianali Birra Lara",
    imagePosition: "center 44%",
    imageScale: 0.9,
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header activePath="/" sticky />

      <main className="flex-1">
        <ScrollHero slides={heroSlides} />
        <BreweryIntro
          slides={breweryIntroSlides}
          ctaHref="/birrificio"
          ctaLabel="Scopri il birrificio"
        />
        <ProductsCarousel
          title="I Nostri Prodotti"
          items={productItems}
          ctaHref="/shop"
          ctaLabel="Entra nello shop"
        />
      </main>
    </div>
  );
}
