"use client";
import { useState } from "react";
import { deleteOrder, saveOrderNote, setOrderStatus } from "@/app/admin/actions";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/types";
import { Field, Message, cardClass, inputClass, plainButton, useAction } from "./ui";

export default function OrderCard({ order, date }: { order: Order; date: string }) {
  const { isPending, message, run } = useAction();
  const [note, setNote] = useState(order.note);

  return (
    <li className={`${cardClass} flex flex-col gap-4 ${isPending ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-white font-mono">{order.reference}</h2>
          <span className="text-base text-muted">{date}</span>
        </div>
        <span className="text-2xl font-bold text-white">₦{Number(order.total).toLocaleString()}K</span>
      </div>
      <ul className="flex flex-col gap-1 text-base text-white">
        {order.items.map((item, i) => (
          <li key={i} className="flex justify-between gap-4">
            <span>{item.quantity} × {item.name}{item.variant ? ` — ${item.variant}` : ""}</span>
            <span className="text-muted shrink-0">₦{(item.price * item.quantity).toLocaleString()}K</span>
          </li>
        ))}
      </ul>
      <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr_auto] gap-4 items-end">
        <Field label="Status">
          <select value={order.status} disabled={isPending} onChange={(e) => { const status = e.target.value as OrderStatus; run(() => setOrderStatus(order.id, status), "Status saved."); }} className={`${inputClass} capitalize`}>
            {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Private note">
          <input maxLength={1000} value={note} placeholder="Customer name, address, size…" onChange={(e) => setNote(e.target.value)} className={inputClass} />
        </Field>
        <button disabled={isPending || note === order.note} onClick={() => run(() => saveOrderNote(order.id, note), "Note saved.")} className={`${plainButton} h-[50px]`}>Save note</button>
      </div>
      <div className="flex justify-between gap-4">
        <Message message={message} />
        <button disabled={isPending} onClick={() => { if (confirm(`Delete order ${order.reference} for good?`)) run(() => deleteOrder(order.id)); }} className="ml-auto text-base text-muted underline hover:text-red-400">Delete</button>
      </div>
    </li>
  );
}
