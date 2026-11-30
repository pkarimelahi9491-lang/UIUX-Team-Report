import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Catalog Generator — Create Product Catalogs with AI',
  description:
    'Upload your product data and assets. AI creates a complete interactive product catalog.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0f0f23] text-[#e0e0e0] antialiased">
        {children}
      </body>
    </html>
  );
}
