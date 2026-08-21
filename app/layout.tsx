

import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}

export const metadata = {
  title: "LUNE BAKERY | Pickup Order",
  description: "ベーカリーの受け取り予約アプリ",
};
