import { and, eq, gt, inArray, isNull, or } from "drizzle-orm";
import { NextResponse } from "next/server";
import { findPublicUnit } from "@/content/units";
import { db } from "@/db";
import { blocks, bookings } from "@/db/schema";
import { todayInRome } from "@/lib/dates";

export const dynamic = "force-dynamic";

/** Nights that cannot be booked for one apartment, as [first night, morning after the last night]
    pairs. Dates only: nothing about who booked. The booking itself is always checked again on the server. */
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("unit") ?? "";
  if (!findPublicUnit(slug)) return NextResponse.json({ taken: [] }, { status: 404 });
  const today = todayInRome();
  const now = Date.now();
  const [booked, closed] = await Promise.all([
    db
      .select({ start: bookings.checkIn, end: bookings.checkOut })
      .from(bookings)
      .where(
        and(
          eq(bookings.unitId, slug),
          gt(bookings.checkOut, today),
          or(inArray(bookings.status, ["confirmed", "checked_in"]), and(eq(bookings.status, "pending"), or(isNull(bookings.holdExpiresAt), gt(bookings.holdExpiresAt, now)))),
        ),
      ),
    db.select({ start: blocks.startDate, end: blocks.endDate }).from(blocks).where(and(eq(blocks.unitId, slug), gt(blocks.endDate, today))),
  ]);
  return NextResponse.json({ taken: [...booked, ...closed].map((r) => [r.start, r.end]) }, { headers: { "Cache-Control": "no-store" } });
}
