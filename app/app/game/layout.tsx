"use client";

import { useWallet } from "@solana/wallet-adapter-react";

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { publicKey } = useWallet();
  return publicKey ? (
    children
  ) : (
    <section className="h-[60vh] mx-auto max-w-7xl flex flex-row justify-center items-center text-white font-extrabold text-4xl">
      <p>Connect Wallet to continue.</p>
    </section>
  );
}
