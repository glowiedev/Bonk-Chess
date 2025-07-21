"use client";

import { BonkChess } from "@/lib/idl/bonk_chess";
import { AnchorProvider, Idl, Program } from "@coral-xyz/anchor";
import { AnchorWallet, useConnection } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { createContext, FC, ReactNode, useMemo } from "react";

export const ProgramContext = createContext<Program<BonkChess> | undefined>(
  undefined
);

interface ProgramProviderProps {
  children: ReactNode;
  idl: any;
}

export const ProgramProvider: FC<ProgramProviderProps> = ({
  children,
  idl,
}) => {
  const { connection } = useConnection();
  const wallet: AnchorWallet = {
    publicKey: PublicKey.default,
    signTransaction: () =>
      Promise.reject(new Error("Dummy wallet cannot sign transactions")),
    signAllTransactions: () =>
      Promise.reject(new Error("Dummy wallet cannot sign all transactions")),
  };
  const provider = useMemo(() => {
    return new AnchorProvider(
      connection,
      wallet,
      AnchorProvider.defaultOptions()
    );
  }, [connection]);
  const program = useMemo(() => {
    return new Program(idl as BonkChess, provider) as Program<BonkChess>;
  }, [idl, provider]);
  return (
    <ProgramContext.Provider value={program}>
      {children}
    </ProgramContext.Provider>
  );
};
