"use client";

import { Button } from "@/components/Button";
import { useProgram } from "@/hooks/useProgram";
import { TOKEN_MINT } from "@/lib/utils";
import { TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import { useRouter } from "next/navigation";

export default function Page() {
  const router = useRouter();
  const program = useProgram();
  const { publicKey, wallet } = useWallet();
  async function createPrizePool() {
    const [prizePoolPda, _prizeBump] = PublicKey.findProgramAddressSync(
      [Buffer.from("prize"), TOKEN_MINT.toBuffer()],
      program.programId
    );
    const [chessProgramDataAddress] = PublicKey.findProgramAddressSync(
      [program.programId.toBuffer()],
      new PublicKey("BPFLoaderUpgradeab1e11111111111111111111111")
    );
    const tx = await program.methods
      .initializePrize()
      .accountsStrict({
        wagerMint: TOKEN_MINT,
        prizePool: prizePoolPda,
        payer: publicKey!,
        chessProgram: chessProgramDataAddress,
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
      })
      .transaction();
    await wallet?.adapter.sendTransaction(tx, program.provider.connection);
  }
  return (
    <>
      <Button onClick={createPrizePool}>Create Prize Pool</Button>
    </>
  );
}
