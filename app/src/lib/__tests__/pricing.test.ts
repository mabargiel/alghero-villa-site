import { describe, expect, it } from "vitest";
import {
  findSamePriorityOverlaps,
  priceStay,
  resolveNight,
  type PricePeriod,
} from "@/lib/pricing";

const period = (
  label: string,
  startDate: string,
  endDate: string,
  pricePerNight: number,
  priority = 1,
  isPromotion = false,
): PricePeriod => ({
  _key: label,
  label,
  startDate,
  endDate,
  pricePerNight,
  priority,
  isPromotion,
});

const summer = period("Lato", "2027-07-01", "2027-08-31", 1215);
const june = period("Czerwiec", "2027-06-01", "2027-06-30", 945);
const promo = period("Promocja", "2027-07-10", "2027-07-12", 1000, 2, true);
const lateAugust = period(
  "Koniec sierpnia",
  "2027-08-30",
  "2027-08-31",
  945,
  2,
);

describe("resolveNight", () => {
  it("uses the only covering period", () => {
    expect(resolveNight("2027-07-05", [summer])?.price).toBe(1215);
  });

  it("lets the higher priority win on overlap", () => {
    const night = resolveNight("2027-07-11", [summer, promo]);
    expect(night?.price).toBe(1000);
    expect(night?.period.label).toBe("Promocja");
    expect(night?.overridden.map((p) => p.label)).toEqual(["Lato"]);
  });

  it("gives promotions the overridden price as the original", () => {
    expect(resolveNight("2027-07-11", [summer, promo])?.originalPrice).toBe(
      1215,
    );
  });

  it("gives no original price to non-promotion overrides", () => {
    const night = resolveNight("2027-08-30", [summer, lateAugust]);
    expect(night?.price).toBe(945);
    expect(night?.originalPrice).toBeUndefined();
  });

  it("treats the last night as inclusive and returns null outside periods", () => {
    expect(resolveNight("2027-08-31", [summer])?.price).toBe(1215);
    expect(resolveNight("2027-09-01", [summer])).toBeNull();
  });
});

describe("priceStay", () => {
  it("adds the cleaning fee: 7 × 1215 + 450 = 8955", () => {
    const stay = priceStay("2027-07-01", "2027-07-08", [summer], 450);
    expect(stay?.nights).toBe(7);
    expect(stay?.nightsTotal).toBe(8505);
    expect(stay?.total).toBe(8955);
    expect(stay?.hasPromotion).toBe(false);
  });

  it("prices each night at its own season across a boundary", () => {
    const stay = priceStay("2027-06-28", "2027-07-05", [june, summer], 450);
    expect(stay?.segments.map((s) => [s.label, s.nights])).toEqual([
      ["Czerwiec", 3],
      ["Lato", 4],
    ]);
    expect(stay?.nightsTotal).toBe(3 * 945 + 4 * 1215);
  });

  it("splits promotion segments with the original total", () => {
    const stay = priceStay("2027-07-08", "2027-07-15", [summer, promo], 450);
    const promoSegment = stay?.segments.find((s) => s.isPromotion);
    expect(promoSegment).toMatchObject({
      startDate: "2027-07-10",
      endDate: "2027-07-13",
      nights: 3,
      total: 3000,
      originalTotal: 3645,
    });
    expect(stay?.hasPromotion).toBe(true);
  });

  it("returns null when a night has no price", () => {
    expect(priceStay("2027-08-28", "2027-09-04", [summer], 450)).toBeNull();
  });

  it("returns null for empty or reversed ranges", () => {
    expect(priceStay("2027-07-05", "2027-07-05", [summer], 450)).toBeNull();
  });
});

describe("findSamePriorityOverlaps", () => {
  it("flags same-priority overlaps only", () => {
    const clash = period("Lato bis", "2027-08-31", "2027-09-10", 900);
    expect(findSamePriorityOverlaps([summer, promo])).toEqual([]);
    expect(findSamePriorityOverlaps([summer, clash])).toHaveLength(1);
  });
});
