"use client";
import { useState } from "react";
import { saveSettings } from "@/app/admin/actions";
import type { SiteSettings } from "@/lib/types";
import { Field, Message, Toggle, cardClass, inputClass, primaryButton, useAction } from "./ui";

export interface SettingsSection {
  title: string;
  hint?: string;
  fields: { key: keyof SiteSettings; label: string; hint?: string; long?: boolean; placeholder?: string }[];
}

/** Builds a form from a list of sections. It only saves the fields it shows. */
export default function SettingsForm({ settings, sections }: { settings: SiteSettings; sections: SettingsSection[] }) {
  const { isPending, message, run } = useAction();
  const keys = sections.flatMap((s) => s.fields.map((f) => f.key));
  const [draft, setDraft] = useState<Record<string, string | boolean>>(() =>
    Object.fromEntries(keys.map((key) => {
      const value = settings[key];
      return [key, Array.isArray(value) ? value.join("\n") : value];
    }))
  );
  const set = (key: string, value: string | boolean) => setDraft((d) => ({ ...d, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const input = Object.fromEntries(keys.map((key) => [key, Array.isArray(settings[key]) ? String(draft[key]).split("\n") : draft[key]]));
    run(() => saveSettings(input), "Saved. The shop is updated.");
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      {sections.map((section) => (
        <section key={section.title} className={`${cardClass} flex flex-col gap-5`}>
          <div>
            <h2 className="text-xl font-bold text-white">{section.title}</h2>
            {section.hint && <p className="text-base text-muted">{section.hint}</p>}
          </div>
          {section.fields.map(({ key, label, hint, long, placeholder }) => {
            const value = draft[key];
            if (typeof value === "boolean") return <Toggle key={key} label={label} hint={hint} checked={value} onChange={(v) => set(key, v)} />;
            const isList = Array.isArray(settings[key]);
            return (
              <Field key={key} label={label} hint={hint}>
                {long || isList
                  ? <textarea rows={isList ? 6 : 3} maxLength={isList ? undefined : 500} value={value} onChange={(e) => set(key, e.target.value)} className={inputClass} />
                  : <input maxLength={200} placeholder={placeholder} value={value} onChange={(e) => set(key, e.target.value)} className={inputClass} />}
              </Field>
            );
          })}
        </section>
      ))}
      <div className="flex flex-wrap items-center gap-4">
        <button disabled={isPending} className={primaryButton}>{isPending ? "Saving…" : "Save"}</button>
        <Message message={message} />
      </div>
    </form>
  );
}
