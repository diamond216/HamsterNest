import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { NestProvider } from "@/lib/nest";
import { Shell } from "@/components/Shell";
import { asset } from "@/lib/paths";
import "./styles/nest.css";
import "./styles/session.css";
import "./styles/guide.css";
import "./styles/motion.css";
import "./styles/upload.css";
import "./styles/edit.css";
import "./styles/settings.css";
import "./styles/my-projects.css";
import "./styles/color-picker.css";
import "./styles/project-v6.css";

const HEAD = `try{var d=document.documentElement,t=localStorage.getItem("nest-theme");if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";d.dataset.theme=t;var m=localStorage.getItem("nest-motion");if(m==="off"||(m===null&&matchMedia("(prefers-reduced-motion: reduce)").matches))d.classList.add("calm");var l=localStorage.getItem("nest-lang");if(l==="th")d.lang="th";var n=performance.getEntriesByType("navigation")[0];if(!n||n.type!=="back_forward")d.classList.add("ld")}catch(e){}`;

export const metadata: Metadata = {
  title: "Hamster Nest",
  icons: {
    icon: [{ url: asset("/img/favicon.ico"), sizes: "any" }, { url: asset("/img/favicon-32.png"), type: "image/png" }],
    apple: asset("/img/apple-touch-icon.png"),
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: HEAD }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai+Looped:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&family=Bai+Jamjuree:wght@500;600;700&display=swap" />
      </head>
      <body suppressHydrationWarning>
        <NestProvider>
          <Shell>{children}</Shell>
        </NestProvider>
      </body>
    </html>
  );
}
