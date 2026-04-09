import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "bootstrap/dist/css/bootstrap-grid.min.css";
import AppCookiesProvider from "./components/ui/appCookiesProvider";
import AppToastProvider from "./components/ui/toastProvider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Sentia",
  description: "Sentia",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body
        className={`${inter.variable} antialiased`}
        style={{ fontFamily: 'var(--font-inter), sans-serif' }}
      >
        <AppCookiesProvider>
          <AppToastProvider />
          {children}
        </AppCookiesProvider>
      </body>
    </html>
  );
}
