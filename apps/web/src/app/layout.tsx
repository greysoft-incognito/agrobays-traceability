import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/jetbrains-mono';
import './globals.css';
import { ThemeStyle } from '@agrobays/ui/web';
import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'Agrobays Traceability',
    template: '%s · Agrobays Traceability',
  },
  description: 'Trace every batch from origin to buyer, and prove it to any destination market.',
};

export const viewport: Viewport = {
  themeColor: '#0F2A1F',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <head>
        <ThemeStyle />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
