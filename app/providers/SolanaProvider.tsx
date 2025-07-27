"use client";

import React, { FC, ReactNode, useMemo } from "react";
import {
  ConnectionProvider,
  WalletProvider,
} from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import "@solana/wallet-adapter-react-ui/styles.css";
import { ProgramProvider } from "./ProgramProvider";
import idl from "../lib/idl/bonk_chess.json";

interface SolanaProviderProps {
  children: ReactNode;
}

export const SolanaProvider: FC<SolanaProviderProps> = ({ children }) => {
  const endpoint = "https://letsbonkchess.fun/api/rpc";
  const wssEndpoint = "wss://rpc.letsbonkchess.fun";
  const wallets = useMemo(() => [], []);
  return (
    <ConnectionProvider
      endpoint={endpoint}
      config={{ commitment: "processed", wsEndpoint: wssEndpoint }}
    >
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <ProgramProvider idl={idl}>{children}</ProgramProvider>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
};
