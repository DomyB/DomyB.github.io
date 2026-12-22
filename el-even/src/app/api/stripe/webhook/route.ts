import type Stripe from "stripe";
import { applyCheckoutSession, applyRefund, expireCheckoutSession, failCheckoutSession, stripe } from "@/lib/payments";

/* Stripe calls this endpoint when a payment changes state. It is the source of
   truth for confirming bookings: the guest's browser returning from checkout is
   never trusted on its own. Configure the endpoint in the Stripe dashboard for:
   checkout.session.completed, checkout.session.async_payment_succeeded,
   checkout.session.async_payment_failed, checkout.session.expired, refund.created */

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!process.env.STRIPE_SECRET_KEY || !secret) return new Response("Stripe is not configured", { status: 503 });

  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response("Missing signature", { status: 400 });

  let event: Stripe.Event;
  try {
    event = await stripe().webhooks.constructEventAsync(await request.text(), signature, secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        await applyCheckoutSession(event.data.object);
        break;
      case "checkout.session.async_payment_failed":
        await failCheckoutSession(event.data.object);
        break;
      case "checkout.session.expired":
        await expireCheckoutSession(event.data.object);
        break;
      case "refund.created":
      case "refund.updated":
        await applyRefund(event.data.object);
        break;
    }
  } catch (e) {
    console.error(`Stripe webhook ${event.type} failed`, e);
    return new Response("Handler error", { status: 500 }); // Stripe retries
  }
  return Response.json({ received: true });
}
