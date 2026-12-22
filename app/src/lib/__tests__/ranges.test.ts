import { describe, expect, it } from "vitest";
import {
  blocksToRanges,
  buildDisabledMatcher,
  findStayProblem,
  mergeRanges,
  villaDate,
} from "@/lib/availability/ranges";
import {
  DEFAULT_BOOKING_SETTINGS,
  type PricingConfig,
} from "@/lib/sanity/queries";

const config: PricingConfig = {
  periods: [
    {
      _key: "s",
      label: "Lato",
      startDate: "2027-06-01",
      endDate: "2027-08-31",
      pricePerNight: 1215,
      priority: 1,
    },
  ],
  blocks: [],
  settings: DEFAULT_BOOKING_SETTINGS,
};
const busy = [{ from: "2027-06-27", to: "2027-07-06" }];
const today = "2027-01-01";

describe("mergeRanges", () => {
  it("merges overlapping and touching ranges", () => {
    expect(
      mergeRanges([
        { from: "2027-07-10", to: "2027-07-15" },
        { from: "2027-07-01", to: "2027-07-10" },
        { from: "2027-07-12", to: "2027-07-20" },
        { from: "2027-08-01", to: "2027-08-02" },
      ]),
    ).toEqual([
      { from: "2027-07-01", to: "2027-07-20" },
      { from: "2027-08-01", to: "2027-08-02" },
    ]);
  });

  it("turns inclusive CMS blocks into exclusive ranges", () => {
    expect(
      blocksToRanges([
        { _key: "b", startDate: "2027-09-01", endDate: "2027-09-07" },
      ]),
    ).toEqual([{ from: "2027-09-01", to: "2027-09-08" }]);
  });
});

describe("findStayProblem", () => {
  it("accepts a stay that departs on another stay's arrival day", () => {
    expect(
      findStayProblem("2027-06-20", "2027-06-27", config, busy, today),
    ).toBeNull();
  });

  it("accepts a stay that arrives on another stay's departure day", () => {
    expect(
      findStayProblem("2027-07-06", "2027-07-13", config, busy, today),
    ).toBeNull();
  });

  it("rejects a stay overlapping a reservation", () => {
    expect(
      findStayProblem("2027-06-25", "2027-07-03", config, busy, today),
    ).toBe("unavailable");
  });

  it("enforces the minimum nights setting", () => {
    expect(
      findStayProblem("2027-06-01", "2027-06-06", config, busy, today),
    ).toBe("minNights");
  });

  it("rejects unpriced nights", () => {
    expect(
      findStayProblem("2027-08-28", "2027-09-04", config, busy, today),
    ).toBe("unavailable");
  });
});

describe("calendar disabled matcher", () => {
  const day = (iso: string) => {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
  };

  it("disables busy nights as arrival days", () => {
    const disabled = buildDisabledMatcher(config, busy, undefined);
    expect(disabled(day("2027-06-27"))).toBe(true);
    expect(disabled(day("2027-07-06"))).toBe(false);
  });

  it("allows the first busy night as departure once an arrival is picked", () => {
    const disabled = buildDisabledMatcher(config, busy, {
      from: day("2027-06-20"),
    });
    expect(disabled(day("2027-06-27"))).toBe(false);
    expect(disabled(day("2027-06-28"))).toBe(true);
  });

  it("allows an unpriced day as departure after the last priced night", () => {
    const disabled = buildDisabledMatcher(config, [], {
      from: day("2027-08-25"),
    });
    expect(disabled(day("2027-09-01"))).toBe(false);
    expect(disabled(day("2027-09-02"))).toBe(true);
  });
});

describe("villaDate", () => {
  it("reads an instant as the calendar day in Sardinia", () => {
    // 23:30 UTC on 31 Dec is already 1 Jan in Rome.
    expect(villaDate(new Date(Date.UTC(2026, 11, 31, 23, 30)))).toBe(
      "2027-01-01",
    );
  });
});
