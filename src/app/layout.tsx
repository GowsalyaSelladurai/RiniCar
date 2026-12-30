import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/app/providers";
import { FixedGarageBackground } from "@shared/components/layout/FixedGarageBackground";
import "@shared/styles/globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "RINI CAR CARE | Multi Brand Car Service",
  description:
    "Precision multi-brand car service, foam & interior car wash, certified second-hand cars, and quality-tested spare parts.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#06080B] text-[#0E2E48] overflow-x-hidden">
        <FixedGarageBackground />
        <div className="relative z-10 min-h-full flex flex-col flex-1">
          <Providers>{children}</Providers>
        </div>
      </body>
    </html>
  );
}
