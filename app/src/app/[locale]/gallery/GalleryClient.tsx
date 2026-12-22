"use client";

import { useLightbox } from "@/hooks/useLightbox";
type GalleryImageView = {
  key: string;
  altText: string;
  url: string;
  aspectRatio?: number;
};

type Props = Readonly<{
  images: GalleryImageView[];
}>;

export default function GalleryClient({ images }: Props) {
  const {
    activeImage,
    nextImage,
    isOpen,
    isTransitioning,
    open: openLightbox,
    close: closeLightbox,
    showNext,
    showPrev,
    swipeHandlers,
  } = useLightbox(images);

  return (
    <>
      <div className="columns-1 gap-3 sm:columns-2 lg:columns-3">
        {images.map((image, index) => {
          return (
            <figure
              key={image.key}
              className="group mb-3 break-inside-avoid overflow-hidden rounded-xl border border-[var(--surface)] bg-white shadow-sm transition hover:shadow-md"
            >
              <button
                className="block w-full text-left"
                type="button"
                onClick={() => openLightbox(index)}
                aria-label="Open image"
              >
                <div
                  className="w-full bg-[var(--surface)]"
                  style={
                    image.aspectRatio
                      ? { aspectRatio: image.aspectRatio }
                      : undefined
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.url}
                    alt={image.altText}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.01]"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </button>
            </figure>
          );
        })}
      </div>

      {isOpen && activeImage && (
        <dialog
          open
          className="fixed inset-0 z-50 border-none bg-transparent p-0 text-white"
        >
          <button
            type="button"
            className="absolute inset-0 cursor-default bg-black/90"
            onClick={closeLightbox}
            {...swipeHandlers}
            aria-label="Close lightbox"
          />
          <div className="pointer-events-none relative z-10 flex h-full w-full items-center justify-center px-4 py-10">
            <div className="pointer-events-auto relative w-full max-w-5xl">
              <div className="relative mx-auto flex max-h-[80vh] items-center justify-center">
                <div
                  className={`transition-opacity duration-200 ${
                    isTransitioning ? "opacity-0" : "opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeImage.url}
                    alt={activeImage.altText}
                    className="max-h-[80vh] w-auto rounded-2xl"
                  />
                </div>

                {/* Next image for cross-fade */}
                {nextImage && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={nextImage.url}
                      alt={nextImage.altText}
                      className={`max-h-[80vh] w-auto rounded-2xl transition-opacity duration-200 ${
                        isTransitioning ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  </div>
                )}
              </div>

              <button
                className="absolute top-1/2 left-0 -translate-y-1/2 rounded-lg bg-white/10 px-4 py-2 text-sm transition hover:bg-white/20"
                type="button"
                onClick={showPrev}
              >
                ←
              </button>
              <button
                className="absolute top-1/2 right-0 -translate-y-1/2 rounded-lg bg-white/10 px-4 py-2 text-sm transition hover:bg-white/20"
                type="button"
                onClick={showNext}
              >
                →
              </button>
              <button
                className="absolute top-0 right-0 rounded-lg bg-white/10 px-3 py-1 text-sm transition hover:bg-white/20"
                type="button"
                onClick={closeLightbox}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
