"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addShipmentComment, deleteShipmentComment } from "@/app/actions";

type Comment = { id: string; body: string; createdAt: Date };

export default function CommentsPanel({ shipmentId, initialComments }: { shipmentId: string; initialComments: Comment[] }) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState("");
  const [isPending, startTransition] = useTransition();

  function handlePost() {
    const trimmed = text.trim();
    if (!trimmed) return;
    setText("");
    startTransition(async () => {
      await addShipmentComment(shipmentId, trimmed);
      router.refresh();
    });
  }

  function handleDelete(commentId: string) {
    startTransition(async () => {
      await deleteShipmentComment(commentId, shipmentId);
      router.refresh();
    });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") handlePost();
  }

  return (
    <div className="flex h-full flex-col rounded-[18px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
      <div className="border-b border-[var(--border)] px-[18px] py-[14px]">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-mute)]">
          Comments
          {initialComments.length > 0 && (
            <span className="ml-2 rounded-full bg-[var(--surface-2)] px-[7px] py-[2px] text-[10px] font-bold text-[var(--ink)]">
              {initialComments.length}
            </span>
          )}
        </h3>
      </div>

      {/* Comment list */}
      <div className="flex-1 overflow-y-auto">
        {initialComments.length === 0 ? (
          <div className="flex flex-col items-center gap-1 px-6 py-8 text-center">
            <span className="text-3xl opacity-25">💬</span>
            <p className="text-[12.5px] text-[var(--ink-mute)]">No comments yet</p>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {initialComments.map((c) => (
              <li key={c.id} className={`group relative px-[18px] py-[13px] ${isPending ? "opacity-60" : ""}`}>
                <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-[var(--ink)]">{c.body}</p>
                <div className="mt-[5px] flex items-center justify-between">
                  <time className="text-[11px] text-[var(--ink-mute)]">
                    {new Date(c.createdAt).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </time>
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    disabled={isPending}
                    className="invisible text-[11px] text-[var(--ink-mute)] hover:text-[var(--warning)] disabled:opacity-40 group-hover:visible"
                    aria-label="Delete comment"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Compose area */}
      <div className="border-t border-[var(--border)] p-[14px]">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add a comment… (Ctrl+Enter to post)"
          rows={3}
          disabled={isPending}
          className="w-full resize-none rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] px-[11px] py-[9px] text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-mute)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] disabled:opacity-50"
        />
        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={handlePost}
            disabled={!text.trim() || isPending}
            className="rounded-full bg-[var(--accent-fill)] px-[16px] py-[7px] text-[12px] font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-fill-hover)] disabled:opacity-40"
          >
            {isPending ? "Posting…" : "Post comment"}
          </button>
        </div>
      </div>
    </div>
  );
}
