import './globals.css';

export const metadata = {
  title: 'Cendol Celebes | Order Cendol Makassar',
  description: 'Website interaktif Cendol Celebes dengan menu, keranjang, checkout takeaway/delivery, COD/QRIS, dan admin CRUD.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
