"use client";
import Link from "next/link";
import { deleteProduct, moveProduct, setProductFlag, type ProductFlag } from "@/app/admin/actions";
import type { Product } from "@/lib/types";
import { Message, Thumb, Toggle, plainButton, useAction } from "./ui";

const FLAGS: [ProductFlag, string][] = [
  ["isPublished", "Live in shop"],
  ["isSoldOut", "Sold out"],
  ["isNew", "New drop"],
  ["isFeatured", "Featured"],
];

export default function ProductRow({ product, isFirst, isLast }: { product: Product; isFirst: boolean; isLast: boolean }) {
  const { isPending, message, run } = useAction();

  return (
    <li className={`bg-card border border-border rounded-xl p-4 flex flex-col gap-4 ${isPending ? "opacity-60" : ""}`}>
      <div className="flex items-center gap-4">
        <Thumb src={product.imageUrl} position={product.imagePosition} className="w-14 h-[70px]" />
        <div className="flex-1 min-w-0">
          <Link href={`/admin/products/${product.id}`} className="block text-lg font-bold text-white hover:text-primary">{product.name}</Link>
          <span className="text-base text-muted">₦{product.price}K · {product.category}</span>
        </div>
        <div className="flex gap-2">
          <button disabled={isPending || isFirst} onClick={() => run(() => moveProduct(product.id, -1))} aria-label={`Move ${product.name} up`} className={plainButton}>↑</button>
          <button disabled={isPending || isLast} onClick={() => run(() => moveProduct(product.id, 1))} aria-label={`Move ${product.name} down`} className={plainButton}>↓</button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        {FLAGS.map(([flag, label]) => (
          <Toggle key={flag} label={label} checked={product[flag]} disabled={isPending} onChange={(value) => run(() => setProductFlag(product.id, flag, value))} />
        ))}
        <div className="flex gap-4 ml-auto text-base">
          <Link href={`/admin/products/${product.id}`} className="text-white underline hover:text-primary">Edit</Link>
          <button
            disabled={isPending}
            onClick={() => { if (confirm(`Delete "${product.name}" for good?`)) run(() => deleteProduct(product.id)); }}
            className="text-muted underline hover:text-red-400"
          >
            Delete
          </button>
        </div>
      </div>
      <Message message={message} />
    </li>
  );
}
