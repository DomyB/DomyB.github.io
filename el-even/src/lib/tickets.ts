import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { ticketMessages, tickets, type Department, type Ticket, type TicketKind, type TicketStatus } from "@/db/schema";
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
};

export async function createTicket(input: NewTicket): Promise<Ticket> {
  return db.transaction(
    async (tx) => {
      const [{ next }] = await tx.select({ next: sql<number>`coalesce(max(${tickets.number}), 1000) + 1` }).from(tickets);
      const [ticket] = await tx
        .insert(tickets)
        .values({ id: newId(), number: Number(next), ...input, urgent: input.urgent ?? false })
        .returning();
      return ticket;
    },
    { behavior: "immediate" },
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

/** What a guest in house can ask for, and which team receives it. */
export const SERVICE_CATEGORIES: { value: string; label: string; department: Department; hint: string }[] = [
  { value: "service", label: "Food, drink or a delivery to the apartment", department: "service", hint: "Tell us what you would like and when." },
  { value: "housekeeping", label: "Housekeeping, linen or towels", department: "housekeeping", hint: "For example fresh towels or a tidy-up." },
  { value: "maintenance", label: "Something needs fixing", department: "maintenance", hint: "Describe what is not working and where." },
  { value: "front_desk", label: "Anything else", department: "front_desk", hint: "Transfers, late arrival, questions about your stay." },
];

export const KIND_LABELS: Record<TicketKind, string> = { service: "Request", complaint: "Complaint", enquiry: "Enquiry" };

export const DEPARTMENT_LABELS: Record<Department, string> = {
  service: "Service",
  housekeeping: "Housekeeping",
  maintenance: "Maintenance",
  front_desk: "Front desk",
};

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = { open: "New", in_progress: "In progress", done: "Done", closed: "Closed" };
