"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type HeroImage = {
  url: string;
  alt: string;
  objectPosition: string;
};

type HeroMediaProps = Readonly<{
  poster?: HeroImage | null;
  mobile?: HeroImage | null;
  videoUrl?: string | null;
  videoUrlLight?: string | null;
}>;

const SLOW_CONNECTIONS = ["slow-2g", "2g", "3g"];

/**
 * The video element is created only after mounting on a desktop viewport, so
 * phones never download it (a CSS-hidden <video> would still be fetched). The
 * poster paints first and stays as the fallback for reduced motion and errors.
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
      const slow = SLOW_CONNECTIONS.includes(connection?.effectiveType ?? "");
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

export default function HeroMedia({
  poster,
  mobile,
  videoUrl,
  videoUrlLight,
}: HeroMediaProps) {
  const desktopVideo = useDesktopVideoUrl(videoUrl, videoUrlLight);
  const [videoFailed, setVideoFailed] = useState(false);
  const desktopPoster = poster ?? mobile;
  const phonePhoto = mobile ?? poster;

  return (
    <div className="absolute inset-0" aria-hidden="true">
      {phonePhoto && (
        <Image
          src={phonePhoto.url}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover md:hidden"
          style={{ objectPosition: "50% 0%" }}
        />
      )}
      {desktopPoster && (
        <Image
          src={desktopPoster.url}
          alt=""
          fill
          priority
          sizes="100vw"
          className="hidden object-cover md:block"
          style={{ objectPosition: desktopPoster.objectPosition }}
        />
      )}
      {desktopVideo && !videoFailed && (
        <video
          className="absolute inset-0 hidden h-full w-full object-cover md:block"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={desktopPoster?.url}
          onError={() => setVideoFailed(true)}
        >
          <source src={desktopVideo} type="video/mp4" />
        </video>
      )}
    </div>
  );
}
