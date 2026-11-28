import ServerStatus from "@/components/ServerStatus";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource/great-vibes";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n";
import { AuthProvider } from "@/lib/auth";
import { themeScript } from "@/lib/theme";

export const metadata: Metadata = { title: "Smriti: search your memories and documents", description: "Find any photo, video or document by describing it." };
export const viewport: Viewport = {
  width: "device-width", initialScale: 1, viewportFit: "cover", // phones: draw under the notch/home bar; padding keeps content clear
  themeColor: "#000000",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body><I18nProvider><AuthProvider>{children}</AuthProvider><ServerStatus /></I18nProvider></body>
    </html>
  );
}
