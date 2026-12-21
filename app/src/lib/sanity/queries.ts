import type { PricePeriod } from "@/lib/pricing";
import { sanityClient } from "./client";

export type GalleryImage = {
  _key: string;
  asset: {
    _id: string;
    url: string;
    metadata?: {
      dimensions?: {
        width: number;
        height: number;
        aspectRatio: number;
      };
    };
  };
};

export type Gallery = {
  _id: string;
  images: GalleryImage[];
};

export type MediaImage = {
  altText: string;
  image: {
    asset: {
      _id: string;
      url: string;
      metadata?: {
        dimensions?: {
          width: number;
          height: number;
          aspectRatio: number;
        };
      };
    };
  };
};

export type Hero = {
  _id: string;
  title?: string;
  videoUrl?: string;
  video?: {
    asset: {
      url: string;
    };
  };
  videoLight?: {
    asset: {
      url: string;
    };
  };
  images?: MediaImage[];
  mobileImage?: MediaImage;
};

export type HomeSection = {
  _id: string;
  sectionKey: "property" | "interiors" | "garden" | "beaches" | "location";
  image?: MediaImage;
};

export type MiniGallery = {
  _id: string;
  images: GalleryImage[];
};

export type AreaHighlight = {
  _id: string;
  images?: MediaImage[];
};

export type PricingPeriod = PricePeriod;

export type DateBlock = {
  _key: string;
  startDate: string;
  endDate: string;
};

export type BookingSettings = {
  cleaningFee: number;
  minNights: number;
  depositAmount: number;
  checkInFrom: string;
  checkInUntil: string;
  checkOutBy: string;
  maxAdults: number;
  maxPeople: number;
};

export type PricingConfig = {
  periods: PricePeriod[];
  blocks: DateBlock[];
  settings: BookingSettings;
};

export const DEFAULT_BOOKING_SETTINGS: BookingSettings = {
  cleaningFee: 450,
  minNights: 7,
  depositAmount: 1000,
  checkInFrom: "16:00",
  checkInUntil: "22:00",
  checkOutBy: "10:00",
  maxAdults: 10,
  maxPeople: 12,
};

export type VillaRoomImages = {
  _key: string;
  roomKey: string;
  coverImage: MediaImage;
  galleryImages?: MediaImage[];
};

export type VillaExteriorImage = {
  _key: string;
  sectionKey: string;
  image: MediaImage;
};

export type VillaPage = {
  _id: string;
  heroNavInteriorsImage?: MediaImage;
  heroNavOutdoorsImage?: MediaImage;
  roomImages?: VillaRoomImages[];
  exteriorImages?: VillaExteriorImage[];
};

const galleryQuery = `
  *[_type == "gallery"][0]{
    _id,
    images[] {
      _key,
      asset->{
        _id,
        url,
        metadata { dimensions }
      }
    }
  }
`;

const heroQuery = `
  *[_type == "hero"][0]{
    _id,
    title,
    videoUrl,
    video {
      asset->{
        url
      }
    },
    videoLight {
      asset->{
        url
      }
    },
    images[] {
      altText,
      image {
        asset->{
          _id,
          url,
          metadata { dimensions }
        }
      }
    },
    mobileImage {
      altText,
      image {
        asset->{
          _id,
          url,
          metadata { dimensions }
        }
      }
    }
  }
`;

const homeSectionsQuery = `
  *[_type == "homeSection"]{
    _id,
    sectionKey,
    image {
      altText,
      image {
        asset->{
          _id,
          url,
          metadata { dimensions }
        }
      }
    }
  }
`;

const miniGalleryQuery = `
  *[_type == "miniGallery"][0]{
    _id,
    images[] {
      _key,
      asset->{
        _id,
        url,
        metadata { dimensions }
      }
    }
  }
`;

const areaHighlightQuery = `
  *[_type == "areaHighlight"][0]{
    _id,
    images[] {
      altText,
      image {
        asset->{
          _id,
          url,
          metadata { dimensions }
        }
      }
    }
  }
`;

export async function getAreaHighlights() {
  return sanityClient.fetch<AreaHighlight | null>(
    areaHighlightQuery,
    {},
    { next: { revalidate: 300 } },
  );
}

export async function getGallery() {
  return sanityClient.fetch<Gallery | null>(
    galleryQuery,
    {},
    { next: { revalidate: 300 } },
  );
}

export async function getHero() {
  return sanityClient.fetch<Hero | null>(
    heroQuery,
    {},
    { next: { revalidate: 300 } },
  );
}

export async function getHomeSections() {
  return sanityClient.fetch<HomeSection[]>(
    homeSectionsQuery,
    {},
    { next: { revalidate: 300 } },
  );
}

export async function getMiniGallery() {
  return sanityClient.fetch<MiniGallery | null>(
    miniGalleryQuery,
    {},
    { next: { revalidate: 300 } },
  );
}

// Block notes are owner-only, so they are not part of the projection.
const pricingConfigQuery = `
  *[_id == "pricingConfig"][0]{
    "periods": coalesce(periods[defined(startDate) && defined(endDate) && defined(pricePerNight)]{
      _key, label, startDate, endDate, pricePerNight,
      "priority": coalesce(priority, 1),
      "isPromotion": coalesce(isPromotion, false)
    }, []),
    "blocks": coalesce(blocks[defined(startDate) && defined(endDate)]{ _key, startDate, endDate }, []),
    settings
  }
`;

type PricingConfigResult = Omit<PricingConfig, "settings"> & {
  settings?: Partial<BookingSettings> | null;
};

export async function getPricingConfig(): Promise<PricingConfig | null> {
  const result = await sanityClient.fetch<PricingConfigResult | null>(
    pricingConfigQuery,
    {},
    { next: { revalidate: 300, tags: ["pricing"] } },
  );
  if (!result) return null;
  return {
    periods: result.periods,
    blocks: result.blocks,
    settings: { ...DEFAULT_BOOKING_SETTINGS, ...(result.settings ?? {}) },
  };
}

const mediaImageProjection = `{
  altText,
  image {
    asset->{
      _id,
      url,
      metadata { dimensions }
    }
  }
}`;

const villaPageQuery = `
  *[_type == "villaPage"][0]{
    _id,
    heroNavInteriorsImage ${mediaImageProjection},
    heroNavOutdoorsImage ${mediaImageProjection},
    roomImages[] {
      _key,
      roomKey,
      coverImage {
        altText,
        image {
          asset->{
            _id,
            url,
            metadata { dimensions }
          }
        }
      },
      galleryImages[] {
        altText,
        image {
          asset->{
            _id,
            url,
            metadata { dimensions }
          }
        }
      }
    },
    exteriorImages[] {
      _key,
      sectionKey,
      image {
        altText,
        image {
          asset->{
            _id,
            url,
            metadata { dimensions }
          }
        }
      }
    }
  }
`;

export async function getVillaPage() {
  return sanityClient.fetch<VillaPage | null>(
    villaPageQuery,
    {},
    { next: { revalidate: 300 } },
  );
}

export type LocationImageSet = {
  _key: string;
  locationKey: string;
  images: MediaImage[];
};

export type LocationPage = {
  _id: string;
  heroImage?: MediaImage;
  beaches?: LocationImageSet[];
  towns?: LocationImageSet[];
  nature?: LocationImageSet[];
  archaeology?: LocationImageSet[];
  dayTrips?: LocationImageSet[];
  diving?: LocationImageSet[];
};

const locationPageQuery = `
  *[_type == "locationPage"][0]{
    _id,
    heroImage ${mediaImageProjection},
    beaches[] {
      _key,
      locationKey,
      images[] ${mediaImageProjection}
    },
    towns[] {
      _key,
      locationKey,
      images[] ${mediaImageProjection}
    },
    nature[] {
      _key,
      locationKey,
      images[] ${mediaImageProjection}
    },
    archaeology[] {
      _key,
      locationKey,
      images[] ${mediaImageProjection}
    },
    dayTrips[] {
      _key,
      locationKey,
      images[] ${mediaImageProjection}
    },
    diving[] {
      _key,
      locationKey,
      images[] ${mediaImageProjection}
    }
  }
`;

export async function getLocationPage() {
  return sanityClient.fetch<LocationPage | null>(
    locationPageQuery,
    {},
    { next: { revalidate: 300 } },
  );
}

export type HomeImage = {
  altText: string;
  image: MediaImage["image"] & {
    hotspot?: { x: number; y: number } | null;
  };
};

export type HomePage = {
  heroDesktopPoster?: HomeImage | null;
  heroMobile?: HomeImage | null;
  heroVideoUrl?: string | null;
  heroVideoLightUrl?: string | null;
  verandas?: HomeImage | null;
  villa?: HomeImage | null;
  garden?: HomeImage | null;
  beaches?: HomeImage | null;
  location?: HomeImage | null;
  tiles?: {
    outdoorKitchen?: HomeImage | null;
    sportsCourt?: HomeImage | null;
    bedrooms?: HomeImage | null;
    relaxationArea?: HomeImage | null;
  } | null;
  gallery?: Array<HomeImage & { _key: string }> | null;
  hostPhoto?: HomeImage | null;
};

const homeImage = `{
  altText,
  image {
    hotspot,
    asset->{ _id, url, metadata { dimensions } }
  }
}`;

const homePageQuery = `
  *[_id == "homePage"][0]{
    heroDesktopPoster ${homeImage},
    heroMobile ${homeImage},
    "heroVideoUrl": heroVideo.asset->url,
    "heroVideoLightUrl": heroVideoLight.asset->url,
    verandas ${homeImage},
    villa ${homeImage},
    garden ${homeImage},
    beaches ${homeImage},
    location ${homeImage},
    tiles {
      outdoorKitchen ${homeImage},
      sportsCourt ${homeImage},
      bedrooms ${homeImage},
      relaxationArea ${homeImage}
    },
    gallery[defined(image.asset)]{ _key, ...${homeImage} },
    hostPhoto ${homeImage}
  }
`;

export async function getHomePage() {
  return sanityClient.fetch<HomePage | null>(
    homePageQuery,
    {},
    { next: { revalidate: 300 } },
  );
}
