import type { Metadata } from "next";
import { EB_Garamond, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// Font option B: EB Garamond for headings, Source Serif 4 for body text.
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

const DESCRIPTION =
  "The UChicago Rindex helps students find Recognized Student Organizations by career track, commitment level and interest.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Rindex: find UChicago clubs by career path",
    template: "%s | Rindex",
  },
  description: DESCRIPTION,
  applicationName: "Rindex",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: "Rindex: find UChicago clubs by career path",
    description: DESCRIPTION,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${ebGaramond.variable} ${sourceSerif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-maroon focus:px-4 focus:py-2.5 focus:text-paper"
        >
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
