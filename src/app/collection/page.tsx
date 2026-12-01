import ProductCard from "@/components/ProductCard";
import { SWEAT_JACKET, SWEAT_JACKET_VARIANTS } from "@/data/sweatJacket";

export const metadata = {
  title: "Collection | FEGE",
  description: "Browse the full collection of FEGE premium streetwear and apparel inspired by Port Harcourt street culture.",
};

export default function CollectionPage() {
  const collectionProducts = [
    { id: "n-pinstripe-shirt", name: "FEGE Originals Pinstripe Shirt — Red", price: 65, imageUrl: "/images/pinstripe-shirt-red.png", imagePosition: "center top", isNew: true },
    { id: "n-eclipse-shirt", name: "FEGE Originals “Eclipse” Shirt — Black", price: 60, imageUrl: "/images/eclipse-shirt-black.png", imagePosition: "center", isNew: true },
    { id: "n-rising-sun-shirt", name: "FEGE Originals “Rising Sun” Shirt — White", price: 60, imageUrl: "/images/rising-sun-shirt-white.png", imagePosition: "center", isNew: true },
    { id: "n-sakura-shirt", name: "FEGE Originals “Sakura” Shirt — White", price: 60, imageUrl: "/images/sakura-shirt-white.png", imagePosition: "center", isNew: true },
    { id: "n-track-pink", name: "FEGE Originals Track — Pink", price: 99, imageUrl: "/images/pink-track.png", imagePosition: "center top", isNew: true },
    { id: "n-track-white", name: "FEGE Originals Track — White", price: 99, imageUrl: "/images/track-white.png", imagePosition: "center top", isNew: true },
    { ...SWEAT_JACKET, variants: SWEAT_JACKET_VARIANTS, isNew: true },
    { id: "n-pamutation-tee", name: "Pamutation “No Light Today” Tee", price: 55, imageUrl: "/images/permutation.png", imagePosition: "center top", isNew: true },
    { id: "n-jesus-piece", name: "The Jesus Piece Tank", price: 60, imageUrl: "/images/jesus-tank.png", imagePosition: "left center", isNew: true },
    { id: "n-fege-shirt", name: "FEGE Originals Collar Shirt", price: 55, imageUrl: "/images/fege-shirt.png", imagePosition: "left center", isNew: true },
    { id: "c12", name: "FEGE Indigenous Camo Track", price: 130, imageUrl: "/images/fege-track-1.jpg" },
    { id: "c1", name: "FEGE Premium Sweatshirt", price: 55, imageUrl: "/images/sweatshirt.png" },
    { id: "c2", name: "“FEGE JUST DEY” Tee", price: 55, imageUrl: "/images/round_neck.png" },
    { id: "c9", name: "FEGE Street Casual Cotton Shirt", price: 55, imageUrl: "/images/cotton_shirt.png" },
    { id: "c10", name: "FEGE Street Casual Pants", price: 55, imageUrl: "/images/two-piece.png" },
    { id: "c11", name: "FEGE Girls Crop Top", price: 55, imageUrl: "/images/girls_top.png" },
    { id: "c3", name: "FEGE Black Luxury Shirt", price: 40, imageUrl: "/images/fege-black-shirt.jpeg" },
    { id: "c4", name: "Onyx Calm Confidence Cargo", price: 110, imageUrl: "", isSoldOut: true },
    { id: "c5", name: "Phantom Technical Zip-Up", price: 95, imageUrl: "", isSoldOut: true },
    { id: "c6", name: "Classic Culture Cap", price: 35, imageUrl: "", isSoldOut: true },
    { id: "c7", name: "Identity Street Socks", price: 15, imageUrl: "", isSoldOut: true },
    { id: "c8", name: "FEGE Heritage Varsity Jacket", price: 180, imageUrl: "", isSoldOut: true },
  ];

  return (
    <div className="w-full bg-background min-h-[calc(100vh-80px)] py-36">
      <div className="container mx-auto px-6">
        <div className="flex flex-col items-center text-center mb-20 gap-4">
          <span className="font-mono text-xs text-primary uppercase tracking-[0.3em] font-bold">[ V.01 DROP CATALOGUE ]</span>
          <h1 className="text-5xl md:text-7xl font-black font-syne tracking-tighter uppercase text-white">
            THE CATALOGUE
          </h1>
          <p className="text-base text-muted max-w-2xl font-sans tracking-wide">
            Explore our signature drops. Active drops are available immediately via WhatsApp; sold-out pieces can be requested for restock lists.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {collectionProducts.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </div>
    </div>
  );
}
