"use client";
import { useState } from "react";
import { deleteGalleryItem, moveGalleryItem, saveGalleryItem } from "@/app/admin/actions";
import type { GalleryItem } from "@/lib/types";
import { Field, ImageField, Message, Thumb, Toggle, cardClass, inputClass, plainButton, primaryButton, useAction } from "./ui";

const EMPTY = { imageUrl: "", tag: "", code: "", coordinates: "", isWide: false, isPublished: true };

export default function GalleryEditor({ items }: { items: GalleryItem[] }) {
  // "new", a photo's id, or null when no form is open
  const [editing, setEditing] = useState<string | null>(null);

  return (
    <>
      {editing === "new"
        ? <PhotoForm item={null} onClose={() => setEditing(null)} />
        : <button onClick={() => setEditing("new")} className={`${primaryButton} self-start`}>Add a photo</button>}
      {items.length === 0 && <p className="text-base text-muted">No photos yet.</p>}
      <ul className="flex flex-col gap-3">
        {items.map((item, i) => (
          <li key={item.id}>
            {editing === item.id
              ? <PhotoForm item={item} onClose={() => setEditing(null)} />
              : <PhotoRow item={item} isFirst={i === 0} isLast={i === items.length - 1} onEdit={() => setEditing(item.id)} />}
          </li>
        ))}
      </ul>
    </>
  );
}

function PhotoRow({ item, isFirst, isLast, onEdit }: { item: GalleryItem; isFirst: boolean; isLast: boolean; onEdit: () => void }) {
  const { isPending, message, run } = useAction();
  const name = item.tag || "Untitled photo";
  return (
    <div className={`bg-card border border-border rounded-xl p-4 flex flex-wrap items-center gap-4 ${isPending ? "opacity-60" : ""}`}>
      <Thumb src={item.imageUrl} className="w-20 h-20" />
      <div className="flex-1 min-w-40">
        <h2 className="text-lg font-bold text-white">{name}</h2>
        <span className="text-base text-muted">{item.isWide ? "Wide" : "Square"}{item.isPublished ? "" : " · Hidden"}</span>
        <Message message={message} />
      </div>
      <div className="flex flex-wrap gap-2">
        <button disabled={isPending || isFirst} onClick={() => run(() => moveGalleryItem(item.id, -1))} aria-label={`Move ${name} up`} className={plainButton}>↑</button>
        <button disabled={isPending || isLast} onClick={() => run(() => moveGalleryItem(item.id, 1))} aria-label={`Move ${name} down`} className={plainButton}>↓</button>
        <button disabled={isPending} onClick={onEdit} className={plainButton}>Edit</button>
        <button disabled={isPending} onClick={() => { if (confirm(`Delete "${name}" from the lookbook?`)) run(() => deleteGalleryItem(item.id)); }} className={plainButton}>Delete</button>
      </div>
    </div>
  );
}

function PhotoForm({ item, onClose }: { item: GalleryItem | null; onClose: () => void }) {
  const { isPending, message, run } = useAction();
  const [draft, setDraft] = useState<Omit<GalleryItem, "id">>(item ?? EMPTY);
  const [isUploading, setIsUploading] = useState(false);
  const set = (changes: Partial<typeof draft>) => setDraft((d) => ({ ...d, ...changes }));

  return (
    <form onSubmit={(e) => { e.preventDefault(); run(() => saveGalleryItem(item?.id ?? null, draft), undefined, onClose); }} className={`${cardClass} flex flex-col gap-5`}>
      <ImageField label="Photo" value={draft.imageUrl} onChange={(imageUrl) => set({ imageUrl })} onBusy={setIsUploading} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Field label="Caption"><input maxLength={60} placeholder="MOVE DIFFERENT" value={draft.tag} onChange={(e) => set({ tag: e.target.value })} className={inputClass} /></Field>
        <Field label="Code"><input maxLength={30} placeholder="FG-GB-11" value={draft.code} onChange={(e) => set({ code: e.target.value })} className={inputClass} /></Field>
        <Field label="Corner text"><input maxLength={60} placeholder="PH STREET V.01" value={draft.coordinates} onChange={(e) => set({ coordinates: e.target.value })} className={inputClass} /></Field>
      </div>
      <div className="flex flex-wrap gap-6">
        <Toggle label="Wide photo" checked={draft.isWide} onChange={(isWide) => set({ isWide })} />
        <Toggle label="Show on site" checked={draft.isPublished} onChange={(isPublished) => set({ isPublished })} />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button disabled={isPending || isUploading} className={primaryButton}>{isUploading ? "Photo uploading…" : isPending ? "Saving…" : "Save photo"}</button>
        <button type="button" onClick={onClose} className={plainButton}>Cancel</button>
        <Message message={message} />
      </div>
    </form>
  );
}
