export interface CheckoutDetails {
  name: string;
  email: string;
  slot: string;
}
export type CheckoutErrors = Partial<Record<keyof CheckoutDetails, string>>;

export const PICKUP_TIMES = [
  "Morning (8–10 am)",
  "Midday (12–2 pm)",
  "Evening (4–6 pm)",
];

const emailFormat = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;

// Returns one message per invalid field. An empty object means it is valid.
export function validateCheckout({
  name,
  email,
  slot,
}: CheckoutDetails): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (name.trim().length < 2)
    errors.name = "Enter at least two characters for the pickup name.";
  if (!emailFormat.test(email.trim()))
    errors.email = "Use an email like robin@example.com.";
  if (!PICKUP_TIMES.includes(slot)) errors.slot = "Choose a pickup window.";
  return errors;
}
