import { SEVERITY_META, dueText, type Severity } from "@/lib/alerts";
import { toDateInput } from "@/components/form";

export type DocAttachment = { id: string; name: string; uploadedAt: Date };

/**
 * One compliance document: label, expiry date, optional number, upload, and the current file with preview/download.
 * Inputs are named doc_<TYPE>_date | _number | _file. Uploading again replaces the current file (older files stay as history).
 */
export default function DocumentRow({
  type,
  label,
  hint,
  expiryDate,
  severity,
  documentNumber,
  showNumber,
  attachments,
}: {
  type: string;
  label: string;
  hint?: string;
  expiryDate: Date | null;
  severity: Severity | null;
  documentNumber?: string | null;
  showNumber?: boolean;
  attachments: DocAttachment[];
}) {
  const [current, ...history] = [...attachments].sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
  const meta = severity ? SEVERITY_META[severity] : null;
  return (
    <div className="rounded-[12px] border border-[var(--border)] p-[11px]" style={meta ? { borderColor: meta.color } : undefined}>
      <div className="mb-[7px] flex items-center justify-between gap-2">
        <span className="text-[12px] font-bold text-[var(--ink)]">
          {label}
          {hint && <span className="ml-1.5 font-semibold text-[var(--ink-mute)]">· {hint}</span>}
        </span>
        {meta && expiryDate && (
          <span className="rounded-full px-2 py-[2px] text-[10.5px] font-bold" style={{ background: meta.wash, color: meta.color }}>
            {meta.label} · {dueText(expiryDate)}
          </span>
        )}
      </div>
      <div className={`grid gap-[8px] ${showNumber ? "grid-cols-[150px_1fr_1.3fr]" : "grid-cols-[150px_1.3fr]"}`}>
        <input name={`doc_${type}_date`} type="date" defaultValue={toDateInput(expiryDate)} className="field" aria-label={`${label} date`} />
        {showNumber && (
          <input name={`doc_${type}_number`} defaultValue={documentNumber ?? ""} placeholder="Number (optional)" className="field" aria-label={`${label} number`} />
        )}
        <input
          name={`doc_${type}_file`}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          className="field text-[12px]"
          aria-label={`${label} file`}
        />
      </div>
      {current && (
        <div className="mt-[7px] flex flex-wrap items-center gap-x-3 text-[11.5px] text-[var(--ink-mute)]">
          <span className="font-semibold text-[var(--ink-2)]">{current.name}</span>
          <a href={`/api/attachments/${current.id}`} target="_blank" rel="noreferrer" className="font-bold text-[var(--accent)] hover:underline">
            Preview
          </a>
          <a href={`/api/attachments/${current.id}?download=1`} className="font-bold text-[var(--accent)] hover:underline">
            Download
          </a>
          <span>Choose a file above to replace it{history.length ? ` · ${history.length} older file${history.length > 1 ? "s" : ""} kept` : ""}</span>
        </div>
      )}
    </div>
  );
}
