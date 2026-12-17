export const CATEGORIES = ["Tops", "Bottoms", "Tracksuits", "Outerwear", "Accessories"] as const;

export interface ProductVariant {
  label: string;
  swatch: string;
  imageUrl: string;
  imagePosition?: string;
}

/** Extra copy used by the big animated cards in the homepage New Drop section. */
export interface Spotlight {
  accent: string;
  word: string;
  tagline: string;
  subtitle: string;
  title: string;
}

export interface Product {
  id: string;
  name: string;
  /** In thousands of naira: 55 is shown as ₦55K. */
  price: number;
  category: string;
  imageUrl: string;
  imagePosition: string;
  variants: ProductVariant[];
  isSoldOut: boolean;
  isNew: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  spotlight: Spotlight | null;
}

export interface GalleryItem {
  id: string;
  imageUrl: string;
  tag: string;
  code: string;
  coordinates: string;
  isWide: boolean;
  isPublished: boolean;
}

export interface SiteSettings {
  whatsapp: string;
  instagram: string;
  facebook: string;
  twitter: string;
  heroLabel: string;
  heroText: string;
  heroLine1: string;
  heroLine2: string;
  marquee: string[];
  bannerShow: boolean;
  bannerLabel: string;
  bannerTitle: string;
  bannerTitleRed: string;
  bannerText: string;
  dropLabel: string;
  dropTitle: string;
  dropTitleColour: string;
  dropText: string;
  dropOriginalChip: string;
  dropTicker: string[];
  filmShow: boolean;
  filmLabel: string;
  filmTitle: string;
  filmTitleRed: string;
  filmText: string;
}

export const ORDER_STATUSES = ["pending", "paid", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderItem {
  product_id: string;
  name: string;
  variant: string | null;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  reference: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  note: string;
  created_at: string;
}

export interface RestockRequest {
  id: string;
  product_id: string | null;
  product_name: string;
  is_handled: boolean;
  created_at: string;
}
