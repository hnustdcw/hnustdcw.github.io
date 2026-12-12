import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { site } from "./content";
import { MusicPlaybackProvider } from "./music-playback";
import { SharedMusicControls } from "./music-player";
import "./styles.css";

export const metadata: Metadata = {
  title: { default: site.title, template: `%s · ${site.title}` },
  description: site.description,
  manifest: "/manifest.json",
  icons: { icon: "/favicon.png", apple: "/images/icon-192.png" },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="zh-CN" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: "if (/Windows|Win32/i.test(navigator.userAgent)) document.documentElement.classList.add('windows');" }} />
        <MusicPlaybackProvider>
          {children}
          <SharedMusicControls />
        </MusicPlaybackProvider>
        <Toaster position="bottom-right" closeButton />
      </body>
    </html>
  );
}
