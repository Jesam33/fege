"use client";
import { useActionState, useState } from "react";
import { login } from "@/app/admin/actions";
import { Field, inputClass, primaryButton } from "./ui";

export default function LoginForm() {
  const [state, action, isPending] = useActionState(login, {});
  const [showPassword, setShowPassword] = useState(false);
  return (
    <form action={action} className="flex flex-col gap-5">
      <Field label="Email"><input name="email" type="email" autoComplete="username" required className={inputClass} /></Field>
      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="text-base font-semibold text-white">Password</label>
        <div className="relative">
          <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required className={`${inputClass} pr-14`} />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 w-12 flex items-center justify-center text-muted hover:text-white"
          >
            {showPassword ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            )}
          </button>
        </div>
      </div>
      {state.error && <p role="alert" className="text-base text-red-400">{state.error}</p>}
      <button disabled={isPending} className={primaryButton}>{isPending ? "Logging in…" : "Log in"}</button>
    </form>
  );
}
