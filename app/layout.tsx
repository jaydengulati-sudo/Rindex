import type { Metadata } from "next";
import { EB_Garamond, Source_Serif_4, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import FontSwitcher from "@/components/FontSwitcher";

const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin"],
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Rindex: find UChicago clubs by career path",
    template: "%s | Rindex",
  },
  description:
    "The UChicago Rindex helps students find Recognized Student Organizations by career track, commitment level and interest.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const isDev = process.env.NODE_ENV === "development";

  return (
    <html
      lang="en"
      data-font="b"
      className={`${ebGaramond.variable} ${sourceSerif.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        {isDev && <FontSwitcher />}
      </body>
    </html>
  );
}
