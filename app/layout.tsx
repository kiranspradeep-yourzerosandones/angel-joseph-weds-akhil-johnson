import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Script from 'next/script';
import {
  Cormorant_Garamond,
  Great_Vibes,
  Cinzel,
  Noto_Serif_Malayalam,
} from 'next/font/google';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '600'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-cormorant',
});
const vibes = Great_Vibes({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-vibes',
});
const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['400', '600'],
  display: 'swap',
  variable: '--font-cinzel',
});
const malayalam = Noto_Serif_Malayalam({
  subsets: ['malayalam'],
  display: 'swap',
  variable: '--font-mal',
});

const SITE = 'https://angel-weds-akhil.vercel.app';
const OG_IMAGE = `${SITE}/og-image.jpg`; // JPEG: WhatsApp/Facebook previews handle it best

export const metadata: Metadata = {
  title: 'Angel Joseph & Akhil Johnson | Wedding Invitation',
  description:
    'With the blessings of God and our families, we invite you to celebrate the wedding of Angel Joseph & Akhil Johnson on January 10th, 2027 at Little Flower Roman Catholic Church, Ernakulam.',
  keywords: ['wedding', 'invitation', 'Angel Joseph', 'Akhil Johnson', 'Christian wedding', '2027', 'Ernakulam'],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE,
    siteName: 'Angel & Akhil Wedding',
    title: 'Angel Joseph & Akhil Johnson | Wedding Invitation',
    description:
      'Join us as we celebrate the union of two souls. Wedding on January 10th, 2027 at Little Flower Roman Catholic Church, Ernakulam.',
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Angel Joseph & Akhil Johnson Wedding Invitation',
        type: 'image/jpeg',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Angel Joseph & Akhil Johnson | Wedding Invitation',
    description: 'Join us for a divine celebration of love and union on January 10th, 2027.',
    images: [OG_IMAGE],
  },
  metadataBase: new URL(SITE),
  robots: 'index, follow',
  authors: [{ name: 'Angel Joseph & Akhil Johnson' }],
  alternates: { canonical: SITE },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#6b1f2e',
};

const eventJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Event',
  name: 'Wedding of Angel Joseph & Akhil Johnson',
  description: 'A Christian wedding celebration',
  startDate: '2027-01-10T16:00:00+05:30',
  endDate: '2027-01-10T23:59:00+05:30',
  eventStatus: 'EventScheduled',
  location: {
    '@type': 'Place',
    name: 'Little Flower Roman Catholic Church',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Ernakulam',
      addressLocality: 'Kochi',
      addressRegion: 'Kerala',
      postalCode: '682000',
      addressCountry: 'IN',
    },
  },
};

/**
 * Zoom blocking WITHOUT touchmove/touchend listeners (those make mobile scrolling laggy).
 * Touch zoom is handled by CSS `touch-action` in globals.css + iOS `gesturestart` below.
 * Desktop ctrl+wheel / ctrl +/- are only blocked on fine-pointer devices.
 */
const noZoomScript = `
(function () {
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  if (window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.metaKey) e.preventDefault();
    }, { passive: false });
    window.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0'].indexOf(e.key) !== -1) e.preventDefault();
    });
  }
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${vibes.variable} ${cinzel.variable} ${malayalam.variable}`}
    >
      <head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Angel & Akhil Wedding" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }}
        />
      </head>
      <body>
        {children}
        <Script id="no-zoom" strategy="afterInteractive">
          {noZoomScript}
        </Script>
      </body>
    </html>
  );
}