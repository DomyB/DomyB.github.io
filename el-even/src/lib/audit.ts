import { db } from "@/db";
import { audit } from "@/db/schema";
import { newId } from "./password";

export type Actor = { id: string | null; name: string };

export const SYSTEM: Actor = { id: null, name: "System" };

/** Records who did what in the back office. Failures never block the action itself. */
export async function logActivity(actor: Actor, action: string, entity: string, entityId?: string | null, detail?: string) {
  try {
    await db.insert(audit).values({
      id: newId(),
      actorId: actor.id,
      actorName: actor.name,
      action,
      entity,
      entityId: entityId ?? null,
      detail: detail ?? null,
    });
  } catch (e) {
    console.error("Could not write the activity log", e);
  }
}
