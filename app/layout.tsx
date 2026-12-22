import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import { getPreviewRef, PrismicPreview } from "@prismicio/next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getSiteNav } from "@/lib/get-site-nav";
import { siteUrl } from "@/lib/site-url";
import { repositoryName } from "@/prismicio";
import "./globals.css";

// Everything but headings, and headings too if Adobe can't be reached.
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

// Headings: Area, the logo's typeface, from Navigate's Adobe Fonts web project.
// Adobe's licence doesn't allow the files to be hosted here. The font stops
// showing if that Creative Cloud subscription ends.
const AREA = "https://use.typekit.net/uau7ykg.css";

// The site is designed in light colours only. Saying so stops browsers that
// darken pages automatically (Safari's Adaptive Dark Mode, Chrome's auto dark
// theme) from repainting it.
export const viewport: Viewport = {
  colorScheme: "only light",
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: "Ignite Talent | Powered by Navigate",
  description:
    "Help college students make their next move. Campaigns, research and recruitment through the Navigate college network.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const nav = await getSiteNav(await getPreviewRef());

  return (
    <html lang="en-GB" className={figtree.variable}>
      <head>
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="" />
        <link rel="stylesheet" href={AREA} precedence="default" />
      </head>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <a
          href="#main"
          className="sr-only bg-ink px-5 py-3 font-semibold text-white focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:px-5 focus:py-3 focus:outline-3 focus:outline-offset-2 focus:outline-ink"
        >
          Skip to content
        </a>
        <div className="print:hidden">
          <SiteHeader nav={nav} />
        </div>
        <main id="main" tabIndex={-1} className="grow focus:outline-none">
          {children}
        </main>
        <div className="print:hidden">
          <SiteFooter nav={nav} />
        </div>
      </body>
      <PrismicPreview repositoryName={repositoryName} />
    </html>
  );
}
