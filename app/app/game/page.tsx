"use client";

import BaseChessboard from "@/components/BaseChessboard";
import Nameplate from "@/components/Nameplate";
import { useWallet } from "@solana/wallet-adapter-react";

export default function Page() {
  const { publicKey } = useWallet();
  return (
    <div className="mx-auto lg:max-w-7xl max-w-3xl flex flex-col-reverse md:flex-row w-full mt-2 lg:mt-4">
      <div className="mx-auto lg:mx-0 flex flex-col gap-y-1 max-w-[400px] md:max-w-[600px] lg:max-w-[700px]">
        <Nameplate
          address="3NvbFPSCMw82hhcAzM3XnxnbYBZTdx7G1atFzyHCK6uZ"
          side="b"
        />
        <div className="mb-[3px]">
          <BaseChessboard />
        </div>
        <Nameplate address={publicKey!.toBase58()} side="w" />
      </div>
    </div>
  );
}
