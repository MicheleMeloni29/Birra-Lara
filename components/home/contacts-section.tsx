"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import Button from "@/components/ui/button";

// Durata del tratto video riprodotto a ogni singolo scroll o swipe.
const SEGMENT_DURATION_SECONDS = 2;
// Velocita' di playback usata mentre il video avanza durante uno step.
const SEGMENT_PLAYBACK_RATE = 2;
// Tolleranza per considerare raggiunto il punto di stop del segmento.
const SEGMENT_END_TOLERANCE = 0.04;
// Piccola finestra di blocco per evitare che una sola rotella generi più step.
const GESTURE_COOLDOWN_MS = 260;
// Distanza minima per considerare valido uno swipe verticale su touch.
const TOUCH_SWIPE_THRESHOLD = 42;

// Props della sezione contatti: tutto il contenuto è passato dal parent
// per mantenere il componente riutilizzabile e compatibile con i messaggi i18n.
type ContactsSectionProps = {
  ariaLabel: string;
  sectionLabel: string;
  title: string;
  locationLabel: string;
  addressLines: string[];
  emailLabel: string;
  emailValue: string;
  phoneLabel: string;
  phoneValue: string;
  instagramLabel: string;
  facebookLabel: string;
  mapPosterSrc: string;
  mapPosterAlt: string;
  mapCardTitle: string;
  mapCardDescription: string;
  mapCtaHref: string;
  mapCtaLabel: string;
  instagramHref?: string;
  facebookHref?: string;
  mapVideoSrc?: string;
  className?: string;
};

export default function ContactsSection({
  ariaLabel,
  sectionLabel,
  title,
  locationLabel,
  addressLines,
  emailLabel,
  emailValue,
  phoneLabel,
  phoneValue,
  instagramLabel,
  facebookLabel,
  mapPosterSrc,
  mapPosterAlt,
  mapCardTitle,
  mapCardDescription,
  mapCtaHref,
  mapCtaLabel,
  instagramHref,
  facebookHref,
  mapVideoSrc,
  className,
}: ContactsSectionProps) {
  const [isMobileLayout, setIsMobileLayout] = useState(false);
  // Ref al contenitore totale della sezione.
  const sectionRef = useRef<HTMLElement | null>(null);
  // Ref al video di sfondo della mappa.
  const videoRef = useRef<HTMLVideoElement | null>(null);
  // Durata reale del file video una volta caricati i metadati.
  const durationRef = useRef(0);
  // Tempo finale del segmento attualmente in riproduzione.
  const segmentEndTimeRef = useRef(0);
  // Flag interno per sapere se il video sta riproducendo un segmento.
  const isSegmentPlayingRef = useRef(false);
  // requestAnimationFrame usato per fermare il video esattamente al checkpoint.
  const playbackRafRef = useRef(0);
  // Stato interno mobile:
  // 0 = si vede solo lo sfondo
  // 1 = primo scroll giÃ  consumato, contenuto ancora nascosto
  // 2 = contenuto mostrato, ma sezione ancora bloccata
  // 3 = contenuto mostrato, scroll successivo libero verso il footer
  const mobilePhaseRef = useRef<0 | 1 | 2 | 3>(0);
  // Dopo la sequenza finale, la sezione resta bloccata sull'ultimo frame
  // fino a un refresh completo della pagina.
  const hasLockedFinalStateRef = useRef(false);
  // Timestamp dell'ultimo gesto accettato.
  const lastGestureAtRef = useRef(0);
  // Coordinate touch usate per interpretare gli swipe su mobile.
  const touchStartYRef = useRef<number | null>(null);
  const touchLastYRef = useRef<number | null>(null);
  // Flag per gestire il fade tra poster statico e video reale.
  const [isVideoReady, setIsVideoReady] = useState(false);
  // Stato React del contenuto finale visibile.
  const [isContentVisible, setIsContentVisible] = useState(false);
  // Ref gemello dello stato, utile dentro gli event listener senza ricrearli.
  const isContentVisibleRef = useRef(false);
  // Link calcolati una volta sola a partire dai dati passati via props.
  const emailHref = `mailto:${emailValue}`;
  const phoneHref = `tel:${phoneValue.replace(/\s+/g, "")}`;
  // Per il reveal ci basta uno stato binario, poi la morbidezza la gestisce la transition CSS.
  const contentReveal = isContentVisible ? 1 : 0;
  // Velo scuro stabile sopra il video per mantenere leggibile il testo finale.
  const veilOpacity = 0.34 + contentReveal * 0.1;

  // Setter centralizzato: aggiorna sia lo stato React sia il ref usato dai listener.
  const updateContentVisibility = (visible: boolean) => {
    isContentVisibleRef.current = visible;
    setIsContentVisible(visible);
  };

  const lockFinalState = useEffectEvent(() => {
    const video = videoRef.current;

    hasLockedFinalStateRef.current = true;
    isSegmentPlayingRef.current = false;
    segmentEndTimeRef.current = 0;
    updateContentVisibility(true);

    if (isMobileLayout) {
      mobilePhaseRef.current = 3;
    }

    if (!video || durationRef.current <= 0) {
      return;
    }

    video.pause();
    video.playbackRate = 1;
    video.currentTime = Math.max(durationRef.current - 0.01, 0);
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const updateLayout = () => {
      setIsMobileLayout(mediaQuery.matches);
    };

    updateLayout();

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", updateLayout);

      return () => {
        mediaQuery.removeEventListener("change", updateLayout);
      };
    }

    mediaQuery.addListener(updateLayout);

    return () => {
      mediaQuery.removeListener(updateLayout);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    // Quando il browser conosce la durata del video, inizializziamo lo stato
    // del player e riportiamo il file al primo frame.
    const handleLoadedMetadata = () => {
      durationRef.current = Number.isFinite(video.duration) ? video.duration : 0;
      video.pause();
      video.playbackRate = 1;
      setIsVideoReady(durationRef.current > 0);
      hasLockedFinalStateRef.current = false;
      updateContentVisibility(false);
      isSegmentPlayingRef.current = false;
      segmentEndTimeRef.current = 0;
      mobilePhaseRef.current = 0;

      if (durationRef.current > 0) {
        video.currentTime = isMobileLayout
          ? Math.max(durationRef.current - 0.01, 0)
          : 0;
      }
    };

    // Se i metadati sono già disponibili, evitiamo di aspettare l'evento.
    if (video.readyState >= 1) {
      handleLoadedMetadata();
    }

    video.addEventListener("loadedmetadata", handleLoadedMetadata);

    return () => {
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
    };
  }, [isMobileLayout, mapVideoSrc]);

  useEffect(() => {
    if (!isMobileLayout) {
      return;
    }

    // Su mobile la sezione resta sticky per tre step:
    // primo scroll trattenuto con solo sfondo,
    // secondo scroll con reveal del contenuto,
    // terzo scroll ancora trattenuto sulla sezione,
    // quarto scroll libero verso il footer.
    const isSectionPinned = () => {
      const section = sectionRef.current;

      if (!section) {
        return false;
      }

      const rect = section.getBoundingClientRect();
      const topOffset = 64;
      return rect.top <= topOffset + 1 && rect.bottom > window.innerHeight * 0.35;
    };

    const handleForwardGesture = () => {
      if (hasLockedFinalStateRef.current) {
        return false;
      }

      if (mobilePhaseRef.current === 0) {
        mobilePhaseRef.current = 1;
        return true;
      }

      if (mobilePhaseRef.current === 1) {
        mobilePhaseRef.current = 2;
        updateContentVisibility(true);
        return true;
      }

      if (mobilePhaseRef.current === 2) {
        mobilePhaseRef.current = 3;
        return true;
      }

      return false;
    };

    const handleBackwardGesture = () => {
      if (hasLockedFinalStateRef.current) {
        return false;
      }

      if (mobilePhaseRef.current === 3) {
        mobilePhaseRef.current = 2;
        return true;
      }

      if (mobilePhaseRef.current === 2) {
        mobilePhaseRef.current = 1;
        updateContentVisibility(false);
        return true;
      }

      if (mobilePhaseRef.current === 1) {
        mobilePhaseRef.current = 0;
        return true;
      }

      return false;
    };

    const shouldReleaseScroll = (direction: number) => {
      if (hasLockedFinalStateRef.current) {
        return true;
      }

      if (direction > 0) {
        return mobilePhaseRef.current >= 3;
      }

      return mobilePhaseRef.current === 0 && !isContentVisibleRef.current;
    };

    const handleWheel = (event: WheelEvent) => {
      if (!isSectionPinned()) {
        return;
      }

      if (hasLockedFinalStateRef.current) {
        return;
      }

      const direction = event.deltaY > 0 ? 1 : -1;
      const now = performance.now();
      const inCooldown = now - lastGestureAtRef.current < GESTURE_COOLDOWN_MS;

      if (inCooldown || !shouldReleaseScroll(direction)) {
        event.preventDefault();
      }

      if (inCooldown) {
        return;
      }

      lastGestureAtRef.current = now;

      if (direction > 0) {
        if (!handleForwardGesture()) {
          lockFinalState();
        }
        return;
      }

      handleBackwardGesture();
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (!isSectionPinned()) {
        touchStartYRef.current = null;
        touchLastYRef.current = null;
        return;
      }

      touchStartYRef.current = event.touches[0]?.clientY ?? null;
      touchLastYRef.current = touchStartYRef.current;
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (!isSectionPinned() || touchStartYRef.current === null) {
        return;
      }

      if (hasLockedFinalStateRef.current) {
        return;
      }

      const currentY = event.touches[0]?.clientY;

      if (typeof currentY !== "number") {
        return;
      }

      touchLastYRef.current = currentY;

      const deltaY = currentY - touchStartYRef.current;

      if (Math.abs(deltaY) < TOUCH_SWIPE_THRESHOLD) {
        return;
      }

      const direction = deltaY < 0 ? 1 : -1;

      if (!shouldReleaseScroll(direction)) {
        event.preventDefault();
      }
    };

    const handleTouchEnd = () => {
      if (
        !isSectionPinned() ||
        touchStartYRef.current === null ||
        touchLastYRef.current === null
      ) {
        touchStartYRef.current = null;
        touchLastYRef.current = null;
        return;
      }

      if (hasLockedFinalStateRef.current) {
        touchStartYRef.current = null;
        touchLastYRef.current = null;
        return;
      }

      const deltaY = touchLastYRef.current - touchStartYRef.current;

      touchStartYRef.current = null;
      touchLastYRef.current = null;

      if (Math.abs(deltaY) < TOUCH_SWIPE_THRESHOLD) {
        return;
      }

      const now = performance.now();

      if (now - lastGestureAtRef.current < GESTURE_COOLDOWN_MS) {
        return;
      }

      lastGestureAtRef.current = now;

      if (deltaY < 0) {
        if (!handleForwardGesture()) {
          lockFinalState();
        }
        return;
      }

      handleBackwardGesture();
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [isMobileLayout]);

  useEffect(() => {
    if (isMobileLayout) {
      return;
    }

    // Verifica se la sezione è nella sua fase sticky, quindi può catturare i gesti.
    const isSectionPinned = () => {
      const section = sectionRef.current;

      if (!section) {
        return false;
      }

      const rect = section.getBoundingClientRect();
      const topOffset = window.innerWidth >= 768 ? 88 : 64;
      return rect.top <= topOffset + 1 && rect.bottom > window.innerHeight * 0.35;
    };

    // Ritorna true quando il video è arrivato praticamente alla fine.
    const isVideoAtEnd = () => {
      const video = videoRef.current;

      if (!video || durationRef.current <= 0) {
        return false;
      }

      return (
        video.currentTime >=
        Math.max(durationRef.current - SEGMENT_END_TOLERANCE, 0)
      );
    };

    // Ritorna true quando il video è tornato all'inizio.
    const isVideoAtStart = () => {
      const video = videoRef.current;

      if (!video) {
        return true;
      }

      return video.currentTime <= SEGMENT_END_TOLERANCE;
    };

    // Controlla frame dopo frame se il segmento attuale è finito,
    // così il video può fermarsi con precisione sul checkpoint.
    const monitorSegmentPlayback = () => {
      const video = videoRef.current;

      if (!video || !isSegmentPlayingRef.current) {
        playbackRafRef.current = 0;
        return;
      }

      if (
        video.currentTime >= segmentEndTimeRef.current - SEGMENT_END_TOLERANCE ||
        video.ended
      ) {
        video.pause();
        video.currentTime = segmentEndTimeRef.current;
        video.playbackRate = 1;
        isSegmentPlayingRef.current = false;
        playbackRafRef.current = 0;

        if (isVideoAtEnd() && !isContentVisibleRef.current) {
          updateContentVisibility(true);
        }

        return;
      }

      playbackRafRef.current = window.requestAnimationFrame(monitorSegmentPlayback);
    };

    // Riproduce il segmento successivo accelerando il playback.
    const playNextSegment = async () => {
      const video = videoRef.current;

      if (!video || durationRef.current <= 0 || isSegmentPlayingRef.current) {
        return true;
      }

      const videoEndTime = Math.max(durationRef.current - 0.01, 0);

      if (video.currentTime >= videoEndTime - SEGMENT_END_TOLERANCE) {
        return false;
      }

      segmentEndTimeRef.current = Math.min(
        video.currentTime + SEGMENT_DURATION_SECONDS,
        videoEndTime
      );
      isSegmentPlayingRef.current = true;
      video.playbackRate = SEGMENT_PLAYBACK_RATE;

      try {
        await video.play();
      } catch {
        isSegmentPlayingRef.current = false;
        video.playbackRate = 1;
        return true;
      }

      if (playbackRafRef.current) {
        window.cancelAnimationFrame(playbackRafRef.current);
      }

      playbackRafRef.current = window.requestAnimationFrame(monitorSegmentPlayback);
      return true;
    };

    // Riavvolge di un segmento quando l'utente scrolla verso l'alto.
    const rewindOneSegment = () => {
      const video = videoRef.current;

      if (!video || isSegmentPlayingRef.current || hasLockedFinalStateRef.current) {
        return true;
      }

      if (isContentVisibleRef.current) {
        updateContentVisibility(false);
        return true;
      }

      if (isVideoAtStart()) {
        return false;
      }

      video.pause();
      video.playbackRate = 1;
      video.currentTime = Math.max(video.currentTime - SEGMENT_DURATION_SECONDS, 0);
      return true;
    };

    // Finché il video non è finito e il contenuto non è comparso,
    // il gesto deve restare catturato dalla sezione.
    const shouldReleaseScroll = (direction: number) => {
      if (hasLockedFinalStateRef.current) {
        return true;
      }

      if (direction > 0) {
        return (
          isVideoAtEnd() &&
          isContentVisibleRef.current &&
          !isSegmentPlayingRef.current
        );
      }

      return (
        isVideoAtStart() &&
        !isContentVisibleRef.current &&
        !isSegmentPlayingRef.current
      );
    };

    // Gestione del gesto in avanti:
    // 1. play del segmento
    // 2. se l'ultimo step chiude lo zoom, il contenuto compare subito
    // 3. scroll successivo libero verso il footer
    const handleForwardGesture = async () => {
      if (hasLockedFinalStateRef.current) {
        return false;
      }

      if (isSegmentPlayingRef.current) {
        return true;
      }

      if (!isVideoAtEnd()) {
        return playNextSegment();
      }

      if (!isContentVisibleRef.current) {
        updateContentVisibility(true);
        return true;
      }

      return false;
    };

    const handleWheel = (event: WheelEvent) => {
      if (!isSectionPinned()) {
        return;
      }

      if (hasLockedFinalStateRef.current) {
        return;
      }

      const direction = event.deltaY > 0 ? 1 : -1;

      const now = performance.now();
      const inCooldown = now - lastGestureAtRef.current < GESTURE_COOLDOWN_MS;

      if (isSegmentPlayingRef.current || inCooldown || !shouldReleaseScroll(direction)) {
        event.preventDefault();
      }

      if (inCooldown) {
        return;
      }

      lastGestureAtRef.current = now;

      if (direction > 0) {
        void handleForwardGesture().then((handled) => {
          if (!handled) {
            lockFinalState();
          }
        });
        return;
      }

      rewindOneSegment();
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (!isSectionPinned()) {
        touchStartYRef.current = null;
        touchLastYRef.current = null;
        return;
      }

      touchStartYRef.current = event.touches[0]?.clientY ?? null;
      touchLastYRef.current = touchStartYRef.current;
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (!isSectionPinned() || touchStartYRef.current === null) {
        return;
      }

      if (hasLockedFinalStateRef.current) {
        return;
      }

      const currentY = event.touches[0]?.clientY;

      if (typeof currentY !== "number") {
        return;
      }

      touchLastYRef.current = currentY;

      const deltaY = currentY - touchStartYRef.current;

      if (Math.abs(deltaY) < TOUCH_SWIPE_THRESHOLD) {
        if (isSegmentPlayingRef.current) {
          event.preventDefault();
        }
        return;
      }

      const direction = deltaY < 0 ? 1 : -1;

      if (isSegmentPlayingRef.current || !shouldReleaseScroll(direction)) {
        event.preventDefault();
      }
    };

    const handleTouchEnd = () => {
      if (
        !isSectionPinned() ||
        touchStartYRef.current === null ||
        touchLastYRef.current === null
      ) {
        touchStartYRef.current = null;
        touchLastYRef.current = null;
        return;
      }

      if (hasLockedFinalStateRef.current) {
        touchStartYRef.current = null;
        touchLastYRef.current = null;
        return;
      }

      const deltaY = touchLastYRef.current - touchStartYRef.current;

      touchStartYRef.current = null;
      touchLastYRef.current = null;

      if (Math.abs(deltaY) < TOUCH_SWIPE_THRESHOLD) {
        return;
      }

      const now = performance.now();

      if (now - lastGestureAtRef.current < GESTURE_COOLDOWN_MS) {
        return;
      }

      lastGestureAtRef.current = now;

      if (deltaY < 0) {
        void handleForwardGesture().then((handled) => {
          if (!handled) {
            lockFinalState();
          }
        });
        return;
      }

      rewindOneSegment();
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);

      if (playbackRafRef.current) {
        window.cancelAnimationFrame(playbackRafRef.current);
      }
    };
  }, [isMobileLayout]);

  if (isMobileLayout) {
    return (
      <section
        id="contacts"
        ref={sectionRef}
        aria-label={ariaLabel}
        className={joinClasses(
          "relative border-b border-secondary bg-background text-primary",
          className
        )}
      >
        <div className="relative h-[205svh] min-h-[74rem]">
          <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden bg-primary">
            <div className="absolute inset-0 overflow-hidden bg-primary">
              {mapVideoSrc ? (
                <video
                  ref={videoRef}
                  aria-hidden="true"
                  muted
                  playsInline
                  preload="auto"
                  poster={mapPosterSrc}
                  className={joinClasses(
                    "h-full w-full object-cover transition-opacity duration-500",
                    isVideoReady ? "opacity-100" : "opacity-0"
                  )}
                  style={{
                    filter:
                      "grayscale(1) sepia(0.36) saturate(0.5) contrast(1.08) brightness(0.72) hue-rotate(338deg)",
                  }}
                >
                  <source src={mapVideoSrc} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              ) : null}

              <div
                className={joinClasses(
                  "absolute inset-0 transition-opacity duration-500",
                  isVideoReady && mapVideoSrc ? "opacity-0" : "opacity-100"
                )}
              >
                <Image
                  src={mapPosterSrc}
                  alt={mapPosterAlt}
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
              </div>

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(197,160,89,0.24),transparent_28%),radial-gradient(circle_at_84%_22%,rgba(13,34,38,0.34),transparent_34%),linear-gradient(180deg,rgba(13,8,4,0.24)_0%,rgba(13,8,4,0.52)_100%)] mix-blend-multiply"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-primary transition-opacity duration-300"
                style={{ opacity: veilOpacity }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-background/20 to-transparent"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-primary/85 to-transparent"
              />
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10">
              <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6">
                <div
                  className="pointer-events-auto transition-[opacity,transform] duration-500"
                  style={{
                    opacity: contentReveal,
                    transform: `translateY(${(1 - contentReveal) * 40}px) scale(${0.97 + contentReveal * 0.03})`,
                  }}
                >
                  <div className="flex flex-col gap-8">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="h-px w-10 bg-secondary/80"
                        />
                        <span className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-neutral/76">
                          {sectionLabel}
                        </span>
                      </div>

                      <h2 className="max-w-[10ch] text-[2.35rem] font-semibold leading-[0.94] tracking-[-0.05em] text-neutral [text-shadow:0_12px_30px_rgba(0,0,0,0.42)] sm:text-[2.8rem]">
                        {title}
                      </h2>
                    </div>

                    <div className="space-y-6">
                      <ContactDetail
                        icon={<PinIcon />}
                        label={locationLabel}
                        content={
                          <address className="space-y-1 not-italic text-[0.98rem] leading-7 text-neutral/82 [text-shadow:0_8px_22px_rgba(0,0,0,0.36)]">
                            {addressLines.map((line) => (
                              <p key={line}>{line}</p>
                            ))}
                          </address>
                        }
                      />

                      <ContactDetail
                        icon={<MailIcon />}
                        label={emailLabel}
                        content={
                          <Link
                            href={emailHref}
                            className="text-[0.98rem] leading-7 text-neutral/82 [text-shadow:0_8px_22px_rgba(0,0,0,0.36)] transition-colors duration-200 hover:text-secondary"
                          >
                            {emailValue}
                          </Link>
                        }
                      />

                      <ContactDetail
                        icon={<PhoneIcon />}
                        label={phoneLabel}
                        content={
                          <Link
                            href={phoneHref}
                            className="text-[0.98rem] leading-7 text-neutral/82 [text-shadow:0_8px_22px_rgba(0,0,0,0.36)] transition-colors duration-200 hover:text-secondary"
                          >
                            {phoneValue}
                          </Link>
                        }
                      />
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <SocialLink
                        href={instagramHref}
                        label={instagramLabel}
                        icon={<InstagramIcon />}
                      />
                      <SocialLink
                        href={facebookHref}
                        label={facebookLabel}
                        icon={<FacebookIcon />}
                      />
                    </div>

                    <div className="border border-neutral/14 bg-background/18 p-5 shadow-[0_18px_35px_rgba(0,0,0,0.14)] backdrop-blur-[2px] sm:p-6">
                      <div className="space-y-3">
                        <h3 className="text-[1.55rem] font-semibold leading-tight tracking-[-0.04em] text-neutral [text-shadow:0_10px_28px_rgba(0,0,0,0.4)]">
                          {mapCardTitle}
                        </h3>

                        <p className="max-w-[28ch] text-[0.96rem] leading-7 text-neutral/80 [text-shadow:0_8px_22px_rgba(0,0,0,0.34)]">
                          {mapCardDescription}
                        </p>

                        <Button
                          href={mapCtaHref}
                          className="rounded-none border-0 px-0 py-0 text-[0.68rem] uppercase tracking-[0.18em] text-secondary hover:translate-y-0 hover:border-transparent hover:bg-transparent hover:text-primary focus-visible:outline-offset-2"
                          trailingIcon={<ArrowRightIcon />}
                        >
                          {mapCtaLabel}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    // Sezione esterna: definisce l'anchor "contacts" e racchiude tutta
    // l'esperienza scroll-driven della mappa.
    <section
      id="contacts"
      ref={sectionRef}
      aria-label={ariaLabel}
      className={joinClasses(
        "relative border-b border-secondary bg-background text-primary",
        className
      )}
    >
      {/* Contenitore alto abbastanza da gestire ingresso, reveal e uscita verso il footer. */}
      <div className="relative h-[220svh] min-h-[108rem] md:h-[200svh]">
        {/* Area sticky: resta fissata a schermo mentre il resto della sezione
            continua a scorrere "dietro", permettendo l'effetto cinematico. */}
        <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden bg-primary md:top-[5.5rem] md:h-[calc(100svh-5.5rem)]">
          <div className="absolute inset-0 overflow-hidden bg-primary">
            {mapVideoSrc ? (
              // Video di sfondo vero e proprio: mostra lo zoom della mappa.
              <video
                ref={videoRef}
                aria-hidden="true"
                muted
                playsInline
                preload="auto"
                poster={mapPosterSrc}
                className={joinClasses(
                  "h-full w-full object-cover transition-opacity duration-500",
                  isVideoReady ? "opacity-100" : "opacity-0"
                )}
                style={{
                  filter:
                    "grayscale(1) sepia(0.36) saturate(0.5) contrast(1.08) brightness(0.72) hue-rotate(338deg)",
                }}
              >
                <source src={mapVideoSrc} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            ) : null}

            {/* Poster statico di fallback: visibile finché il video non è pronto. */}
            <div
              className={joinClasses(
                "absolute inset-0 transition-opacity duration-500",
                isVideoReady && mapVideoSrc ? "opacity-0" : "opacity-100"
              )}
            >
              <Image
                src={mapPosterSrc}
                alt={mapPosterAlt}
                fill
                sizes="100vw"
                className="object-cover"
              />
            </div>

            {/* Strati grafici sopra il video per armonizzare la mappa con il tema. */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(197,160,89,0.24),transparent_28%),radial-gradient(circle_at_84%_22%,rgba(13,34,38,0.34),transparent_34%),linear-gradient(180deg,rgba(13,8,4,0.24)_0%,rgba(13,8,4,0.52)_100%)] mix-blend-multiply"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-primary transition-opacity duration-300"
              style={{ opacity: veilOpacity }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-background/20 to-transparent"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-primary/85 to-transparent"
            />
          </div>

          {/* Contenuto testuale appoggiato sopra il video, inizialmente nascosto
              e visibile solo nella parte finale della sequenza. */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10">
            <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 md:px-8 lg:px-12 lg:pb-8">
              <div
                className="pointer-events-auto transition-[opacity,transform] duration-500"
                style={{
                  opacity: contentReveal,
                  transform: `translateY(${(1 - contentReveal) * 56}px) scale(${0.96 + contentReveal * 0.04})`,
                }}
              >
                <div className="grid gap-8 p-5 sm:p-6 md:gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:p-8">
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="h-px w-10 bg-secondary/80"
                        />
                        <span className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-neutral/76">
                          {sectionLabel}
                        </span>
                      </div>

                      <h2 className="max-w-[10ch] text-[2.2rem] font-semibold leading-[0.94] tracking-[-0.05em] text-neutral [text-shadow:0_12px_30px_rgba(0,0,0,0.42)] sm:text-[2.8rem] lg:text-[3.35rem]">
                        {title}
                      </h2>
                    </div>

                    <div className="space-y-6">
                      {/* Blocco indirizzo fisico del birrificio. */}
                      <ContactDetail
                        icon={<PinIcon />}
                        label={locationLabel}
                        content={
                          <address className="space-y-1 not-italic text-[0.98rem] leading-7 text-neutral/82 [text-shadow:0_8px_22px_rgba(0,0,0,0.36)]">
                            {addressLines.map((line) => (
                              <p key={line}>{line}</p>
                            ))}
                          </address>
                        }
                      />

                      {/* Blocco email cliccabile. */}
                      <ContactDetail
                        icon={<MailIcon />}
                        label={emailLabel}
                        content={
                          <Link
                            href={emailHref}
                            className="text-[0.98rem] leading-7 text-neutral/82 [text-shadow:0_8px_22px_rgba(0,0,0,0.36)] transition-colors duration-200 hover:text-secondary"
                          >
                            {emailValue}
                          </Link>
                        }
                      />

                      {/* Blocco telefono cliccabile. */}
                      <ContactDetail
                        icon={<PhoneIcon />}
                        label={phoneLabel}
                        content={
                          <Link
                            href={phoneHref}
                            className="text-[0.98rem] leading-7 text-neutral/82 [text-shadow:0_8px_22px_rgba(0,0,0,0.36)] transition-colors duration-200 hover:text-secondary"
                          >
                            {phoneValue}
                          </Link>
                        }
                      />
                    </div>

                    {/* Social del brand. */}
                    <div className="flex items-center gap-3 pt-1">
                      <SocialLink
                        href={instagramHref}
                        label={instagramLabel}
                        icon={<InstagramIcon />}
                      />
                      <SocialLink
                        href={facebookHref}
                        label={facebookLabel}
                        icon={<FacebookIcon />}
                      />
                    </div>
                  </div>

                  <div className="flex h-full flex-col justify-end">
                    {/* Card CTA per la mappa/visita: resta più leggera possibile
                        per lasciare il video sempre dominante sullo sfondo. */}
                    <div className="border border-neutral/14 bg-background/28 p-5 shadow-[0_18px_35px_rgba(0,0,0,0.14)] backdrop-blur-[2px] sm:p-6">
                      <div className="space-y-3">
                        <h3 className="text-[1.55rem] font-semibold leading-tight tracking-[-0.04em] text-neutral [text-shadow:0_10px_28px_rgba(0,0,0,0.4)]">
                          {mapCardTitle}
                        </h3>

                        <p className="max-w-[28ch] text-[0.96rem] leading-7 text-neutral/80 [text-shadow:0_8px_22px_rgba(0,0,0,0.34)]">
                          {mapCardDescription}
                        </p>

                        <Button
                          href={mapCtaHref}
                          className="rounded-none border-0 px-0 py-0 text-[0.68rem] uppercase tracking-[0.18em] text-secondary hover:translate-y-0 hover:border-transparent hover:bg-transparent hover:text-primary focus-visible:outline-offset-2"
                          trailingIcon={<ArrowRightIcon />}
                        >
                          {mapCtaLabel}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Riga riutilizzabile per ciascun dettaglio di contatto:
// icona a sinistra, etichetta e contenuto a destra.
function ContactDetail({
  icon,
  label,
  content,
}: {
  icon: React.JSX.Element;
  label: string;
  content: React.JSX.Element;
}) {
  return (
    <div className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-4 gap-y-2">
      <span
        aria-hidden="true"
        className="mt-1 inline-flex h-5 w-5 items-center justify-center text-secondary"
      >
        {icon}
      </span>

      <div className="space-y-1">
        <p className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-secondary">
          {label}
        </p>
        {content}
      </div>
    </div>
  );
}

// Bottone/link social riutilizzabile. Se non c'è href, resta un placeholder non cliccabile.
function SocialLink({
  href,
  label,
  icon,
}: {
  href?: string;
  label: string;
  icon: React.JSX.Element;
}) {
  const className =
    "inline-flex h-14 w-14 items-center justify-center rounded-[1.15rem] border border-neutral/18 bg-background/12 text-neutral shadow-[0_10px_26px_rgba(45,27,13,0.05)] backdrop-blur-[2px] transition-all duration-200";

  if (!href) {
    return (
      <span
        aria-label={label}
        className={`${className} cursor-default opacity-70`}
      >
        {icon}
      </span>
    );
  }

  return (
    <Link
      href={href}
      aria-label={label}
      className={`${className} hover:-translate-y-0.5 hover:border-secondary hover:text-secondary`}
    >
      {icon}
    </Link>
  );
}

// Icona freccia usata nel bottone CTA della mappa.
function ArrowRightIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-[0.875rem] w-[0.875rem]"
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

// Icona luogo.
function PinIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-[1.125rem] w-[1.125rem]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 21s6-5.45 6-11a6 6 0 1 0-12 0c0 5.55 6 11 6 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

// Icona email.
function MailIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-[1.125rem] w-[1.125rem]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 7.5h16v9H4z" />
      <path d="m5 8 7 6 7-6" />
    </svg>
  );
}

// Icona telefono.
function PhoneIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-[1.125rem] w-[1.125rem]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6.8 4.5h2.8l1.2 3.5-1.75 1.6a14.6 14.6 0 0 0 5.35 5.35L16 13.2l3.5 1.2v2.8a1.5 1.5 0 0 1-1.62 1.5 15.88 15.88 0 0 1-12.58-12.58A1.5 1.5 0 0 1 6.8 4.5Z" />
    </svg>
  );
}

// Icona Instagram.
function InstagramIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3.75" y="3.75" width="16.5" height="16.5" rx="4.25" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="17.15" cy="6.85" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

// Icona Facebook.
function FacebookIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="currentColor"
    >
      <path d="M13.28 20.25v-6.57h2.21l.33-2.56h-2.54V9.48c0-.74.2-1.24 1.26-1.24h1.35V5.95a18.53 18.53 0 0 0-1.96-.1c-1.94 0-3.27 1.18-3.27 3.36v1.91H8.45v2.56h2.21v6.57h2.62Z" />
    </svg>
  );
}

// Utility minimale per comporre classi Tailwind condizionali.
function joinClasses(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
