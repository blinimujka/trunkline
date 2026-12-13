import type { Metadata } from "next";
import { Outfit, Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import LayoutShell from "@/components/LayoutShell";
import { getSession } from "@/lib/auth";
import "./globals.css";

const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], weight: ["600", "700", "800"] });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: "Trunkline",
  description: "Fleet dispatch, shipments, and logistics tracking.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const safeSession = session
    ? { name: session.name, role: session.role, username: session.username }
    : null;

  return (
    <html lang="en" className={`${outfit.variable} ${jakarta.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <head>
        {/* Strip browser-extension-injected attributes (BitDefender, password managers) before React hydrates */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function(){
                var attrs = ['bis_skin_checked','bis_register','__processed_'];
                function strip(el){
                  if (!el || !el.getAttributeNames) return;
                  el.getAttributeNames().forEach(function(name){
                    if (attrs.some(function(a){ return name.indexOf(a) === 0; })) el.removeAttribute(name);
                  });
                }
                function sweep(root){
                  strip(root);
                  if (root.querySelectorAll) root.querySelectorAll('*').forEach(strip);
                }
                sweep(document.documentElement);
                new MutationObserver(function(muts){
                  muts.forEach(function(m){
                    if (m.type === 'attributes') strip(m.target);
                    m.addedNodes && m.addedNodes.forEach(function(n){ if (n.nodeType === 1) sweep(n); });
                  });
                }).observe(document.documentElement, { attributes: true, subtree: true, childList: true });
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen" suppressHydrationWarning>
        <LayoutShell session={safeSession}>{children}</LayoutShell>
      </body>
    </html>
  );
}
