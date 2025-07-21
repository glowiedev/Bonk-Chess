import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SolanaProvider } from "@/providers/SolanaProvider";
import Link from "next/link";
import Image from "next/image";
import WalletButton from "@/components/WalletButton";
import { Button } from "@/components/Button";

const inter = Inter({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bonk Chess",
  description: "On-Chain Solana Chess Engine",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} antialiased min-h-screen bg-background`}
      >
        <SolanaProvider>
          <header className="flex flex-col items-center justify-between gap-4 px-4 py-5 lg:h-[95.99px] lg:flex-row sm:px-8 lg:px-24 bg-secondary">
            <div className="flex flex-row items-center gap-4">
              <Link href={"/"} className="flex items-center gap-2">
                <Image
                  priority={true}
                  className="w-14"
                  src={"/images/transparent.png"}
                  width={500}
                  height={500}
                  alt={"Bonk Chess Logo"}
                />
                <p className="text-3xl font-extrabold text-white tracking-[5%]">
                  BONKCHESS
                </p>
              </Link>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <Button primary>
                <span className="py-0 md:py-[3px]">Leaderboard</span>
              </Button>
              <WalletButton />
            </div>
          </header>
          <div className="h-[1px] w-full bg-[#BFBFBF] dark:opacity-20" />
          <main>{children}</main>
          <footer></footer>
        </SolanaProvider>
      </body>
    </html>
  );
}
