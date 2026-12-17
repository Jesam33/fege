/**
 * Opens WhatsApp and saves a record for the admin. The record is fire-and-forget:
 * if saving fails the customer must still reach WhatsApp.
 */
export function openWhatsApp(phone: string, message: string, record: { url: string; body: unknown }) {
  fetch(record.url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(record.body),
    keepalive: true, // survives the phone switching to the WhatsApp app
  }).catch(() => {});
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank");
}

export function newOrderReference() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 characters, no 0/O or 1/I
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return "FG-" + Array.from(bytes, (b) => alphabet[b % 32]).join("");
}
