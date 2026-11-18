import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import { site } from "@/lib/site";
import { clockLabel } from "@/lib/sun";
import { Preload } from "@/components/Preload";

const [h0, m0] = site.hours.start.split(":").map(Number);
/** When the rooms open ("10 am"): the page's one start time. */
const START = clockLabel(h0 * 60 + m0).replace(":00", "");
import "./globals.css";

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
});

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });

export const metadata: Metadata = {
  title: `${site.name} · A barn for weddings in ${site.town}, ${site.state}`,
  description: `${site.kind} in ${site.town}, ${site.state}, one wedding a day. Find your date and see the price, then follow one couple's day here, scene by scene, from ${START} to the sparkler send-off.`,
};

export const viewport: Viewport = {
  themeColor: "#1f3a2e",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${instrument.variable} ${manrope.variable}`}>
      <body>
        <Preload />
        {children}
      </body>
    </html>
  );
}
