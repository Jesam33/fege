"use client";
import { useId, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { uploadImage, type Result } from "@/app/admin/actions";

// 16px inputs stop iPhones zooming in on focus.
export const inputClass = "w-full bg-neutral-950 border border-border rounded-lg px-4 py-3 text-[16px] text-white placeholder:text-neutral-600 outline-none focus:border-primary";
export const primaryButton = "inline-flex items-center justify-center rounded-lg bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 text-base transition-colors disabled:opacity-50";
export const plainButton = "inline-flex items-center justify-center rounded-lg border border-border hover:border-neutral-500 text-white px-4 py-2.5 text-base transition-colors disabled:opacity-40";
export const cardClass = "bg-card border border-border rounded-xl p-5 sm:p-6";

/** Runs a save action and tracks its progress and message. */
export function useAction() {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const run = (action: () => Promise<Result>, done?: string, onDone?: () => void) => {
    setMessage(null);
    startTransition(async () => {
      let result: Result;
      try {
        result = await action();
      } catch (e) {
        // Next.js signals redirects (e.g. session expired) by throwing.
        if (e instanceof Error && "digest" in e && String(e.digest).startsWith("NEXT_REDIRECT")) throw e;
        result = { error: "Couldn't reach the server. Check your connection and try again." };
      }
      if (result.error) return setMessage({ text: result.error, isError: true });
      if (done) setMessage({ text: done, isError: false });
      onDone?.();
    });
  };
  return { isPending, message, run };
}

export function Message({ message }: { message: { text: string; isError: boolean } | null }) {
  return (
    <p role="status" className={`text-base ${message ? "" : "hidden"} ${message?.isError ? "text-red-400" : "text-green-400"}`}>
      {message?.text}
    </p>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-base font-semibold text-white">{label}</span>
      {children}
      {hint && <span className="text-sm text-muted">{hint}</span>}
    </label>
  );
}

export function Toggle({ label, hint, checked, onChange, disabled }: {
  label: string; hint?: string; checked: boolean; onChange: (value: boolean) => void; disabled?: boolean;
}) {
  return (
    <label className="flex items-center gap-3 cursor-pointer py-1">
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span className="relative w-11 h-6 shrink-0 rounded-full bg-neutral-700 transition-colors peer-checked:bg-primary peer-disabled:opacity-50 peer-focus-visible:ring-2 peer-focus-visible:ring-white after:absolute after:top-1 after:left-1 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5"></span>
      <span className="text-base text-white">
        {label}
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
    </label>
  );
}

const POSITIONS = [
  ["center", "Middle"], ["center top", "Top"], ["center bottom", "Bottom"], ["left center", "Left"], ["right center", "Right"],
];

export function PositionField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <Field label="Photo focus" hint="Which part stays visible when the photo is cropped.">
      <select value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
        {POSITIONS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
        {!POSITIONS.some(([v]) => v === value) && <option value={value}>Custom ({value})</option>}
      </select>
    </Field>
  );
}

/** Shrinks a phone photo in the browser. This also drops hidden data such as GPS location. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  const encode = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.86));
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const webp = await encode("image/webp");
  if (webp?.type === "image/webp") return webp;
  // Older Safari can't write WebP. JPEG has no transparency, so fill behind the photo.
  context.globalCompositeOperation = "destination-over";
  context.fillStyle = "#0a0a0a";
  context.fillRect(0, 0, canvas.width, canvas.height);
  const jpeg = await encode("image/jpeg");
  if (!jpeg) throw new Error("encode failed");
  return jpeg;
}

export function ImageField({ label, value, position, onChange, onBusy }: {
  label: string; value: string; position?: string; onChange: (url: string) => void; onBusy?: (busy: boolean) => void;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    setIsUploading(true);
    onBusy?.(true);
    try {
      const blob = await shrink(file).catch(() => null);
      if (!blob) {
        setError("This photo can't be opened here. Save it as JPG or PNG and try again.");
        return;
      }
      const form = new FormData();
      form.append("file", blob, "photo");
      const result = await uploadImage(form);
      if (result?.url) onChange(result.url);
      else setError(result?.error ?? "The photo didn't upload. Try again.");
    } catch {
      setError("The photo didn't upload. Check your connection and try again.");
    } finally {
      setIsUploading(false);
      onBusy?.(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-base font-semibold text-white">{label}</label>
      <div className="flex items-center gap-4">
        <Thumb src={value} position={position} className="w-24 h-[120px]" />
        <div className="flex flex-col items-start gap-2 min-w-0">
          <input
            ref={inputRef} id={id} type="file" accept="image/jpeg,image/png,image/webp" disabled={isUploading}
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-neutral-800 file:text-white file:px-4 file:py-2.5 file:text-base file:cursor-pointer"
          />
          {isUploading && <span className="text-sm text-muted">Uploading…</span>}
          {value && !isUploading && <button type="button" onClick={() => onChange("")} className="text-sm text-muted underline hover:text-white">Remove photo</button>}
          {error && <span role="alert" className="text-sm text-red-400">{error}</span>}
        </div>
      </div>
    </div>
  );
}

export function Thumb({ src, position, className }: { src: string; position?: string; className: string }) {
  return (
    <div className={`relative shrink-0 rounded-lg overflow-hidden bg-neutral-900 border border-border ${className}`}>
      {src
        ? <Image src={src} alt="" fill sizes="120px" className="object-cover" style={{ objectPosition: position }} />
        : <span className="absolute inset-0 flex items-center justify-center text-xs text-neutral-500 text-center">No photo</span>}
    </div>
  );
}
