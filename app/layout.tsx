import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fridge-to-Recipe AI Generator",
  description: "Turn leftover ingredients in your fridge into delicious chef-inspired recipes instantly using AI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-slate-100 flex flex-col min-h-screen">
        {children}
      </body>
    </html>
  );
}
