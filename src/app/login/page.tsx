import { Suspense } from "react";
import LoginForm from "./LoginForm";

export const metadata = { title: "Sign in · Trunkline" };

export default function LoginPage() {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#0b1220] text-[#eef2f7]">
      {/* Decorative background blobs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 h-[560px] w-[560px] rounded-full bg-[#2a5bd6] opacity-25 blur-[120px]" />
        <div className="absolute -bottom-32 -right-32 h-[520px] w-[520px] rounded-full bg-[#ef9550] opacity-20 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage: "radial-gradient(#fff 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto grid min-h-screen max-w-[1100px] grid-cols-1 items-center gap-10 px-6 py-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-10">

        {/* Left — brand */}
        <section className="hidden flex-col justify-between lg:flex">
          <div className="flex items-center gap-[10px]">
            <div className="flex h-[36px] w-[36px] items-center justify-center rounded-[10px] bg-[#2a5bd6] shadow-lg shadow-[#2a5bd6]/40">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M2 16V7a1 1 0 0 1 1-1h10v10H3a1 1 0 0 1-1-1Z" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M13 10h5.2a1 1 0 0 1 .83.45L21 13.6V16a1 1 0 0 1-1 1h-7" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
                <circle cx="7" cy="17.5" r="1.5" fill="#fff" />
                <circle cx="17.5" cy="17.5" r="1.5" fill="#fff" />
              </svg>
            </div>
            <span className="text-[20px] font-extrabold tracking-tight">Trunkline</span>
          </div>

          <div>
            <h1 className="text-[44px] font-extrabold leading-[1.05] tracking-tight">
              Dispatch, tracked.
              <span className="block text-[#8aaeff]">Fleet, in focus.</span>
            </h1>
            <p className="mt-5 max-w-[420px] text-[15px] leading-relaxed text-[#9fb0c7]">
              Your freight operation in one place — shipments, fleet, carriers, contracts and the road ahead.
            </p>
            <div className="mt-8 flex gap-6 text-[12px] font-semibold text-[#7889a2]">
              <div className="flex items-center gap-2">
                <span className="h-[8px] w-[8px] rounded-full bg-[#2fbf3f]" />
                System operational
              </div>
              <div className="flex items-center gap-2">
                <span className="h-[8px] w-[8px] rounded-full bg-[#8aaeff]" />
                Live tracking enabled
              </div>
            </div>
          </div>

          <div className="text-[12px] text-[#5c6b7d]">
            © Trunkline · Freight operations platform
          </div>
        </section>

        {/* Right — login card */}
        <section className="relative">
          <div className="absolute inset-0 -z-10 rounded-[26px] bg-gradient-to-br from-[#2a5bd6]/40 to-[#ef9550]/20 blur-2xl" />
          <div className="rounded-[22px] border border-white/10 bg-[#0f1725]/85 p-8 shadow-2xl backdrop-blur-xl sm:p-10">

            <div className="mb-6 flex items-center gap-2 lg:hidden">
              <div className="flex h-[30px] w-[30px] items-center justify-center rounded-[9px] bg-[#2a5bd6]">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                  <path d="M2 16V7a1 1 0 0 1 1-1h10v10H3a1 1 0 0 1-1-1Z" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
                  <path d="M13 10h5.2a1 1 0 0 1 .83.45L21 13.6V16a1 1 0 0 1-1 1h-7" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
                </svg>
              </div>
              <span className="text-[17px] font-extrabold tracking-tight">Trunkline</span>
            </div>

            <h2 className="text-[26px] font-extrabold leading-tight tracking-tight">Welcome back</h2>
            <p className="mt-1.5 text-[13.5px] text-[#9fb0c7]">Sign in to your dispatcher account.</p>

            <Suspense fallback={<FormSkeleton />}>
              <LoginForm />
            </Suspense>

            <div className="mt-6 rounded-[12px] border border-white/10 bg-white/5 p-3.5 text-[11.5px] leading-relaxed text-[#9fb0c7]">
              <div className="mb-1 font-bold text-[#eef2f7]">Demo credentials</div>
              <div><span className="text-[#7889a2]">Username</span> <code className="rounded bg-black/30 px-1.5 py-0.5 font-mono text-[#eef2f7]">admin</code></div>
              <div><span className="text-[#7889a2]">Password</span> <code className="rounded bg-black/30 px-1.5 py-0.5 font-mono text-[#eef2f7]">trunkline</code></div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function FormSkeleton() {
  return (
    <div className="mt-6 flex flex-col gap-4">
      <div className="h-11 animate-pulse rounded-[12px] bg-white/5" />
      <div className="h-11 animate-pulse rounded-[12px] bg-white/5" />
      <div className="h-11 animate-pulse rounded-full bg-white/5" />
    </div>
  );
}
