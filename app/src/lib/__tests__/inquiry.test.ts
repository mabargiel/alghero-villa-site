import { describe, expect, it } from "vitest";
import {
  findContactProblems,
  findPartyProblem,
  isValidPhone,
  resizeAges,
} from "@/lib/inquiry";
import { DEFAULT_BOOKING_SETTINGS } from "@/lib/sanity/queries";

const settings = DEFAULT_BOOKING_SETTINGS;

describe("findPartyProblem", () => {
  it("accepts 10 adults and 2 children with ages", () => {
    expect(
      findPartyProblem(
        { adults: 10, children: 2, childrenAges: [3, 12] },
        settings,
      ),
    ).toBeNull();
  });

  it("rejects more than 10 adults", () => {
    expect(
      findPartyProblem({ adults: 11, children: 0, childrenAges: [] }, settings),
    ).toBe("tooMany");
  });

  it("rejects more than 12 people in total", () => {
    expect(
      findPartyProblem(
        { adults: 10, children: 3, childrenAges: [1, 2, 3] },
        settings,
      ),
    ).toBe("tooMany");
  });

  it("requires an age from 0 to 17 for every child", () => {
    expect(
      findPartyProblem(
        { adults: 2, children: 2, childrenAges: [4, null] },
        settings,
      ),
    ).toBe("childAge");
    expect(
      findPartyProblem(
        { adults: 2, children: 1, childrenAges: [18] },
        settings,
      ),
    ).toBe("childAge");
  });

  it("requires at least one adult", () => {
    expect(
      findPartyProblem({ adults: 0, children: 0, childrenAges: [] }, settings),
    ).toBe("adults");
  });
});

describe("findContactProblems", () => {
  const valid = {
    firstName: "Maria",
    email: "maria@example.com",
    phone: "+48 500 290 390",
    acceptTerms: true,
  };

  it("accepts a complete request", () => {
    expect(findContactProblems(valid)).toEqual([]);
  });

  it("requires phone and acceptance of terms", () => {
    expect(
      findContactProblems({ ...valid, phone: "", acceptTerms: false }),
    ).toEqual(["phone", "acceptTerms"]);
  });

  it("validates phone numbers", () => {
    expect(isValidPhone("+39 320 717 1841")).toBe(true);
    expect(isValidPhone("abc")).toBe(false);
    expect(isValidPhone("12")).toBe(false);
  });
});

describe("resizeAges", () => {
  it("keeps known ages and pads with nulls", () => {
    expect(resizeAges([4, 7], 3)).toEqual([4, 7, null]);
    expect(resizeAges([4, 7], 1)).toEqual([4]);
  });
});
