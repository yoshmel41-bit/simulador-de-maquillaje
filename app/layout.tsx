import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'Makeup Store Simulator 3D',
  description: 'Simulador 3D low-poly estilo Roblox de tienda de maquillaje en un centro comercial.',
  openGraph: {
    title: 'Makeup Store Simulator 3D',
    description: 'Simulador 3D low-poly estilo Roblox de tienda de maquillaje en un centro comercial.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Makeup Store Simulator 3D',
    description: 'Simulador 3D low-poly estilo Roblox de tienda de maquillaje en un centro comercial.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
