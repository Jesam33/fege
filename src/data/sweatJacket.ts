import type { ProductVariant } from "@/components/ProductCard";

export const SWEAT_JACKET = {
  id: "n-sweat-jacket",
  name: "FEGE Sweat Jacket",
  price: 60,
  imageUrl: "/images/sweat-jacket-women.jpeg",
};

export const SWEAT_JACKET_VARIANTS: ProductVariant[] = [
  { label: "Black · Women", swatch: "#0a0a0a", imageUrl: "/images/sweat-jacket-women.jpeg", imagePosition: "center top" },
  { label: "Black · Men", swatch: "linear-gradient(135deg, #0a0a0a 50%, #3a3a3a 50%)", imageUrl: "/images/sweat-jacket-men-black.jpeg", imagePosition: "center top" },
  { label: "Burgundy · Men & Women", swatch: "#6d1a24", imageUrl: "/images/sweat-jacket-burgurndy-men-women.jpeg", imagePosition: "60% top" },
];
