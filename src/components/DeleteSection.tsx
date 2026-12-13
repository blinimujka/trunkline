"use client";

import { useTransition } from "react";
import { Panel } from "./ui";

/** "Danger zone" panel with a confirm-before-delete button. Pass a bound server action. */
export default function DeleteSection({
  title,
  description,
  confirmText,
  action,
}: {
  title: string;
  description: string;
  confirmText: string;
  action?: () => Promise<void>;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <Panel className="flex items-center justify-between gap-4 p-[20px]">
      <div>
        <div className="text-[13px] font-bold">{title}</div>
        <div className="mt-[2px] text-[11.5px] text-[var(--ink-mute)]">{description}</div>
      </div>
      {action && (
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            if (!confirm(confirmText)) return;
            startTransition(() => action());
          }}
          className="flex-none rounded-full border border-[var(--critical)] px-[16px] py-[9px] text-[12.5px] font-bold text-[var(--critical)] hover:bg-[var(--critical-wash)] disabled:opacity-50"
        >
          {pending ? "Deleting…" : "Delete"}
        </button>
      )}
    </Panel>
  );
}
