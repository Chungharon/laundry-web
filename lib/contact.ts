import { site } from '@/data/site'

/** Opens a WhatsApp chat with Laundry Hub, with a message already typed. */
export function whatsappLink(message = site.contact.whatsappMessage) {
  return `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(message)}`
}
