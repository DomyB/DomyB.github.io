import { describe, expect, it } from "vitest";
import { addDays, formatMoney, isIsoDate, nightsBetween, parseMoneyToCents } from "@/lib/dates";
import { hashPassword, hashToken, newBookingRef, passwordProblem, verifyPassword } from "@/lib/password";
import { can, canSeeTicket, staffHome } from "@/lib/permissions";
import { quoteStay } from "@/lib/pricing";
import { safeNext } from "@/lib/safe-next";

const unit = { nightlyRateCents: 15000, minNights: 2, maxGuests: 3, bookable: true };
const stay = (checkIn: string, checkOut: string, adults = 2, children = 0) => ({ checkIn, checkOut, adults, children });

describe("dates and money", () => {
  it("validates ISO dates strictly", () => {
    expect(isIsoDate("2027-02-28")).toBe(true);
    expect(isIsoDate("2027-02-30")).toBe(false);
    expect(isIsoDate("27-02-28")).toBe(false);
    expect(isIsoDate(undefined)).toBe(false);
  });
  it("counts nights across month ends and daylight-saving changes", () => {
    expect(nightsBetween("2027-03-27", "2027-03-29")).toBe(2); // clocks change in Rome on the 28th
    expect(nightsBetween("2027-12-30", "2028-01-02")).toBe(3);
    expect(addDays("2028-02-28", 2)).toBe("2028-03-01"); // leap year
  });
  it("parses staff-typed amounts", () => {
    expect(parseMoneyToCents("250")).toBe(25000);
    expect(parseMoneyToCents("250,50")).toBe(25050);
    expect(parseMoneyToCents("€ 1200.5")).toBe(120050);
    expect(parseMoneyToCents("12.345")).toBeNull();
    expect(parseMoneyToCents("abc")).toBeNull();
    expect(parseMoneyToCents("-5")).toBeNull();
    expect(formatMoney(25050)).toContain("250.50");
  });
});

describe("quoteStay", () => {
  const today = "2027-01-10";
  it("prices nights × rate", () => {
    expect(quoteStay(unit, stay("2027-02-01", "2027-02-04"), today)).toEqual({ ok: true, nights: 3, nightlyRateCents: 15000, totalCents: 45000 });
  });
  it("rejects past arrivals, reversed dates and short stays", () => {
    expect(quoteStay(unit, stay("2027-01-09", "2027-01-12"), today)).toMatchObject({ ok: false, code: "in_past" });
    expect(quoteStay(unit, stay("2027-02-04", "2027-02-04"), today)).toMatchObject({ ok: false, code: "order" });
    expect(quoteStay(unit, stay("2027-02-01", "2027-02-02"), today)).toMatchObject({ ok: false, code: "min_nights" });
    expect(quoteStay(unit, stay("2027-02-01", "2027-06-01"), today)).toMatchObject({ ok: false, code: "too_long" });
    expect(quoteStay(unit, stay("nope", "2027-02-02"), today)).toMatchObject({ ok: false, code: "dates_invalid" });
  });
  it("enforces capacity", () => {
    expect(quoteStay(unit, stay("2027-02-01", "2027-02-04", 2, 2), today)).toMatchObject({ ok: false, code: "guests" });
    expect(quoteStay(unit, stay("2027-02-01", "2027-02-04", 0, 1), today)).toMatchObject({ ok: false, code: "guests" });
  });
  it("never quotes a unit without a rate or closed for booking", () => {
    expect(quoteStay({ ...unit, nightlyRateCents: null }, stay("2027-02-01", "2027-02-04"), today)).toMatchObject({ ok: false, code: "not_bookable" });
    expect(quoteStay({ ...unit, bookable: false }, stay("2027-02-01", "2027-02-04"), today)).toMatchObject({ ok: false, code: "not_bookable" });
  });
});

describe("passwords and tokens", () => {
  it("hashes with a per-password salt and verifies", async () => {
    const a = await hashPassword("correct horse battery");
    const b = await hashPassword("correct horse battery");
    expect(a).not.toBe(b);
    expect(await verifyPassword("correct horse battery", a)).toBe(true);
    expect(await verifyPassword("wrong horse battery", a)).toBe(false);
    expect(await verifyPassword("x", "garbage")).toBe(false);
  });
  it("applies the password policy", () => {
    expect(passwordProblem("short")).toBeTruthy();
    expect(passwordProblem("aaaaaaaaaaaa")).toBeTruthy();
    expect(passwordProblem("a-decent-passphrase")).toBeNull();
  });
  it("makes readable booking references and stable token hashes", () => {
    expect(newBookingRef()).toMatch(/^EE-[A-HJ-NP-Z2-9]{6}$/);
    expect(hashToken("abc")).toBe(hashToken("abc"));
  });
});

describe("permissions", () => {
  it("keeps money and guest data with the owner and manager", () => {
    expect(can("owner", "refunds")).toBe(true);
    expect(can("manager", "refunds")).toBe(false);
    expect(can("manager", "payments")).toBe(true);
    for (const role of ["server", "cleaner"] as const) {
      expect(can(role, "reservations")).toBe(false);
      expect(can(role, "payments")).toBe(false);
      expect(can(role, "team")).toBe(false);
    }
    expect(can("guest", "tickets")).toBe(false);
    expect(can("manager", "team")).toBe(false);
    expect(can("manager", "units")).toBe(false);
  });
  it("routes tickets to the right queue", () => {
    const food = { kind: "service", department: "service" } as const;
    const towels = { kind: "service", department: "housekeeping" } as const;
    const complaint = { kind: "complaint", department: "front_desk" } as const;
    expect(canSeeTicket("server", food)).toBe(true);
    expect(canSeeTicket("server", towels)).toBe(false);
    expect(canSeeTicket("cleaner", towels)).toBe(true);
    expect(canSeeTicket("cleaner", food)).toBe(false);
    expect(canSeeTicket("server", complaint)).toBe(false);
    expect(canSeeTicket("cleaner", complaint)).toBe(false);
    expect(canSeeTicket("manager", complaint)).toBe(true);
    expect(canSeeTicket("guest", food)).toBe(false);
    expect(staffHome("cleaner")).toBe("/staff/housekeeping");
  });
});

describe("safeNext", () => {
  it("only allows same-site paths", () => {
    expect(safeNext("/account/bookings/EE-ABC", "/account")).toBe("/account/bookings/EE-ABC");
    expect(safeNext("https://evil.example", "/account")).toBe("/account");
    expect(safeNext("//evil.example", "/account")).toBe("/account");
    expect(safeNext("/\\evil.example", "/account")).toBe("/account");
    expect(safeNext(undefined, "/account")).toBe("/account");
  });
});
