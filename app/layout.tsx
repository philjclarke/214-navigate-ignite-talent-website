import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { PrismicPreview } from "@prismicio/next";
import { repositoryName } from "@/prismicio";
import "./globals.css";

// Placeholder typeface until the approved brand fonts are supplied. The optical
// size axis gives large headings Inter's tighter display shapes.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", axes: ["opsz"] });

// The site is designed in light colours only. Saying so stops browsers that
// darken pages automatically (Safari's Adaptive Dark Mode, Chrome's auto dark
// theme) from repainting it.
export const viewport: Viewport = {
  colorScheme: "only light",
};

export const metadata: Metadata = {
  title: "Ignite Talent | Powered by Navigate",
  description:
    "Help college students make their next move. Campaigns, research and recruitment through the Navigate college network.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={inter.variable}>
      <body className="font-sans antialiased">
        <main>{children}</main>
      </body>
      <PrismicPreview repositoryName={repositoryName} />
    </html>
  );
}
