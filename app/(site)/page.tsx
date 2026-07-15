"use client";

import Header from "@/components/layout/header";
import BreweryIntro, {
  type BreweryIntroSlide,
} from "@/components/home/brewery-intro";
import ContactsSection from "@/components/home/contacts-section";
import ProductsCarousel, {
  type ProductCarouselItem,
} from "@/components/home/products-carousel";
import ScrollHero, { type ScrollHeroSlide } from "@/components/home/scroll-hero";
import { useI18n } from "@/lib/i18n";
import breweryHigh from "@/public/Birrificio_home_images/BirrificioLaraAlto.png";
import breweryPlant from "@/public/Birrificio_home_images/BirrificioLara_impianti.jpeg";
import breweryProduct from "@/public/Birrificio_home_images/BirrificioLara_prodotto.jpg";
import hero1 from "@/public/HeroBackgrounds/Hero1.jpeg";
import hero2 from "@/public/HeroBackgrounds/Hero2.png";
import hero3 from "@/public/HeroBackgrounds/Hero3.jpeg";

const heroMedia = {
  birrificio: {
    contentPlacement: "top-left" as const,
    imagePosition: "center 42%",
    imageSrc: hero1,
  },
  produzione: {
    contentPlacement: "center" as const,
    imagePosition: "center 45%",
    imageSrc: hero2,
  },
  "prodotto-finale": {
    contentPlacement: "bottom-right" as const,
    imagePosition: "center 38%",
    imageSrc: hero3,
  },
} as const;

const breweryIntroMedia = {
  qualita: {
    imagePosition: "center 42%",
    imageScale: 1.02,
    imageSrc: breweryHigh,
  },
  persone: {
    imagePosition: "center 52%",
    imageScale: 1.01,
    imageSrc: breweryPlant,
  },
  essenza: {
    imagePosition: "center 50%",
    imageSrc: breweryProduct,
  },
} as const;

export default function Home() {
  const { messages } = useI18n();

  const heroSlides: ScrollHeroSlide[] = messages.home.hero.slides.map(
    (slide) => ({
      ...slide,
      ...heroMedia[slide.id as keyof typeof heroMedia],
      imageAlt: "",
    })
  );

  const breweryIntroSlides: BreweryIntroSlide[] =
    messages.home.breweryIntro.slides.map((slide) => ({
      ...slide,
      ...breweryIntroMedia[slide.id as keyof typeof breweryIntroMedia],
    }));

  const productItems: ProductCarouselItem[] = messages.home.products.items.map(
    (item) => ({
      ...item,
    })
  );

  return (
    <div className="flex flex-1 flex-col bg-background">
      <Header activePath="/" sticky />

      <main className="flex-1">
        <ScrollHero
          ariaLabel={messages.home.hero.ariaLabel}
          slides={heroSlides}
        />
        <BreweryIntro
          ariaLabel={messages.home.breweryIntro.ariaLabel}
          sectionLabel={messages.home.breweryIntro.sectionLabel}
          slides={breweryIntroSlides}
          ctaHref="/birrificio"
          ctaLabel={messages.home.breweryIntro.ctaLabel}
        />
        <ProductsCarousel
          sectionAriaLabel={messages.home.products.ariaLabel}
          carouselAriaLabel={messages.home.products.carouselAriaLabel}
          previousLabel={messages.home.products.previousLabel}
          nextLabel={messages.home.products.nextLabel}
          expandLabel={messages.home.products.expandLabel}
          collapseLabel={messages.home.products.collapseLabel}
          eyebrow={messages.home.products.eyebrow}
          title={messages.home.products.title}
          items={productItems}
          ctaHref="/shop"
          ctaLabel={messages.home.products.ctaLabel}
        />
        <ContactsSection
          ariaLabel={messages.home.contacts.ariaLabel}
          sectionLabel={messages.home.contacts.sectionLabel}
          title={messages.home.contacts.title}
          locationLabel={messages.home.contacts.locationLabel}
          addressLines={messages.home.contacts.addressLines}
          emailLabel={messages.home.contacts.emailLabel}
          emailValue={messages.home.contacts.emailValue}
          phoneLabel={messages.home.contacts.phoneLabel}
          phoneValue={messages.home.contacts.phoneValue}
          instagramLabel={messages.home.contacts.instagramLabel}
          facebookLabel={messages.home.contacts.facebookLabel}
          mapPosterSrc="/contacts-map.svg"
          mapPosterAlt={messages.home.contacts.mapAlt}
          mapCardTitle={messages.home.contacts.mapCardTitle}
          mapCardDescription={messages.home.contacts.mapCardDescription}
          mapVideoSrc="/Birre/Birrificio_maps.mp4"
          mapCtaHref="https://www.google.com/maps/place/Birrificio+Lara/@39.6822861,9.5743156,638m/data=!3m2!1e3!4b1!4m6!3m5!1s0x12de224fa3a2bcc7:0x8a721e8ddf12b8f8!8m2!3d39.682282!4d9.5768905!16s%2Fg%2F1hc0_5fs5?entry=ttu&g_ep=EgoyMDI2MDcxMi4wIKXMDSoASAFQAw%3D%3D"
          mapCtaLabel={messages.home.contacts.mapCtaLabel}
          instagramHref="https://www.instagram.com/birra_lara/"
          facebookHref="https://www.facebook.com/birralara9/?locale=it_IT"
        />
      </main>
    </div>
  );
}
