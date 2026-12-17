import type { GalleryItem, Product, SiteSettings } from "../lib/types";

// Starter content. The shop shows this until Supabase is connected; afterwards the
// database is the source of truth and supabase/setup.sql has already copied it over.

function product(p: Pick<Product, "id" | "name" | "price" | "category"> & Partial<Product>): Product {
  return {
    imageUrl: "",
    imagePosition: "center",
    variants: [],
    isSoldOut: false,
    isNew: false,
    isFeatured: false,
    isPublished: true,
    spotlight: null,
    ...p,
  };
}

export const SEED_PRODUCTS: Product[] = [
  product({ id: "n-pinstripe-shirt", name: "FEGE Originals Pinstripe Shirt — Red", price: 65, category: "Tops", imageUrl: "/images/pinstripe-shirt-red.png", imagePosition: "center top", isNew: true, isFeatured: true }),
  product({ id: "n-eclipse-shirt", name: "FEGE Originals “Eclipse” Shirt — Black", price: 60, category: "Tops", imageUrl: "/images/eclipse-shirt-black.png", isNew: true }),
  product({ id: "n-rising-sun-shirt", name: "FEGE Originals “Rising Sun” Shirt — White", price: 60, category: "Tops", imageUrl: "/images/rising-sun-shirt-white.png", isNew: true }),
  product({ id: "n-sakura-shirt", name: "FEGE Originals “Sakura” Shirt — White", price: 60, category: "Tops", imageUrl: "/images/sakura-shirt-white.png", isNew: true }),
  product({
    id: "n-track-pink", name: "FEGE Originals Track — Pink", price: 99, category: "Tracksuits", imageUrl: "/images/pink-track.png", imagePosition: "center top", isNew: true,
    spotlight: { accent: "#f472b6", word: "PINK", tagline: "Colourway 02 // Women's / Unisex", subtitle: "FEGE Originals Tracksuit Set", title: "The pink track" },
  }),
  product({
    id: "n-track-white", name: "FEGE Originals Track — White", price: 99, category: "Tracksuits", imageUrl: "/images/track-white.png", imagePosition: "center top", isNew: true,
    spotlight: { accent: "#ffffff", word: "WHITE", tagline: "Colourway 03 // White / Black", subtitle: "FEGE Originals Tracksuit Set", title: "The white track" },
  }),
  product({
    id: "n-sweat-jacket", name: "FEGE Sweat Jacket", price: 60, category: "Outerwear", imageUrl: "/images/sweat-jacket-women.jpeg", imagePosition: "center top", isNew: true,
    variants: [
      { label: "Black · Women", swatch: "#0a0a0a", imageUrl: "/images/sweat-jacket-women.jpeg", imagePosition: "center top" },
      { label: "Black · Men", swatch: "linear-gradient(135deg, #0a0a0a 50%, #3a3a3a 50%)", imageUrl: "/images/sweat-jacket-men-black.jpeg", imagePosition: "center top" },
      { label: "Burgundy · Men & Women", swatch: "#6d1a24", imageUrl: "/images/sweat-jacket-burgurndy-men-women.jpeg", imagePosition: "60% top" },
    ],
  }),
  product({ id: "n-pamutation-tee", name: "Pamutation “No Light Today” Tee", price: 55, category: "Tops", imageUrl: "/images/permutation.png", imagePosition: "center top", isNew: true }),
  product({ id: "n-jesus-piece", name: "The Jesus Piece Tank", price: 60, category: "Tops", imageUrl: "/images/jesus-tank.png", imagePosition: "left center", isNew: true }),
  product({ id: "n-fege-shirt", name: "FEGE Originals Collar Shirt", price: 55, category: "Tops", imageUrl: "/images/fege-shirt.png", imagePosition: "left center", isNew: true, isFeatured: true }),
  product({ id: "c12", name: "FEGE Indigenous Camo Track", price: 130, category: "Tracksuits", imageUrl: "/images/fege-track-1.jpg", isFeatured: true }),
  product({ id: "c1", name: "FEGE Premium Sweatshirt", price: 55, category: "Tops", imageUrl: "/images/sweatshirt.png", isFeatured: true }),
  product({ id: "c2", name: "“FEGE JUST DEY” Tee", price: 55, category: "Tops", imageUrl: "/images/round_neck.png", isFeatured: true }),
  product({ id: "c9", name: "FEGE Street Casual Cotton Shirt", price: 55, category: "Tops", imageUrl: "/images/cotton_shirt.png", isFeatured: true }),
  product({ id: "c10", name: "FEGE Street Casual Pants", price: 55, category: "Bottoms", imageUrl: "/images/two-piece.png", isFeatured: true }),
  product({ id: "c11", name: "FEGE Girls Crop Top", price: 55, category: "Tops", imageUrl: "/images/girls_top.png", isFeatured: true }),
  product({ id: "c3", name: "FEGE Black Luxury Shirt", price: 40, category: "Tops", imageUrl: "/images/fege-black-shirt.jpeg" }),
  product({ id: "c4", name: "Onyx Calm Confidence Cargo", price: 110, category: "Bottoms", isSoldOut: true }),
  product({ id: "c5", name: "Phantom Technical Zip-Up", price: 95, category: "Outerwear", isSoldOut: true }),
  product({ id: "c6", name: "Classic Culture Cap", price: 35, category: "Accessories", isSoldOut: true }),
  product({ id: "c7", name: "Identity Street Socks", price: 15, category: "Accessories", isSoldOut: true }),
  product({ id: "c8", name: "FEGE Heritage Varsity Jacket", price: 180, category: "Outerwear", isSoldOut: true }),
];

function photo(n: number, file: string, tag: string, coordinates: string, isWide: boolean): GalleryItem {
  const nn = String(n).padStart(2, "0");
  return {
    id: `00000000-0000-4000-8000-0000000000${nn}`,
    imageUrl: `/images/${file}`,
    tag,
    code: `FG-GB-${nn}`,
    coordinates,
    isWide,
    isPublished: true,
  };
}

export const SEED_GALLERY: GalleryItem[] = [
  photo(1, "img_1.png", "PH ORIGIN", "4.8156° N, 7.0498° E", false),
  photo(2, "img_2.png", "MOVE DIFFERENT", "PH STREET V.01", true),
  photo(3, "img_3.png", "STREET IDENTITY", "IDENTITY V.01", true),
  photo(4, "girls_top.png", "CALM CONFIDENCE", "CONFIDENCE SEED", false),
  photo(5, "img_5.png", "WEARABLE CULTURE", "CULTURE ARCHIVE", false),
  photo(6, "img_6.png", "ENERGY. PRESENCE.", "ENERGY V.01", true),
  photo(7, "sweatshirt.png", "SIGNATURE TEXTURE", "SWEATSHIRT V.01", true),
  photo(8, "hero_man_fege.png", "ATTRACT ATTENTION", "ATTRACT V.01", false),
  photo(9, "cotton_shirt.png", "STREET CASUAL", "COTTON V.01", false),
  photo(10, "two-piece.png", "TWO PIECE ENERGY", "SET V.01", true),
];

export const DEFAULT_SETTINGS: SiteSettings = {
  whatsapp: "2348146969660",
  instagram: "",
  facebook: "",
  twitter: "",
  heroLabel: "V.01 DROP // ORIGINALS",
  heroText: "FEGE isn't just a word. It's a feeling. Inspired by the rhythm of Port Harcourt street culture and elevated with luxury streetwear aesthetics.",
  heroLine1: "PUT ON THE FITTING SHIRT.",
  heroLine2: "PUT ON FEGE. WELCOME TO THE CULTURE.",
  marquee: ["FEGE JUST DEY", "BORN IN PORT HARCOURT", "CALM CONFIDENCE", "WEARABLE CULTURE", "ENERGY. PRESENCE."],
  bannerShow: true,
  bannerLabel: "[ NEW RELEASE // V.02 DROP ]",
  bannerTitle: "FEGE Indigenous",
  bannerTitleRed: "Camo Track",
  bannerText: "The drop is here. Indigenous camo engineered for the streets — every screen, every frame, running the same wave. This is the blockbuster debut of the track.",
  dropLabel: "[ NEW LISTINGS // V.03 DROP ]",
  dropTitle: "THE TRACK.",
  dropTitleColour: "NEW COLOURS.",
  dropText: "You already know the green camo track. Same cut, same culture, same Port Harcourt energy — now running in two fresh colourways.",
  dropOriginalChip: "Camo Green · OG",
  dropTicker: ["NEW LISTINGS", "PINSTRIPE SHIRT", "ECLIPSE", "RISING SUN", "SAKURA", "PINK TRACK", "WHITE TRACK", "SWEAT JACKET", "PAMUTATION TEE", "THE JESUS PIECE", "FEGE JUST DEY"],
  filmShow: true,
  filmLabel: "[ FEGE PICTURES PRESENTS ]",
  filmTitle: "The Camo Track",
  filmTitleRed: "Camo",
  filmText: "One fabric. One fit. Indigenous camo straight from the culture. Watch the drop film, then lock your fit.",
};
