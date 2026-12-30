import {serviceLinks} from "./lib/searchServices";
import type { Metadata } from "next";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { ClerkProvider } from "@clerk/nextjs";
import GoogleAnalytics from "./components/GoogleAnalytics";
import MobileContactBar from "./components/MobileContactBar";
import "./globals.css";
import "./booking-overrides.css";
import "./konfigurator-preview.css";
import "./theme.css";

const siteUrl = "https://td-fahrzeugcodierung.de";
const googleMapsUrl = "https://www.google.com/maps/search/?api=1&query=TD-Fahrzeugcodierung&query_place_id=ChIJbx46otT5pkcRX9IqdbeMmdU";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "TD Fahrzeugcodierung",
      alternateName: "TD Fahrzeugcodierung Leipzig",
      inLanguage: "de-DE",
      publisher: { "@id": `${siteUrl}/#business` },
    },
    {
      "@type": "LocalBusiness",
      "@id": `${siteUrl}/#business`,
      name: "TD Fahrzeugcodierung",
      url: siteUrl,
      image: `${siteUrl}/td-logo-status.webp`,
      hasOfferCatalog: {"@type":"OfferCatalog",name:"Fahrzeugleistungen",itemListElement:serviceLinks.map(link=>({"@type":"Offer",itemOffered:{"@type":"Service",name:link.label,url:siteUrl+link.href}}))},
      logo: `${siteUrl}/td-logo-status.webp`,
      description:
        "Fahrzeugcodierung und Diagnose für Volkswagen, Audi, SEAT, CUPRA, Škoda, BMW und MINI in Leipzig-Süd.",
      telephone: "+4915563047044",
      email: "info@td-fahrzeugcodierung.de",
      sameAs: [googleMapsUrl],
      address: {
        "@type": "PostalAddress",
        streetAddress: "Schenkendorfstraße 33",
        postalCode: "04275",
        addressLocality: "Leipzig",
        addressCountry: "DE",
      },
      areaServed: [
        { "@type": "City", name: "Leipzig" },
        { "@type": "Country", name: "Deutschland" },
      ],
      knowsAbout: [
        "VAG Fahrzeugcodierung",
        "Fahrzeugdiagnose",
        "VCDS",
        "VCP",
        "ODIS",
        "Remote-Codierung",
        "Volkswagen",
        "Audi",
        "SEAT",
        "CUPRA",
        "Škoda",
      ],
    },
    {
      "@type": "Service",
      "@id": `${siteUrl}/#vehicle-coding-service`,
      name: "Fahrzeugcodierung und Diagnose",
      serviceType: [
        "Fahrzeugcodierung",
        "Fahrzeugdiagnose",
        "Remote-Codierung",
      ],
      provider: { "@id": `${siteUrl}/#business` },
      url: siteUrl,
      areaServed: [
        { "@type": "City", name: "Leipzig" },
        { "@type": "Country", name: "Deutschland" },
      ],
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Fahrzeugcodierung Leipzig | VW, Audi, BMW & MINI | TD",
    template: "%s | TD Fahrzeugcodierung",
  },
  description:
    "VW, Audi, Škoda, SEAT, CUPRA, BMW und MINI in Leipzig-Süd. Funktionen und Preise vergleichen, Termin anfragen oder VAG-Remote-Service wählen.",
  keywords: [
    "VAG Codierung Leipzig",
    "Fahrzeugcodierung Leipzig",
    "VCDS Codierung Leipzig",
    "VCP Codierung Leipzig",
    "VCP Fahrzeugcodierung",
    "VCP Parametrierung",
    "VAG CAN Professional Leipzig",
    "Remote Codierung VAG",
    "VW Codierung Leipzig",
    "Audi Codierung Leipzig",
    "Škoda Codierung Leipzig",
    "SEAT Codierung Leipzig",
    "CUPRA Codierung Leipzig",
    "Fahrzeugdiagnose Leipzig",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "de_DE",
    url: siteUrl,
    siteName: "TD Fahrzeugcodierung",
    title: "Fahrzeugcodierung Leipzig | VW, Audi, BMW & MINI | TD",
    description:
      "Codierung und Diagnose für VW, Audi, SEAT, CUPRA, Škoda, BMW und MINI in Leipzig-Süd.",
    images: [{ url: "/td-hero-chrome-v2.webp", alt: "TD Fahrzeugcodierung – Fahrzeugcodierung und Diagnose in Leipzig und per Remote" }],
  },
  twitter: { card: "summary_large_image", images: ["/td-hero-chrome-v2.webp"] },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  icons: { icon: "/td-logo-status.webp" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}>
    <html suppressHydrationWarning lang="de" data-scroll-behavior="smooth">
      <head>
        <script dangerouslySetInnerHTML={{__html:"(()=>{try{const m=localStorage.getItem('td-theme');if(m==='dark'||m==='light')document.documentElement.dataset.theme=m}catch{}})()"}} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <Script id="google-consent-default" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = window.gtag || gtag;
            gtag('consent', 'default', {
              analytics_storage: 'denied',
              ad_storage: 'denied',
              ad_user_data: 'denied',
              ad_personalization: 'denied',
              wait_for_update: 500
            });
          `}
        </Script>
      </head>
      <body>
        {children}
        <GoogleAnalytics />
        <MobileContactBar />
        <Analytics />
      </body>
    </html>
    </ClerkProvider>
  );
}
