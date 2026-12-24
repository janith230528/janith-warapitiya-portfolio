import type { Metadata } from "next";
import { Black_Ops_One, Lexend_Deca } from "next/font/google";
import "./globals.css";
import Navbar from "./(components)/Navbar";
import PointerEffects from "./(components)/PointerEffects";
import PortfolioBackground from "./(components)/PortfolioBackground";

const lexendDeca = Lexend_Deca({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-lexend-deca",
  display: "swap",
});

const blackOpsOne = Black_Ops_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-black-ops-one",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Janith Warapitiya",
  description: "Created by Janith Warapitiya",
  icons: {
    icon: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${lexendDeca.variable} ${blackOpsOne.variable} font-lexend-deca antialiased bg-[#04001A] text-white overflow-x-clip`}
      >
        <PortfolioBackground />
        <Navbar />
        {children}
        <PointerEffects />
      </body>
    </html>
  );
}
