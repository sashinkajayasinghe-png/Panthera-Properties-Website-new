import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { BRAND, SITE_URL } from "@/lib/constants";
import "./globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});
const sans = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND.name} — Luxury Real Estate in Colombo, Sri Lanka`,
    template: `%s — ${BRAND.name}`,
  },
  description:
    "Panthera Properties is a luxury real estate brokerage in Colombo, Sri Lanka — apartments, penthouses, houses, villas, land and investment properties.",
  applicationName: BRAND.name,
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    locale: "en_LK",
    url: SITE_URL,
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#090909",
  width: "device-width",
  initialScale: 1,
};


export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body className="min-h-dvh bg-ink text-ivory">

        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-4QP6J798E8"
          strategy="afterInteractive"
        />

        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-4QP6J798E8');

document.addEventListener('click', function(e) {
  if (window.location.pathname.startsWith('/admin')) return;

  var link = e.target instanceof Element
    ? e.target.closest('a[href]')
    : null;

  if (!link) return;

  var href = (link.getAttribute('href') || '').toLowerCase();

  if (
    href.startsWith('https://wa.me/') ||
    href.startsWith('https://api.whatsapp.com/') ||
    href.startsWith('https://web.whatsapp.com/')
  ) {
    gtag('event', 'whatsapp_click');
  } else if (href.startsWith('tel:')) {
    gtag('event', 'phone_click');
  } else if (href.startsWith('mailto:')) {
    gtag('event', 'email_click');
  }
});

          `}
        </Script>

        {children}
      </body>
    </html>
  );
}
