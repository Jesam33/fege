import SettingsForm, { type SettingsSection } from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/admin/auth";
import { fetchSettings } from "@/lib/data";

const SECTIONS: SettingsSection[] = [
  {
    title: "Top of the page",
    fields: [
      { key: "heroLabel", label: "Drop label" },
      { key: "heroText", label: "Intro", long: true },
      { key: "heroLine1", label: "Bold line" },
      { key: "heroLine2", label: "Small line" },
      { key: "marquee", label: "Scrolling words", hint: "One per line." },
    ],
  },
  {
    title: "Release banner (video wall)",
    fields: [
      { key: "bannerShow", label: "Show this section" },
      { key: "bannerLabel", label: "Label" },
      { key: "bannerTitle", label: "Title" },
      { key: "bannerTitleRed", label: "Title, red line" },
      { key: "bannerText", label: "Text", long: true },
    ],
  },
  {
    title: "New Drop section",
    hint: "The pieces come from Products: turn on New drop or Homepage spotlight there.",
    fields: [
      { key: "dropTicker", label: "Red scrolling ticker", hint: "One per line." },
      { key: "dropLabel", label: "Label" },
      { key: "dropTitle", label: "Title" },
      { key: "dropTitleColour", label: "Title, colour-shifting line" },
      { key: "dropText", label: "Text", long: true },
      { key: "dropOriginalChip", label: "Green colourway tag", hint: "Leave empty to hide it." },
    ],
  },
  {
    title: "Drop film",
    fields: [
      { key: "filmShow", label: "Show this section" },
      { key: "filmLabel", label: "Label" },
      { key: "filmTitle", label: "Title", hint: "Also shown on the video wall." },
      { key: "filmTitleRed", label: "Word in the title to make red" },
      { key: "filmText", label: "Text", long: true },
    ],
  },
];

export default async function HomepagePage() {
  const settings = await fetchSettings(await requireAdmin());
  return (
    <>
      <h1 className="text-3xl font-bold text-white">Homepage</h1>
      <SettingsForm settings={settings} sections={SECTIONS} />
    </>
  );
}
