"use client";
import { handleRestocks } from "@/app/admin/actions";
import { Message, plainButton, useAction } from "./ui";

export default function HandleRestockButton({ productName }: { productName: string }) {
  const { isPending, message, run } = useAction();
  return (
    <div className="flex items-center gap-3">
      <Message message={message} />
      <button disabled={isPending} onClick={() => run(() => handleRestocks(productName))} className={plainButton}>{isPending ? "Saving…" : "Mark as done"}</button>
    </div>
  );
}
