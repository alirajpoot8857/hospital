import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "@/styles/globals.css";
import { Providers } from "@/components/Providers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Preloader } from "@/components/layout/Preloader";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { PageTransition } from "@/components/layout/PageTransition";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { ScrollChrome } from "@/components/layout/ScrollChrome";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "AuraCare Hospital — Healing, Reimagined.",
    template: "%s | AuraCare Hospital",
  },
  description:
    "AuraCare Hospital serves the United States and United Kingdom with robotic surgery, 24/7 emergency care, direct insurance billing, and same-day specialist appointments.",
  keywords: [
    "AuraCare Hospital",
    "Cardiology",
    "Neurology",
    "Book Doctor Appointment",
    "Private Health Insurance",
    "US & UK Healthcare",
    "24/7 Emergency",
  ],
  openGraph: {
    title: "AuraCare Hospital — Healing, Reimagined.",
    description:
      "Precision medicine, compassionate care, and seamless US/UK insurance coordination under one roof.",
    type: "website",
    locale: "en_US",
    siteName: "AuraCare Hospital",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const hospitalSchema = {
    "@context": "https://schema.org",
    "@type": "Hospital",
    name: "AuraCare Hospital",
    description:
      "Quaternary care hospital & clinic network across the US and UK with 24/7 emergency, specialist OPD, and direct insurance coordination.",
    telephone: "+1-800-555-0199",
    address: {
      "@type": "PostalAddress",
      streetAddress: "420 East 68th Street",
      addressLocality: "New York",
      addressRegion: "NY",
      postalCode: "10065",
      addressCountry: "US",
    },
    openingHours: "Mo-Su 00:00-23:59",
  };

  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${plusJakarta.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased bg-[#F6F1EA] text-[#0A1A1F] dark:bg-[#061920] dark:text-[#F4F7F6] selection:bg-[#3DDBB5] selection:text-[#061920]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(hospitalSchema) }}
        />
        <Providers>
          <div className="grain-overlay" aria-hidden="true" />
          <Preloader />
          <CustomCursor />
          <Navbar />
          <main className="min-h-screen pt-28">
            <PageTransition>{children}</PageTransition>
          </main>
          <Footer />
          <ScrollChrome />
          <FloatingActions />
          <CookieBanner />
        </Providers>
      </body>
    </html>
  );
}
