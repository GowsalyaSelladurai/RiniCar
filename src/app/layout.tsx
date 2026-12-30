
import type { Metadata } from "next";

import {
  Playfair_Display,
  DM_Sans,
  IBM_Plex_Mono,
} from "next/font/google";

import { Providers } from "@/app/providers";
import { FixedGarageBackground } from "@shared/components/layout/FixedGarageBackground";

import "@/shared/styles/globals.css";

const headingFont = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  display: "swap",
});

const bodyFont = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const technicalFont = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "RINI CAR CARE | Multi Brand Car Service",
  description:
    "Precision multi-brand car service, foam and interior car wash, certified second-hand cars, and quality-tested spare parts.",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth" 
      className={`${headingFont.variable} ${bodyFont.variable} ${technicalFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#06080B] text-[#FFFFFF] overflow-x-hidden">
        <FixedGarageBackground />

        <div className="relative z-10 min-h-full flex flex-col flex-1">
          <Providers>{children}</Providers>
        </div>
      </body>
    </html>
  );
}
