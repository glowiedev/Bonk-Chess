"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import Script from "next/script";
import { useEffect } from "react";

export default function JupiterSwap({ mint }: { mint: string }) {
  const walletState = useWallet();
  useEffect(() => {
    //@ts-ignore
    if (!window.Jupiter) return;
    //@ts-ignore
    if (!window.Jupiter.syncProps) return;
    //@ts-ignore
    window.Jupiter.syncProps({
      passthroughWalletContextState: walletState,
    });
  }, [walletState.connected]);
  return (
    <Script
      src="https://terminal.jup.ag/main-v4.js"
      strategy="afterInteractive"
      onLoad={() => {
        //@ts-ignore
        window.Jupiter.init({
          displayMode: "widget",
          defaultExplorer: "Solscan",
          formProps: {
            initialAmount: "1000000000",
            initialInputMint: "So11111111111111111111111111111111111111112",
            initialOutputMint: mint,
            fixedMint: mint,
          },
          enableWalletPassthrough: true,
        });
      }}
    />
  );
}
