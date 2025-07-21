"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import WalletIcon from "@heroicons/react/24/outline/WalletIcon";
import dynamic from "next/dynamic";
import { shortenAddress } from "@/lib/utils";

const WalletMultiButton = dynamic(
  () =>
    import("@solana/wallet-adapter-react-ui").then(
      (mod) => mod.WalletMultiButton
    ),
  {
    ssr: false,
  }
);

export default function WalletButton() {
  const { publicKey } = useWallet();
  return (
    <div className="inline-block">
      <WalletMultiButton>
        {publicKey ? (
          <span className="ml-1">{shortenAddress(publicKey)}</span>
        ) : (
          <div className="flex items-center gap-x-2">
            <WalletIcon className="w-6" />
            <span>Connect Wallet</span>
          </div>
        )}
      </WalletMultiButton>
    </div>
  );
}
