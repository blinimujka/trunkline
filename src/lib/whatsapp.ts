/**
 * WhatsApp messaging provider.
 *
 * Supports two modes:
 *   - Twilio (set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM)
 *   - Dry-run (no env vars set): logs to console, no external call. Still records
 *     the message in the Message table so the UI shows the full flow for demos.
 *
 * Twilio sandbox setup (free, 5 min):
 *   1. Create a free Twilio account at twilio.com
 *   2. In console → Messaging → Try it → Send a WhatsApp message → Sandbox
 *   3. Copy your Sandbox number (usually whatsapp:+14155238886) and join code
 *   4. Each driver sends "join <code>" to that number from WhatsApp to opt in
 *   5. Set env vars:
 *        TWILIO_ACCOUNT_SID=ACxxxxxxxxx
 *        TWILIO_AUTH_TOKEN=xxxxxxxxx
 *        TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
 */

import { db } from "@/lib/db";

export type WhatsAppResult = {
  ok: boolean;
  mode: "twilio" | "dry-run";
  sid?: string;
  error?: string;
  to: string;
  body: string;
};

export type ProviderStatus = {
  configured: boolean;
  mode: "twilio" | "dry-run";
  from?: string;
  missing: string[];
};

export function getProviderStatus(): ProviderStatus {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM;

  const missing: string[] = [];
  if (!sid) missing.push("TWILIO_ACCOUNT_SID");
  if (!token) missing.push("TWILIO_AUTH_TOKEN");
  if (!from) missing.push("TWILIO_WHATSAPP_FROM");

  if (missing.length === 0) {
    return { configured: true, mode: "twilio", from, missing: [] };
  }
  return { configured: false, mode: "dry-run", from, missing };
}

/** Normalise an inbound phone number into Twilio's `whatsapp:+<E.164>` format. */
function normalizeTo(raw: string): string {
  if (!raw) return "";
  if (raw.startsWith("whatsapp:")) return raw;
  // Strip everything except digits and leading +
  const digits = raw.replace(/[^\d+]/g, "");
  if (!digits) return "";
  const withPlus = digits.startsWith("+") ? digits : "+" + digits;
  return `whatsapp:${withPlus}`;
}

/**
 * Send a WhatsApp message. Never throws — a failure returns `ok: false` with an
 * error string, so server actions can keep running after a messaging failure.
 */
export async function sendWhatsApp(options: {
  to: string;
  body: string;
  /** Optional Employee id so the log row can be linked back to a driver. */
  employeeId?: string | null;
  /** Prefix to use in the log row; defaults to "WhatsApp". */
  logPrefix?: string;
}): Promise<WhatsAppResult> {
  const { to, body, employeeId, logPrefix = "WhatsApp" } = options;
  const normalised = normalizeTo(to);

  if (!normalised) {
    return { ok: false, mode: "dry-run", to, body, error: "Missing or invalid phone number" };
  }

  const status = getProviderStatus();

  // ---------- Dry-run (demo / dev without Twilio) ----------
  if (status.mode === "dry-run") {
    // eslint-disable-next-line no-console
    console.log(`[whatsapp:dry-run] → ${normalised}\n  ${body}`);
    await recordLog({
      employeeId,
      text: `${logPrefix} (dry-run) → ${normalised}: ${body}`,
      auto: true,
    });
    return { ok: true, mode: "dry-run", to: normalised, body };
  }

  // ---------- Twilio ----------
  const sid = process.env.TWILIO_ACCOUNT_SID!;
  const token = process.env.TWILIO_AUTH_TOKEN!;
  const from = process.env.TWILIO_WHATSAPP_FROM!;
  const url = `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`;

  const basic = Buffer.from(`${sid}:${token}`).toString("base64");

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        From: from,
        To: normalised,
        Body: body,
      }).toString(),
    });

    const data = (await res.json()) as { sid?: string; message?: string; code?: number };

    if (!res.ok) {
      const errMsg = data.message ?? `Twilio error ${res.status}`;
      await recordLog({
        employeeId,
        text: `${logPrefix} FAILED → ${normalised}: ${errMsg}`,
        auto: true,
      });
      return { ok: false, mode: "twilio", to: normalised, body, error: errMsg };
    }

    await recordLog({
      employeeId,
      text: `${logPrefix} → ${normalised}: ${body}`,
      auto: true,
    });
    return { ok: true, mode: "twilio", sid: data.sid, to: normalised, body };
  } catch (e) {
    const errMsg = e instanceof Error ? e.message : String(e);
    await recordLog({
      employeeId,
      text: `${logPrefix} FAILED → ${normalised}: ${errMsg}`,
      auto: true,
    });
    return { ok: false, mode: "twilio", to: normalised, body, error: errMsg };
  }
}

async function recordLog(data: { employeeId?: string | null; text: string; auto: boolean }) {
  try {
    await db.message.create({
      data: {
        employeeId: data.employeeId ?? undefined,
        text: data.text,
        auto: data.auto,
      },
    });
  } catch {
    // swallow — logging must never crash the main flow
  }
}

// ──────────────────────────────────────────────────────────
// Message templates
// ──────────────────────────────────────────────────────────

export type ShipmentForNotify = {
  code: string;
  origin: string;
  destination: string;
  pickupAt: Date | null;
  etaAt?: Date | null;
};

function fmtDateTime(d: Date | null | undefined) {
  if (!d) return "TBD";
  return new Date(d).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export const templates = {
  assigned(driverName: string, s: ShipmentForNotify) {
    return [
      `🚚 Hi ${driverName}, you've been assigned a new shipment.`,
      ``,
      `*${s.code}*`,
      `${s.origin} → ${s.destination}`,
      `Pickup: ${fmtDateTime(s.pickupAt)}`,
      s.etaAt ? `ETA: ${fmtDateTime(s.etaAt)}` : "",
      ``,
      `— Trunkline Dispatch`,
    ]
      .filter(Boolean)
      .join("\n");
  },

  inTransit(driverName: string, s: ShipmentForNotify) {
    return `🚛 ${driverName}, shipment *${s.code}* is now marked IN TRANSIT. Safe trip! — Trunkline`;
  },

  atRisk(driverName: string, s: ShipmentForNotify) {
    return [
      `⚠️ ${driverName}, shipment *${s.code}* has been flagged AT RISK.`,
      `${s.origin} → ${s.destination}`,
      ``,
      `Please check in with dispatch when safe. — Trunkline`,
    ].join("\n");
  },

  delayed(driverName: string, s: ShipmentForNotify) {
    return [
      `🕒 ${driverName}, shipment *${s.code}* is marked DELAYED.`,
      `${s.origin} → ${s.destination}`,
      ``,
      `Call dispatch to update ETA. — Trunkline`,
    ].join("\n");
  },

  delivered(driverName: string, s: ShipmentForNotify) {
    return `✅ ${driverName}, shipment *${s.code}* has been marked DELIVERED. Thank you! — Trunkline`;
  },

  test() {
    return `✅ Trunkline test message — your WhatsApp integration is working.`;
  },
};

export const NOTIFY_EVENTS = [
  { key: "assigned", label: "Shipment assigned to driver", description: "When a new shipment is assigned to one of your trucks" },
  { key: "inTransit", label: "Status → In transit", description: "When a shipment status moves to TRANSIT" },
  { key: "atRisk", label: "Status → At risk", description: "When a shipment is flagged RISK" },
  { key: "delayed", label: "Status → Delayed", description: "When a shipment is marked DELAYED" },
  { key: "delivered", label: "Status → Delivered", description: "When a shipment is completed" },
] as const;
