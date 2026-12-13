import type { Address } from "@/lib/db";
import { normalizePostcode } from "@/lib/postcode";

/** A row of postcode boxes printed on the card, in mm from the card's top-left corner. */
type PostcodeBoxes = { centers: number[]; y: number; width: number; height: number };

/** Something already printed on the card, in mm from its top-left corner. */
type PrintedArea = { label: string; x: number; y: number; width: number; height: number };

/** Where things go on the address side of a 100 × 148 mm postcard, measured from scans of real cards. */
export type Template = {
  label: string;
  /** Shown as outlines in on-screen previews only. */
  printed: PrintedArea[];
  recipientPostcode: PostcodeBoxes;
  senderPostcode: PostcodeBoxes;
  /** Lowest point recipient text may reach. */
  recipientBottom: number;
  /** The sender's address and name sit in this band on the left. */
  sender: { top: number; bottom: number };
};

const SENDER_CENTERS = [7.7, 11.7, 15.7, 20.7, 24.7, 28.7, 32.7];

export const TEMPLATES = {
  standard: {
    label: "通常はがき",
    printed: [{ label: "切手", x: 8.9, y: 10.8, width: 20.4, height: 24.8 }],
    recipientPostcode: {
      centers: [46.9, 53.9, 60.9, 68.5, 75.2, 82.1, 88.9],
      y: 15.7,
      width: 6.2,
      height: 8.4,
    },
    senderPostcode: { centers: SENDER_CENTERS, y: 140.4, width: 4, height: 6.6 },
    recipientBottom: 134,
    sender: { top: 48, bottom: 134 },
  },
  // The lottery strip at the bottom pushes the sender's postcode boxes up.
  nenga: {
    label: "年賀はがき",
    printed: [
      { label: "切手", x: 7.2, y: 8.1, width: 22.5, height: 25.8 },
      { label: "年賀", x: 11.4, y: 34.1, width: 14.2, height: 22.6 },
      { label: "", x: 34.6, y: 123, width: 60, height: 6.6 },
      { label: "お年玉くじ", x: 5.6, y: 130.6, width: 89, height: 13.1 },
    ],
    recipientPostcode: {
      centers: [47.2, 54.2, 61.4, 68.8, 75.5, 82.4, 89.2],
      y: 16.6,
      width: 6.2,
      height: 8.4,
    },
    senderPostcode: { centers: SENDER_CENTERS, y: 126.2, width: 4, height: 6.6 },
    recipientBottom: 118,
    sender: { top: 62, bottom: 120 },
  },
} satisfies Record<string, Template>;

export type TemplateId = keyof typeof TEMPLATES;

const KANJI_DIGITS = "〇一二三四五六七八九";

/** Rewrites text for vertical writing: kanji numerals, upright dashes, full-width Latin letters. */
export function toVertical(text: string) {
  return text
    .replace(/[0-9０-９]/g, (d) => KANJI_DIGITS[Number(d.normalize("NFKC"))])
    .replace(/[-－‐−–—―]/g, "ー")
    .replace(/[!-~]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0xfee0))
    .replace(/ /g, "　");
}

/** Honorifics offered on the print screens; "" prints the name alone. */
export const HONORIFIC_CHOICES = ["様", "殿", "先生", "御中", ""];
/** The honorific choice that lets the user type their own. */
export const CUSTOM_HONORIFIC = "custom";
const HONORIFICS = ["様", "御中", "殿", "先生", "各位"];

export function displayName(address: Address) {
  return (
    address.customFullName.trim() || `${address.surname.trim()}　${address.name.trim()}`.trim()
  );
}

/** The recipient's name with the honorific, unless the 宛名表記 already ends in one. */
export function recipientName(address: Address, honorific: string) {
  const name = displayName(address);
  return !honorific || HONORIFICS.some((h) => name.endsWith(h)) ? name : `${name}　${honorific}`;
}

/** Postcode digits, or nothing when it isn't a full 7-digit postcode. */
export function postcodeDigits(postcode: string) {
  return [...(normalizePostcode(postcode) ?? "")];
}

/** Font size in mm that fits `text` into a column `length` mm long, between `min` and `max`; past `min` it wraps. */
export function fitSize(text: string, length: number, max: number, min: number) {
  return Math.max(min, Math.min(max, length / Math.max(1, [...text].length)));
}
