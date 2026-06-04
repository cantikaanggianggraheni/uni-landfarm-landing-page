import type { Metadata } from 'next';
import '../index.css';

export const metadata: Metadata = {
  title: 'Uni-LanFaram | AI CMS Landing Page',
  description: 'Bantu kembangkan bisnis agrikultur, UMKM, dan produk lokal Anda.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="antialiased">
        <div id="root">{children}</div>
      </body>
    </html>
  );
}
