import type { Department, Role, TicketKind } from "@/db/schema";

/* Who may do what in the back office. Every staff page and every server
   action checks one of these; the navigation is only a convenience. */

export type Permission =
  | "dashboard" // arrivals, departures, queue counts
  | "reservations" // see and manage bookings and guest contact details
  | "payments" // record a payment taken at the property
  | "refunds" // send money back
  | "revenue" // see takings
  | "tickets" // work the request queues this role can see
  | "housekeeping" // the cleaning board
  | "units" // rates, availability, closed dates
  | "team" // create staff, change roles
  | "settings" // payment methods, bank details, stay times
  | "audit"; // activity log

const GRANTS: Record<Role, Permission[]> = {
  guest: [],
  cleaner: ["housekeeping", "tickets"],
  server: ["tickets"],
  manager: ["dashboard", "reservations", "payments", "tickets", "housekeeping"],
  owner: [
    "dashboard",
    "reservations",
    "payments",
    "refunds",
    "revenue",
    "tickets",
    "housekeeping",
    "units",
    "team",
    "settings",
    "audit",
  ],
};

export const STAFF_ROLES: Role[] = ["owner", "manager", "server", "cleaner"];

export function isStaff(role: Role): boolean {
  return role !== "guest";
}

export function can(role: Role, permission: Permission): boolean {
  return GRANTS[role].includes(permission);
}

/** Which tickets a role may open. Complaints and website enquiries carry guest
    contact details and stay with the owner and manager. */
export function canSeeTicket(role: Role, ticket: { kind: TicketKind; department: Department }): boolean {
  if (role === "owner" || role === "manager") return true;
  if (ticket.kind !== "service") return false;
  if (role === "server") return ticket.department === "service";
  if (role === "cleaner") return ticket.department === "housekeeping" || ticket.department === "maintenance";
  return false;
}

export function visibleDepartments(role: Role): Department[] {
  if (role === "owner" || role === "manager") return ["service", "housekeeping", "maintenance", "front_desk"];
  if (role === "server") return ["service"];
  if (role === "cleaner") return ["housekeeping", "maintenance"];
  return [];
}

export function staffHome(role: Role): string {
  if (role === "server") return "/staff/requests";
  if (role === "cleaner") return "/staff/housekeeping";
  return "/staff";
}

export const ROLE_LABELS: Record<Role, string> = {
  guest: "Guest",
  cleaner: "Housekeeping",
  server: "Service",
  manager: "Manager",
  owner: "Owner",
};

export const ROLE_DESCRIPTIONS: Record<Exclude<Role, "guest">, string> = {
  owner: "Everything: reservations, payments and refunds, rates, team, settings, activity log.",
  manager: "Reservations, guest requests and complaints, recording payments, housekeeping. No rates, team or refunds.",
  server: "The service queue only: food, drink and delivery requests with the apartment and guest first name.",
  cleaner: "The housekeeping board and housekeeping or maintenance requests. No guest contact details or payments.",
};
