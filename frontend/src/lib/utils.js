/**
 * Utility helper to join conditional CSS/Tailwind classes cleanly.
 */
export function cn(...inputs) {
  return inputs.filter(Boolean).join(" ");
}
