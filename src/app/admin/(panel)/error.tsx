"use client";

export default function AdminError() {
  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="text-3xl font-bold text-white">This page didn&apos;t load</h1>
      <p className="text-base text-muted">The database may be asleep or unreachable. If it keeps happening, check that your Supabase project isn&apos;t paused.</p>
      <button onClick={() => window.location.reload()} className="rounded-lg bg-primary text-white font-bold px-6 py-3 text-base">Try again</button>
    </div>
  );
}
