import { DEFAULT_SETTINGS } from "@/data/seed";
import { MEDIA_PREFIX } from "@/lib/supabase/env";
import { CATEGORIES, type GalleryItem, type Product, type SiteSettings } from "@/lib/types";

// Actions can be called with anything, so each field is checked and copied by
// name. Messages are written for the person using the admin.

export class InputError extends Error {}

type Raw = Record<string, unknown>;

function record(value: unknown): Raw {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new InputError("That didn't look right. Please refresh and try again.");
  return value as Raw;
}

function text(value: unknown, label: string, max: number, required = false): string {
  if (typeof value !== "string") throw new InputError(`${label} is missing.`);
  const trimmed = value.trim();
  if (required && !trimmed) throw new InputError(`${label} is required.`);
  if (trimmed.length > max) throw new InputError(`${label} is too long (${max} characters at most).`);
  return trimmed;
}

function image(value: unknown, label: string, required = false): string {
  const url = text(value, label, 500, required);
  const isOurs = /^\/images\/[\w.-]+$/.test(url) || (url.startsWith(MEDIA_PREFIX) && /^[\w.-]+$/.test(url.slice(MEDIA_PREFIX.length)));
  if (url && !isOurs) throw new InputError(`${label}: please upload the photo here.`);
  return url;
}

function position(value: unknown): string {
  const v = text(value, "Photo focus", 30) || "center";
  if (!/^[a-z0-9% ]+$/.test(v)) throw new InputError("Photo focus isn't valid.");
  return v;
}

function hex(value: unknown, label: string): string {
  const v = text(value, label, 7, true);
  if (!/^#[0-9a-fA-F]{6}$/.test(v)) throw new InputError(`${label} isn't a valid colour.`);
  return v;
}

function swatch(value: unknown): string {
  const v = text(value, "Swatch colour", 120, true);
  if (!/^#[0-9a-fA-F]{6}$/.test(v) && !/^linear-gradient\([#0-9a-zA-Z%, .]+\)$/.test(v)) throw new InputError("Swatch colour isn't valid.");
  return v;
}

export function parseProduct(input: unknown): Omit<Product, "id"> {
  const raw = record(input);
  const price = Number(raw.price);
  if (raw.price === "" || raw.price === null || !Number.isFinite(price) || price <= 0 || price > 100000) {
    throw new InputError("Enter a price in thousands of naira, e.g. 55 for ₦55K.");
  }
  if (!CATEGORIES.includes(raw.category as (typeof CATEGORIES)[number])) throw new InputError("Choose a category.");

  if (!Array.isArray(raw.variants) || raw.variants.length > 12) throw new InputError("Use 12 colours at most.");
  const variants = raw.variants.map((v) => {
    const item = record(v);
    return {
      label: text(item.label, "Colour name", 60, true),
      swatch: swatch(item.swatch),
      imageUrl: image(item.imageUrl, "Colour photo"),
      imagePosition: position(item.imagePosition ?? "center"),
    };
  });
  if (new Set(variants.map((v) => v.label)).size !== variants.length) throw new InputError("Two colours have the same name.");

  let spotlight: Product["spotlight"] = null;
  if (raw.spotlight !== null && raw.spotlight !== undefined) {
    const s = record(raw.spotlight);
    spotlight = {
      accent: hex(s.accent, "Spotlight colour"),
      word: text(s.word, "Big word", 12, true),
      tagline: text(s.tagline, "Spotlight top line", 60),
      subtitle: text(s.subtitle, "Spotlight small text", 60),
      title: text(s.title, "Spotlight title", 60, true),
    };
  }

  return {
    name: text(raw.name, "Name", 120, true),
    price: Math.round(price * 100) / 100,
    category: raw.category as string,
    imageUrl: image(raw.imageUrl, "Photo"),
    imagePosition: position(raw.imagePosition),
    variants,
    spotlight,
    isSoldOut: raw.isSoldOut === true,
    isNew: raw.isNew === true,
    isFeatured: raw.isFeatured === true,
    isPublished: raw.isPublished === true,
  };
}

export function parseGalleryItem(input: unknown): Omit<GalleryItem, "id"> {
  const raw = record(input);
  return {
    imageUrl: image(raw.imageUrl, "Photo", true),
    tag: text(raw.tag, "Caption", 60),
    code: text(raw.code, "Code", 30),
    coordinates: text(raw.coordinates, "Corner text", 60),
    isWide: raw.isWide === true,
    isPublished: raw.isPublished === true,
  };
}

const LINKS: Partial<Record<keyof SiteSettings, string>> = { instagram: "Instagram", facebook: "Facebook", twitter: "X / Twitter" };

/** Accepts some or all settings and returns only the known ones that were sent. */
export function parseSettings(input: unknown): Partial<SiteSettings> {
  const raw = record(input);
  const result: Raw = {};
  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof SiteSettings)[]) {
    if (!(key in raw)) continue;
    const value = raw[key];
    const fallback = DEFAULT_SETTINGS[key];
    if (key === "whatsapp") {
      const digits = text(value, "WhatsApp number", 30, true).replace(/[\s()+-]/g, "");
      if (!/^[1-9]\d{9,14}$/.test(digits)) throw new InputError("Enter the WhatsApp number with the country code, e.g. 2348012345678.");
      result[key] = digits;
    } else if (key in LINKS) {
      const url = text(value, LINKS[key]!, 200);
      if (url && !(/^https:\/\//.test(url) && URL.canParse(url))) throw new InputError(`${LINKS[key]} must be a full link starting with https://`);
      result[key] = url;
    } else if (typeof fallback === "boolean") {
      result[key] = value === true;
    } else if (Array.isArray(fallback)) {
      if (!Array.isArray(value) || value.length > 30) throw new InputError("Use 30 ticker lines at most.");
      result[key] = value.map((line) => text(line, "Ticker line", 60)).filter(Boolean);
    } else {
      result[key] = text(value, "Text", 500);
    }
  }
  return result as Partial<SiteSettings>;
}

/** The real image type from the file's first bytes, whatever its name claims. */
export function sniffImage(bytes: Uint8Array): { type: string; ext: string } | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { type: "image/jpeg", ext: "jpg" };
  if (bytes[0] === 0x89 && ascii(1, 4) === "PNG") return { type: "image/png", ext: "png" };
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { type: "image/webp", ext: "webp" };
  return null;
}
