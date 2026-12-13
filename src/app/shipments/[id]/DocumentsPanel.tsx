"use client";

import { useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { uploadShipmentDoc, deleteShipmentDoc } from "@/app/actions";

type Doc = { id: string; name: string; mimeType: string; sizeBytes: number; uploadedAt: Date };

function fileIcon(mime: string) {
  if (mime === "application/pdf") return { label: "PDF", bg: "#e9472020", color: "#c0392b" };
  if (mime.startsWith("image/")) return { label: "IMG", bg: "#1a73e820", color: "#1a73e8" };
  if (mime.includes("word") || mime.includes("document")) return { label: "DOC", bg: "#1976d220", color: "#1565c0" };
  if (mime.includes("sheet") || mime.includes("excel")) return { label: "XLS", bg: "#2e7d3220", color: "#1b5e20" };
  if (mime.includes("presentation") || mime.includes("powerpoint")) return { label: "PPT", bg: "#e6520020", color: "#bf360c" };
  return { label: "FILE", bg: "var(--surface-2)", color: "var(--ink-mute)" };
}

function fmtSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function DocumentsPanel({ shipmentId, initialDocs }: { shipmentId: string; initialDocs: Doc[] }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    startTransition(async () => {
      try {
        await uploadShipmentDoc(shipmentId, fd);
        router.refresh();
      } catch (err) {
        alert(err instanceof Error ? err.message : "Upload failed");
      } finally {
        // reset input so the same file can be re-uploaded if needed
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    });
  }

  function handleDelete(docId: string) {
    if (!confirm("Remove this document?")) return;
    startTransition(async () => {
      await deleteShipmentDoc(docId, shipmentId);
      router.refresh();
    });
  }

  return (
    <div className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
      <div className="flex items-center justify-between border-b border-[var(--border)] px-[18px] py-[14px]">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-mute)]">
          Documents
          {initialDocs.length > 0 && (
            <span className="ml-2 rounded-full bg-[var(--surface-2)] px-[7px] py-[2px] text-[10px] font-bold text-[var(--ink)]">
              {initialDocs.length}
            </span>
          )}
        </h3>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isPending}
          className="flex items-center gap-[6px] rounded-full border border-[var(--border)] bg-[var(--surface)] px-[13px] py-[6px] text-[11.5px] font-bold text-[var(--ink-2)] hover:bg-[var(--surface-2)] disabled:opacity-50"
        >
          {isPending ? (
            <>
              <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--accent)]" />
              Uploading…
            </>
          ) : (
            <>
              <span className="text-[15px] leading-none">+</span> Attach file
            </>
          )}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileChange}
          accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.png,.jpg,.jpeg,.gif,.webp,.txt,.csv"
        />
      </div>

      {initialDocs.length === 0 ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center gap-2 px-6 py-8 text-center transition-colors hover:bg-[var(--surface-2)]"
        >
          <span className="text-3xl opacity-30">📎</span>
          <p className="text-[12.5px] text-[var(--ink-mute)]">No documents yet — click to attach</p>
          <p className="text-[11px] text-[var(--ink-mute)] opacity-70">PDF, Word, Excel, images · max 20 MB</p>
        </div>
      ) : (
        <ul className="divide-y divide-[var(--border)]">
          {initialDocs.map((doc) => {
            const icon = fileIcon(doc.mimeType);
            return (
              <li key={doc.id} className="flex items-center gap-3 px-[18px] py-[12px] hover:bg-[var(--surface-2)]">
                {/* Type badge */}
                <span
                  className="flex h-9 w-9 flex-none items-center justify-center rounded-[9px] text-[9.5px] font-bold"
                  style={{ background: icon.bg, color: icon.color }}
                >
                  {icon.label}
                </span>

                {/* Name + meta */}
                <div className="min-w-0 flex-1">
                  <a
                    href={`/api/shipment-docs/${doc.id}`}
                    download={doc.name}
                    className="block truncate text-[13px] font-semibold text-[var(--ink)] hover:text-[var(--accent)] hover:underline"
                  >
                    {doc.name}
                  </a>
                  <div className="mt-[1px] text-[11px] text-[var(--ink-mute)]">
                    {fmtSize(doc.sizeBytes)} · {new Date(doc.uploadedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </div>
                </div>

                {/* Download + delete */}
                <div className="flex items-center gap-2">
                  <a
                    href={`/api/shipment-docs/${doc.id}`}
                    download={doc.name}
                    className="rounded-full border border-[var(--border)] px-3 py-[5px] text-[11px] font-bold text-[var(--ink-2)] hover:bg-[var(--surface-2)]"
                  >
                    Download
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDelete(doc.id)}
                    disabled={isPending}
                    className="rounded-full px-2 py-[5px] text-[13px] text-[var(--ink-mute)] hover:text-[var(--warning)] disabled:opacity-40"
                    aria-label="Delete document"
                  >
                    ×
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
