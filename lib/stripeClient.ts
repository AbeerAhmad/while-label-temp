import Stripe from "stripe";

const stripeClient = new Stripe(String(process.env.STRIPE_SECRET_KEY), {
  apiVersion: "2022-11-15",
});

export default stripeClient;
