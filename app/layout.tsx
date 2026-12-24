import type { Metadata, Viewport } from 'next';
import { Modak, Outfit, Yatra_One } from 'next/font/google';
import './globals.css';

const outfit = Outfit({ subsets: ['latin'], weight: ['500', '600', '700', '800', '900'], variable: '--outfit' });
const modak = Modak({ subsets: ['latin', 'devanagari'], weight: '400', variable: '--modak' });
const yatra = Yatra_One({ subsets: ['latin', 'devanagari'], weight: '400', variable: '--yatra' });

export const metadata: Metadata = {
  title: 'NoKlu Bharat Yatra (concept prototype)',
  description: 'A design concept for the NoKlu Bharat Yatra pre-order site.',
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#ff8db6' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN" className={`${outfit.variable} ${modak.variable} ${yatra.variable}`}><body>{children}</body></html>;
}
