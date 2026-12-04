import type { Metadata } from "next";
import "./globals.css";
import "./professional-sections.css";

export const metadata: Metadata = {
  title: "علی کاوسی | بازاریابی، تجربهٔ مشتری و ساخت محصول",
  description: "روایت کار علی کاوسی در بازاریابی، تجربهٔ مشتری، تحلیل داده و ساخت محصول با هوش مصنوعی.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
