import type { Metadata } from "next";
import "../(marketing)/fonts.css";
import "./globals.css";
import { Providers } from "./providers";



export const metadata: Metadata = {
  title: "FirstMover - Interactive Open House Map",
  description: "Find open houses in New York City",
};

// Allow iframe embedding
export const viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "white" }, { media: "(prefers-color-scheme: dark)", color: "black" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className="font-sans antialiased"
      >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
