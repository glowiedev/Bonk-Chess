import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SolanaProvider } from "@/providers/SolanaProvider";
import Link from "next/link";
import Image from "next/image";
import WalletButton from "@/components/WalletButton";
import { Button } from "@/components/Button";
import Dexscreener from "@/icons/Dexscreener";
import LaunchLab from "@/icons/Launchlab";
import Community from "@/icons/Community";
import Twitter from "@/icons/Twitter";
import ProfileButton from "@/components/ProfileButton";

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
              <Button href={"/leaderboard"} primary>
                <span className="py-0 md:py-[3px]">Leaderboard</span>
              </Button>
              <WalletButton />
              <ProfileButton />
            </div>
          </header>
          <div className="h-[1px] w-full bg-[#BFBFBF] dark:opacity-20" />
          <main>{children}</main>
          <footer className="relative flex flex-row items-end max-w-[1444px] mx-auto py-4 mt-16">
            <Link href={"/"} className="mx-auto lg:mx-0 flex flex-col">
              <Image
                priority={true}
                className="w-28"
                src={"/images/transparent.png"}
                width={500}
                height={500}
                alt={"Bonk Chess Logo"}
              />
              <p className="text-3xl font-extrabold text-white tracking-[5%]">
                BONKCHESS
              </p>
              <span className="text-white font-light text-sm">
                © 2025 Bonk Chess. All rights reserved.
              </span>
            </Link>
            <div className="hidden lg:flex lg:absolute lg:left-1/2 lg:-translate-x-1/2 flex-row justify-between gap-x-32">
              <a
                href="https://dexscreener.com/solana/C5uNXuqj3LecWoCXKwKaELyVJjQyUcPMGFxWcUwkbonk"
                target="_blank"
              >
                <Dexscreener className="w-8" />
              </a>
              <a
                href="https://raydium.io/launchpad/token/?mint=C5uNXuqj3LecWoCXKwKaELyVJjQyUcPMGFxWcUwkbonk"
                target="_blank"
              >
                <LaunchLab className="w-8" />
              </a>
              <a
                href="https://letsbonk.fun/token/C5uNXuqj3LecWoCXKwKaELyVJjQyUcPMGFxWcUwkbonk"
                target="_blank"
              >
                <Image
                  className="w-8"
                  priority={false}
                  src={"https://letsbonk.fun/logos/bonk_fun.png"}
                  width={2000}
                  height={2000}
                  alt="Bonk Fun Logo"
                />
              </a>
              <a
                href="https://x.com/i/communities/1945069884661993875"
                target="_blank"
              >
                <Community className="w-8" />
              </a>
              <a href="https://x.com/LetsBonkChess" target="_blank">
                <Twitter className="w-8" />
              </a>
            </div>
          </footer>
        </SolanaProvider>
      </body>
    </html>
  );
}
