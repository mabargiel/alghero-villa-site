import { beforeEach, describe, expect, it, vi } from "vitest";

const send = vi.fn();
const getAvailability = vi.fn();

vi.mock("resend", () => ({
  Resend: vi.fn(() => ({ emails: { send } })),
}));
vi.mock("@/lib/availability", () => ({
  AVAILABILITY_TAG: "availability",
  getAvailability,
}));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));
vi.mock("@/lib/meta/conversions-api", () => ({ sendLeadEvent: vi.fn() }));
vi.mock("@/lib/sanity/queries", async () => {
  const actual = await vi.importActual<typeof import("@/lib/sanity/queries")>(
    "@/lib/sanity/queries",
  );
  return {
    ...actual,
    getPricingConfig: vi.fn(async () => ({
      periods: [
        {
          _key: "s",
          label: "Lato 2027",
          startDate: "2099-07-01",
          endDate: "2099-08-31",
          pricePerNight: 1215,
          priority: 1,
        },
      ],
      blocks: [],
      settings: actual.DEFAULT_BOOKING_SETTINGS,
    })),
  };
});

process.env.RESEND_API_KEY = "test";
process.env.CONTACT_TO_EMAIL = "owner@example.com";

const { POST } = await import("../route");

const valid = {
  arriveDate: "2099-07-03",
  leaveDate: "2099-07-10",
  adults: 4,
  children: 2,
  childrenAges: [5, 9],
  firstName: "Maria",
  email: "maria@example.com",
  phone: "+48 500 290 390",
  acceptTerms: true,
  locale: "en",
};

let ip = 0;
function post(body: object) {
  ip += 1;
  return POST(
    new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "x-forwarded-for": `10.0.0.${ip}` },
      body: JSON.stringify(body),
    }),
  );
}

beforeEach(() => {
  send.mockReset().mockResolvedValue({ error: null });
  getAvailability.mockReset().mockResolvedValue({ busy: [], verified: true });
});

describe("POST /api/contact", () => {
  it("sends both emails for a valid request", async () => {
    const response = await post(valid);
    expect(response.status).toBe(200);
    expect(send).toHaveBeenCalledTimes(2);
    const [owner, guest] = send.mock.calls.map(([args]) => args);
    expect(owner.subject).toBe(
      "Booking request: 3 Jul–10 Jul 2099 · 6 guests · Maria",
    );
    expect(guest.subject).toBe("Your booking request – Villa Monte Calvia");
  });

  it("re-reads the feed without cache and rejects busy dates with 409", async () => {
    getAvailability.mockResolvedValue({
      busy: [{ from: "2099-07-08", to: "2099-07-15" }],
      verified: true,
    });
    const response = await post(valid);
    expect(getAvailability).toHaveBeenCalledWith(
      expect.objectContaining({ fresh: true }),
    );
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ code: "dates_unavailable" });
    expect(send).not.toHaveBeenCalled();
  });

  it("accepts the request when the feed cannot be read", async () => {
    getAvailability.mockResolvedValue({ busy: [], verified: false });
    const response = await post(valid);
    expect(response.status).toBe(200);
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("rejects unpriced nights", async () => {
    const response = await post({
      ...valid,
      leaveDate: "2099-09-05",
      arriveDate: "2099-08-29",
    });
    expect(response.status).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });

  it("rejects stays shorter than the minimum", async () => {
    const response = await post({ ...valid, leaveDate: "2099-07-08" });
    expect(response.status).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });

  it("requires a phone and acceptance of terms", async () => {
    expect((await post({ ...valid, phone: "" })).status).toBe(400);
    expect((await post({ ...valid, acceptTerms: false })).status).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });

  it("rejects parties above the limit", async () => {
    const response = await post({
      ...valid,
      adults: 10,
      children: 3,
      childrenAges: [1, 2, 3],
    });
    expect(response.status).toBe(400);
  });
});
