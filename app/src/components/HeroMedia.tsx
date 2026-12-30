"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image, { getImageProps } from "next/image";
import { Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";

import type { ResolvedImage } from "@/components/home/homeImage";
import { useHeroSlideshow } from "@/hooks/useHeroSlideshow";

type HeroMediaProps = Readonly<{
  /** Shown one after another; the first one is also the video poster. */
  photos: ResolvedImage[];
  /** Replaces the first photo on phones. */
  mobile?: ResolvedImage | null;
  videoUrl?: string | null;
  videoUrlLight?: string | null;
}>;

const SLOW_CONNECTIONS = new Set(["slow-2g", "2g", "3g"]);

/**
 * The video element is created only after mounting on a desktop viewport, so
 * phones never download it (a CSS-hidden <video> would still be fetched). The
 * photos stay as the fallback for phones, reduced motion and errors.
 */
function useDesktopVideoUrl(videoUrl?: string | null, light?: string | null) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!videoUrl) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pick = () => {
      if (!desktop.matches || reducedMotion.matches) {
        setUrl(null);
        return;
      }
      const connection = (
        navigator as Navigator & { connection?: { effectiveType?: string } }
      ).connection;
      const slow = SLOW_CONNECTIONS.has(connection?.effectiveType ?? "");
      setUrl(slow && light ? light : videoUrl);
    };
    pick();
    desktop.addEventListener("change", pick);
    reducedMotion.addEventListener("change", pick);
    return () => {
      desktop.removeEventListener("change", pick);
      reducedMotion.removeEventListener("change", pick);
    };
  }, [videoUrl, light]);

  return url;
}

type FirstPhotoProps = Readonly<{
  phone: ResolvedImage;
  desktop: ResolvedImage;
  className: string;
}>;

/**
 * Each device downloads only its own photo. The blurred previews stay
 * underneath, so there is never an empty hero while the photo loads or decodes.
 */
function FirstPhoto({ phone, desktop, className }: FirstPhotoProps) {
  const variants = [
    { photo: phone, visibility: "md:hidden" },
    { photo: desktop, visibility: "hidden md:block" },
  ];
  const [phoneImage, desktopImage] = variants.map(
    ({ photo }) =>
      getImageProps({ src: photo.url, alt: "", fill: true, sizes: "100vw" })
        .props,
  );

  return (
    <>
      {variants.map(
        ({ photo, visibility }) =>
          photo.blur && (
            <div
              key={visibility}
              className={`absolute inset-0 scale-110 bg-cover blur-xl ${visibility}`}
              style={{
                backgroundImage: `url(${photo.blur})`,
                backgroundPosition: photo.objectPosition,
              }}
            />
          ),
      )}
      <picture>
        <source
          media="(min-width: 768px)"
          srcSet={desktopImage.srcSet}
          sizes={desktopImage.sizes}
        />
        <img
          {...phoneImage}
          alt=""
          loading="eager"
          fetchPriority="high"
          decoding="sync"
          className={`[object-position:var(--phone-focus)] md:[object-position:var(--desktop-focus)] ${className}`}
          style={
            {
              ...phoneImage.style,
              "--phone-focus": phone.objectPosition,
              "--desktop-focus": desktop.objectPosition,
            } as CSSProperties
          }
        />
      </picture>
    </>
  );
}

export default function HeroMedia({
  photos,
  mobile,
  videoUrl,
  videoUrlLight,
}: HeroMediaProps) {
  const t = useTranslations("home");
  const videoRef = useRef<HTMLVideoElement>(null);
  const desktopVideo = useDesktopVideoUrl(videoUrl, videoUrlLight);
  const [videoFailed, setVideoFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const showVideo = Boolean(desktopVideo) && !videoFailed;
  const { active, ready, markLoaded } = useHeroSlideshow(
    photos.length,
    !paused && !showVideo,
  );
  const desktopFirst = photos[0] ?? mobile;
  const phoneFirst = mobile ?? photos[0];
  const fade = (index: number) =>
    `object-cover transition-opacity duration-1000 ${
      index === active ? "opacity-100" : "opacity-0"
    }`;

  function togglePaused() {
    if (paused) void videoRef.current?.play();
    else videoRef.current?.pause();
    setPaused(!paused);
  }

  return (
    <>
      <div className="absolute inset-0" aria-hidden="true">
        {phoneFirst && desktopFirst && (
          <FirstPhoto
            phone={phoneFirst}
            desktop={desktopFirst}
            className={fade(0)}
          />
        )}
        {ready &&
          !showVideo &&
          photos
            .slice(1)
            .map((photo, index) => (
              <Image
                key={photo.url}
                src={photo.url}
                alt=""
                fill
                loading="eager"
                sizes="100vw"
                className={fade(index + 1)}
                style={{ objectPosition: photo.objectPosition }}
                onLoad={() => markLoaded(index + 1)}
              />
            ))}
        {showVideo && (
          <video
            ref={videoRef}
            className="absolute inset-0 hidden h-full w-full object-cover md:block"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={desktopFirst?.url}
            onError={() => setVideoFailed(true)}
          >
            <source src={desktopVideo ?? undefined} type="video/mp4" />
          </video>
        )}
      </div>
      {(ready || showVideo) && (
        <button
          type="button"
          onClick={togglePaused}
          aria-label={t(paused ? "heroPlay" : "heroPause")}
          className="absolute right-4 bottom-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70 md:right-6 md:bottom-6"
        >
          {paused ? (
            <Play className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Pause className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      )}
    </>
  );
}
