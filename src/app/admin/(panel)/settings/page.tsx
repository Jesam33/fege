import SettingsForm, { type SettingsSection } from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/admin/auth";
import { fetchSettings } from "@/lib/data";

const SECTIONS: SettingsSection[] = [
  {
    title: "WhatsApp",
    fields: [{ key: "whatsapp", label: "Number for orders and restocks", hint: "With the country code, e.g. 2348012345678." }],
  },
  {
    title: "Social links",
    hint: "Used by the icons at the top of the homepage.",
    fields: [
      { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/…" },
      { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/…" },
      { key: "twitter", label: "X / Twitter", placeholder: "https://x.com/…" },
    ],
  },
];

export default async function SettingsPage() {
  const settings = await fetchSettings(await requireAdmin());
  return (
    <>
      <h1 className="text-3xl font-bold text-white">Settings</h1>
      <SettingsForm settings={settings} sections={SECTIONS} />
    </>
  );
}
