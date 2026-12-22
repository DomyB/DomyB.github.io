import { eq, sql } from "drizzle-orm";
import { db, writeTransaction } from "@/db";
import { ticketMessages, tickets, type Department, type Ticket, type TicketKind, type TicketStatus } from "@/db/schema";
import type { Locale } from "@/i18n/config";
import { newId } from "./password";

export type NewTicket = {
  kind: TicketKind;
  department: Department;
  urgent?: boolean;
  subject: string;
  body: string;
  bookingId: string | null;
  unitId: string | null;
  userId: string | null;
  contactName: string;
  contactEmail: string | null;
  /** The language to reply in by email. Defaults to English. */
  locale?: Locale;
};

export async function createTicket(input: NewTicket): Promise<Ticket> {
  return writeTransaction(
    async (tx) => {
      const [{ next }] = await tx.select({ next: sql<number>`(coalesce(max(${tickets.number}), 1000) + 1)::int` }).from(tickets);
      const [ticket] = await tx
        .insert(tickets)
        .values({ id: newId(), number: Number(next), ...input, urgent: input.urgent ?? false })
        .returning();
      return ticket;
    },
  );
}

export async function addTicketMessage(input: {
  ticketId: string;
  authorId: string | null;
  authorName: string;
  fromStaff: boolean;
  internal?: boolean;
  body: string;
}): Promise<void> {
  await db.insert(ticketMessages).values({ id: newId(), ...input, internal: input.internal ?? false });
  await db.update(tickets).set({ updatedAt: Date.now() }).where(eq(tickets.id, input.ticketId));
}

export async function setTicketStatus(ticketId: string, status: TicketStatus): Promise<void> {
  await db.update(tickets).set({ status, updatedAt: Date.now() }).where(eq(tickets.id, ticketId));
}

/** What a guest in house can ask for, and which team receives it.
    Labels and hints are in the messages, under common.ticket.categories. */
export const SERVICE_CATEGORIES: { value: "service" | "housekeeping" | "maintenance" | "front_desk"; department: Department }[] = [
  { value: "service", department: "service" },
  { value: "housekeeping", department: "housekeeping" },
  { value: "maintenance", department: "maintenance" },
  { value: "front_desk", department: "front_desk" },
];
