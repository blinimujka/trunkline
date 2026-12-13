"use client";

import { useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { loginAction } from "@/app/authActions";

export default function LoginForm() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/";
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    setError(null);
    formData.set("next", next);
    startTransition(async () => {
      const result = await loginAction(formData);
      if (result?.error) setError(result.error);
      // Success redirects server-side; nothing to do here.
    });
  }

  return (
    <form action={handleSubmit} className="mt-6 flex flex-col gap-3.5">
      <label className="flex flex-col gap-1.5">
        <span className="text-[11.5px] font-bold uppercase tracking-wider text-[#7889a2]">Username</span>
        <input
          name="username"
          type="text"
          autoComplete="username"
          autoFocus
          required
          disabled={isPending}
          placeholder="admin"
          className="h-11 rounded-[12px] border border-white/10 bg-white/5 px-4 text-[14px] text-[#eef2f7] placeholder:text-[#5c6b7d] transition focus:border-[#8aaeff] focus:bg-white/10 focus:outline-none disabled:opacity-60"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-[11.5px] font-bold uppercase tracking-wider text-[#7889a2]">Password</span>
        <div className="relative">
          <input
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            disabled={isPending}
            placeholder="••••••••"
            className="h-11 w-full rounded-[12px] border border-white/10 bg-white/5 px-4 pr-11 text-[14px] text-[#eef2f7] placeholder:text-[#5c6b7d] transition focus:border-[#8aaeff] focus:bg-white/10 focus:outline-none disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            tabIndex={-1}
            className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#7889a2] hover:bg-white/5 hover:text-[#eef2f7]"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
              </svg>
            )}
          </button>
        </div>
      </label>

      {error && (
        <div className="flex items-start gap-2 rounded-[10px] border border-[#ef5350]/40 bg-[#ef5350]/10 px-3 py-2.5 text-[12.5px] text-[#ffb3b0]">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-none">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="mt-2 flex h-11 items-center justify-center gap-2 rounded-full bg-[#2a5bd6] text-[14px] font-bold text-white transition hover:bg-[#3d6fe6] active:scale-[0.98] disabled:opacity-70"
      >
        {isPending ? (
          <>
            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Signing in…
          </>
        ) : (
          <>
            Sign in
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </>
        )}
      </button>
    </form>
  );
}
