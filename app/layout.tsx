import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata: Metadata = {
  applicationName: "SkyTavra",
  title: "SkyTavra — Live Weather",
  description: "Check the current weather, local time and weather mood in cities worldwide.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
