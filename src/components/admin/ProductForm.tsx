"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveProduct } from "@/app/admin/actions";
import { CATEGORIES, type Product, type ProductVariant, type Spotlight } from "@/lib/types";
import { Field, ImageField, Message, PositionField, Toggle, cardClass, inputClass, plainButton, primaryButton, useAction } from "./ui";

type Draft = Omit<Product, "id" | "price"> & { price: string };

const EMPTY: Draft = {
  name: "", price: "", category: "Tops", imageUrl: "", imagePosition: "center", variants: [],
  isSoldOut: false, isNew: true, isFeatured: false, isPublished: true, spotlight: null,
};

export default function ProductForm({ product }: { product: Product | null }) {
  const router = useRouter();
  const { isPending, message, run } = useAction();
  const [draft, setDraft] = useState<Draft>(product ? { ...product, price: String(product.price) } : EMPTY);
  const [uploads, setUploads] = useState(0);

  const set = (changes: Partial<Draft>) => setDraft((d) => ({ ...d, ...changes }));
  const setVariant = (index: number, changes: Partial<ProductVariant>) =>
    setDraft((d) => ({ ...d, variants: d.variants.map((v, i) => (i === index ? { ...v, ...changes } : v)) }));
  const setSpotlight = (changes: Partial<Spotlight>) =>
    setDraft((d) => (d.spotlight ? { ...d, spotlight: { ...d.spotlight, ...changes } } : d));
  const trackUpload = (busy: boolean) => setUploads((n) => n + (busy ? 1 : -1));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    run(() => saveProduct(product?.id ?? null, draft), undefined, () => router.push("/admin/products"));
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <section className={`${cardClass} flex flex-col gap-5`}>
        <Field label="Name"><input required maxLength={120} value={draft.name} onChange={(e) => set({ name: e.target.value })} className={inputClass} /></Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field label="Price (₦ thousands)" hint={Number(draft.price) > 0 ? `Shows as ₦${Number(draft.price)}K` : "Type 55 for ₦55K"}>
            <input required type="number" inputMode="decimal" min="0.01" step="any" value={draft.price} onChange={(e) => set({ price: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Category">
            <select value={draft.category} onChange={(e) => set({ category: e.target.value })} className={inputClass}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <ImageField label="Main photo" value={draft.imageUrl} position={draft.imagePosition} onChange={(imageUrl) => set({ imageUrl })} onBusy={trackUpload} />
          <PositionField value={draft.imagePosition} onChange={(imagePosition) => set({ imagePosition })} />
        </div>
      </section>

      <section className={`${cardClass} grid grid-cols-1 sm:grid-cols-2 gap-4`}>
        <Toggle label="Live in shop" hint="Off keeps it as a draft only you can see." checked={draft.isPublished} onChange={(isPublished) => set({ isPublished })} />
        <Toggle label="Sold out" hint="Customers can request a restock." checked={draft.isSoldOut} onChange={(isSoldOut) => set({ isSoldOut })} />
        <Toggle label="New drop" hint="Adds the badge and the homepage New Drop section." checked={draft.isNew} onChange={(isNew) => set({ isNew })} />
        <Toggle label="Featured" hint="Shows in Featured on the homepage." checked={draft.isFeatured} onChange={(isFeatured) => set({ isFeatured })} />
      </section>

      <section className={`${cardClass} flex flex-col gap-5`}>
        <div>
          <h2 className="text-xl font-bold text-white">Colours</h2>
          <p className="text-base text-muted">Only needed if this piece comes in more than one. Each can have its own photo.</p>
        </div>
        {draft.variants.map((variant, i) => {
          const isGradient = !variant.swatch.startsWith("#");
          return (
            <div key={i} className="border border-border rounded-lg p-4 flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Colour name"><input required maxLength={60} placeholder="Black · Men" value={variant.label} onChange={(e) => setVariant(i, { label: e.target.value })} className={inputClass} /></Field>
                <Field label="Swatch" hint={isGradient ? "Currently two-tone. Picking a colour replaces it." : undefined}>
                  <span className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full border-2 border-white/20" style={{ background: variant.swatch }}></span>
                    <input type="color" value={isGradient ? "#000000" : variant.swatch} onChange={(e) => setVariant(i, { swatch: e.target.value })} className="h-11 w-20 bg-transparent cursor-pointer" />
                  </span>
                </Field>
                <ImageField label="Photo" value={variant.imageUrl} position={variant.imagePosition} onChange={(imageUrl) => setVariant(i, { imageUrl })} onBusy={trackUpload} />
                <PositionField value={variant.imagePosition ?? "center"} onChange={(imagePosition) => setVariant(i, { imagePosition })} />
              </div>
              <button type="button" onClick={() => set({ variants: draft.variants.filter((_, j) => j !== i) })} className="self-start text-base text-muted underline hover:text-red-400">Remove this colour</button>
            </div>
          );
        })}
        <button type="button" disabled={uploads > 0 || draft.variants.length >= 12} onClick={() => set({ variants: [...draft.variants, { label: "", swatch: "#0a0a0a", imageUrl: "", imagePosition: "center" }] })} className={`${plainButton} self-start`}>Add a colour</button>
      </section>

      <section className={`${cardClass} flex flex-col gap-5`}>
        <Toggle
          label="Homepage spotlight" hint="Shows this piece as one of the big animated cards, like the pink and white tracks. Needs a photo, and hides while sold out."
          checked={draft.spotlight !== null}
          onChange={(on) => set({ spotlight: on ? product?.spotlight ?? { accent: "#f472b6", word: "", tagline: "", subtitle: "", title: draft.name.slice(0, 60) } : null })}
        />
        {draft.spotlight && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Title"><input required maxLength={60} placeholder="The pink track" value={draft.spotlight.title} onChange={(e) => setSpotlight({ title: e.target.value })} className={inputClass} /></Field>
            <Field label="Big word" hint="Giant outline behind the piece."><input required maxLength={12} placeholder="PINK" value={draft.spotlight.word} onChange={(e) => setSpotlight({ word: e.target.value })} className={inputClass} /></Field>
            <Field label="Top line"><input maxLength={60} placeholder="Colourway 02 // Unisex" value={draft.spotlight.tagline} onChange={(e) => setSpotlight({ tagline: e.target.value })} className={inputClass} /></Field>
            <Field label="Small text above title"><input maxLength={60} placeholder="FEGE Originals Tracksuit Set" value={draft.spotlight.subtitle} onChange={(e) => setSpotlight({ subtitle: e.target.value })} className={inputClass} /></Field>
            <Field label="Glow colour"><input type="color" value={draft.spotlight.accent} onChange={(e) => setSpotlight({ accent: e.target.value })} className="h-11 w-20 bg-transparent cursor-pointer" /></Field>
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button disabled={isPending || uploads > 0} className={primaryButton}>{uploads > 0 ? "Photo uploading…" : isPending ? "Saving…" : product ? "Save changes" : "Add piece"}</button>
        <Link href="/admin/products" className={plainButton}>Cancel</Link>
        <Message message={message} />
      </div>
    </form>
  );
}
