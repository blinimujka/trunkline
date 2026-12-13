import TopBar from "@/components/TopBar";
import { Panel } from "@/components/ui";
import TestSend from "./TestSend";
import { getProviderStatus, NOTIFY_EVENTS } from "@/lib/whatsapp";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "WhatsApp notifications · Trunkline" };

export default async function NotificationsSettingsPage() {
  const status = getProviderStatus();

  const recentLogs = await db.message.findMany({
    where: { auto: true },
    orderBy: { createdAt: "desc" },
    take: 15,
    include: { employee: true },
  });

  return (
    <div className="pb-12">
      <TopBar eyebrow="Settings" title="WhatsApp notifications" />
      <main className="mx-auto max-w-[920px] px-7 pt-4 flex flex-col gap-4">

        {/* Provider status */}
        <Panel>
          <div className="flex items-start justify-between gap-6 p-[20px]">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <WhatsAppLogo />
                <h2 className="text-[16px] font-bold">WhatsApp provider</h2>
                <StatusBadge configured={status.configured} />
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
                {status.configured ? (
                  <>
                    Trunkline will send real WhatsApp messages via Twilio from{" "}
                    <code className="rounded bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[12px]">{status.from}</code>.
                  </>
                ) : (
                  <>
                    Running in <b>dry-run mode</b>. Auto-notifications fire and get logged, but nothing is sent to a real
                    phone until you set up Twilio credentials below.
                  </>
                )}
              </p>

              {!status.configured && (
                <details className="mt-4 rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] p-3.5">
                  <summary className="cursor-pointer text-[12.5px] font-bold text-[var(--ink)]">
                    How to enable real WhatsApp sending (Twilio Sandbox, ~5 min, free)
                  </summary>
                  <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5 text-[12.5px] leading-relaxed text-[var(--ink-2)]">
                    <li>
                      Create a free Twilio account at{" "}
                      <a href="https://www.twilio.com/try-twilio" className="text-[var(--accent)] underline" target="_blank" rel="noreferrer">
                        twilio.com/try-twilio
                      </a>
                    </li>
                    <li>
                      In the Twilio console go to <b>Messaging → Try it out → Send a WhatsApp message</b> and switch to the <b>Sandbox</b> tab.
                      Note the sandbox number (typically <code className="font-mono">whatsapp:+14155238886</code>) and the <b>join code</b>.
                    </li>
                    <li>
                      Have each driver send <code className="font-mono">join &lt;your-code&gt;</code> from their WhatsApp to the sandbox number — this
                      opts them in so Twilio will accept messages to them.
                    </li>
                    <li>
                      Add these three variables to your <code className="font-mono">.env.local</code> file at the project root, then restart the dev server:
                      <pre className="mt-2 overflow-x-auto rounded-[8px] bg-[var(--surface)] p-3 font-mono text-[11.5px] leading-relaxed">
{`TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886`}
                      </pre>
                    </li>
                    <li>
                      When you're ready for production, request WhatsApp Business API access in Twilio to get a dedicated sender number
                      and message templates approved.
                    </li>
                  </ol>
                </details>
              )}

              {!status.configured && status.missing.length > 0 && (
                <div className="mt-3 text-[11.5px] text-[var(--ink-mute)]">
                  Missing: {status.missing.map((v) => <code key={v} className="mr-1.5 rounded bg-[var(--surface-2)] px-1 font-mono">{v}</code>)}
                </div>
              )}
            </div>
          </div>
        </Panel>

        {/* Test send */}
        <Panel>
          <div className="p-[20px]">
            <h2 className="mb-1 text-[16px] font-bold">Send a test message</h2>
            <p className="mb-4 text-[12.5px] text-[var(--ink-mute)]">
              Enter a phone number in E.164 format (e.g. <code className="font-mono">+38344555102</code>) to verify delivery.
            </p>
            <TestSend />
          </div>
        </Panel>

        {/* Auto-notification events */}
        <Panel>
          <div className="p-[20px]">
            <h2 className="mb-1 text-[16px] font-bold">Automatic notifications</h2>
            <p className="mb-4 text-[12.5px] text-[var(--ink-mute)]">
              These messages fire automatically when a shipment matches the trigger. The driver's phone number (from the Employee
              record) is used as their WhatsApp number.
            </p>
            <ul className="flex flex-col gap-2">
              {NOTIFY_EVENTS.map((e) => (
                <li key={e.key} className="flex items-start gap-3 rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3">
                  <span
                    className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full"
                    style={{ background: "var(--good)", color: "white" }}
                    aria-hidden
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-bold">{e.label}</div>
                    <div className="mt-0.5 text-[11.5px] text-[var(--ink-mute)]">{e.description}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Panel>

        {/* Recent log */}
        <Panel>
          <div className="p-[20px]">
            <h2 className="mb-1 text-[16px] font-bold">Recent activity</h2>
            <p className="mb-4 text-[12.5px] text-[var(--ink-mute)]">Last 15 auto-notifications across all shipments.</p>
            {recentLogs.length === 0 ? (
              <div className="rounded-[12px] border border-dashed border-[var(--border)] px-4 py-6 text-center text-[12.5px] text-[var(--ink-mute)]">
                No automatic notifications yet.
              </div>
            ) : (
              <ul className="divide-y divide-[var(--border)]">
                {recentLogs.map((m) => {
                  const failed = m.text.includes("FAILED");
                  const dry = m.text.includes("(dry-run)");
                  return (
                    <li key={m.id} className="flex items-start gap-3 py-3">
                      <span
                        className="mt-1 h-2 w-2 flex-none rounded-full"
                        style={{ background: failed ? "var(--serious)" : dry ? "var(--warning)" : "var(--good)" }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="whitespace-pre-wrap text-[12.5px] leading-relaxed text-[var(--ink)]">{m.text}</div>
                        <div className="mt-1 flex items-center gap-2 text-[11px] text-[var(--ink-mute)]">
                          <time>
                            {new Date(m.createdAt).toLocaleString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "numeric",
                              minute: "2-digit",
                            })}
                          </time>
                          {m.employee && <span>· {m.employee.name}</span>}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Panel>
      </main>
    </div>
  );
}

function WhatsAppLogo() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="#25D366" aria-hidden>
      <path d="M17.5 14.4c-.3-.1-1.7-.8-1.9-.9-.3-.1-.4-.2-.6.1-.2.3-.7.8-.8 1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.1-.6-1.4-.8-2-.2-.5-.5-.4-.6-.4H8.3c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.3 5.2 4.6.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.5 15.3L2 22l4.8-1.5A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .9.9-2.9-.2-.3A8 8 0 1 1 12 20z"/>
    </svg>
  );
}

function StatusBadge({ configured }: { configured: boolean }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider"
      style={{
        background: configured ? "color-mix(in srgb, var(--good) 15%, transparent)" : "color-mix(in srgb, var(--warning) 20%, transparent)",
        color: configured ? "var(--good)" : "var(--warning)",
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ background: configured ? "var(--good)" : "var(--warning)" }}
      />
      {configured ? "Connected" : "Dry-run"}
    </span>
  );
}
