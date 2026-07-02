import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import Analytics from "@/components/Analytics";
import "./globals.css";

const display = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
});

const sans = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["200", "300", "400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ourdearfaith.example.com"),
  title: "ourdearfaith — The Bridge Between Modern Science & Ancient Wisdom",
  description:
    "An immersive journey toward conscious living. Neuroscience, psychology and quantum physics woven with philosophy, spirituality, Ayurveda, Yoga and the Bhagavad Gita — learning, community, healing, livelihood and retreat, in one complete map.",
  keywords: [
    "conscious living",
    "spirituality",
    "meditation",
    "ancient wisdom",
    "quantum physics",
    "neuroscience",
    "Bhagavad Gita",
    "Ayurveda",
    "yoga",
    "wellness retreat",
  ],
  openGraph: {
    title: "ourdearfaith — A Complete Map for Conscious Living",
    description:
      "Experience the bridge between Modern Science and Ancient Wisdom. Scroll through eight worlds guided by a spirit of light.",
    type: "website",
    siteName: "ourdearfaith",
  },
  twitter: {
    card: "summary_large_image",
    title: "ourdearfaith — A Complete Map for Conscious Living",
    description:
      "An immersive cinematic journey toward conscious living.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#030312",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${sans.variable} antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
