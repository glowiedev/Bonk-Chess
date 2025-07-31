"use client";

import HandPawn from "@/icons/HandPawn";
import { Button } from "./Button";
import { useRouter } from "next/navigation";
import { useProgram } from "@/hooks/useProgram";
import { useWallet } from "@solana/wallet-adapter-react";
import {
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
} from "@solana/web3.js";
import { saveDelegate } from "@/hooks/useGameDelegate";

export default function MatchmakeButton() {
  const program = useProgram();
  const { publicKey, wallet } = useWallet();
  const router = useRouter();
  async function onClick() {
    if (!publicKey) {
      router.push("/game");
      return;
    }
    const games = (
      await program.account.game.all([
        {
          dataSize: 324,
        },
      ])
    )
      .filter(
        (predicate) =>
          (predicate.account.opponent === null ||
            predicate.account.opponent.equals(publicKey)) &&
          predicate.account.status.waitingForOpponent &&
          !predicate.account.playerWhite.equals(publicKey) &&
          predicate.account.wagerAmount.eqn(0)
      )
      .sort(
        (a, b) => Number(!!b.account.opponent) - Number(!!a.account.opponent)
      );
    let first = games.at(0);
    if (first) {
      const [ratingAccountPda, _ratingBump] = PublicKey.findProgramAddressSync(
        [Buffer.from("rating"), publicKey.toBuffer()],
        program.programId
      );
      const nullableRatingAccount = await program.account.rating.fetchNullable(
        ratingAccountPda
      );
      const delegate = Keypair.generate();
      const tx = await program.methods
        .join()
        .accountsStrict({
          game: first.publicKey,
          rating: ratingAccountPda,
          player: publicKey,
        })
        .preInstructions(
          nullableRatingAccount === null
            ? [
                await program.methods
                  .initializeProfile()
                  .accountsStrict({
                    rating: ratingAccountPda,
                    player: publicKey,
                    systemProgram: SystemProgram.programId,
                  })
                  .instruction(),
              ]
            : []
        )
        .postInstructions([
          await program.methods
            .updateDelegate(delegate.publicKey)
            .accountsStrict({
              game: first.publicKey,
              player: publicKey,
            })
            .instruction(),
          SystemProgram.transfer({
            fromPubkey: publicKey,
            toPubkey: delegate.publicKey,
            lamports: LAMPORTS_PER_SOL / 800,
          }),
        ])
        .transaction();
      await wallet?.adapter.sendTransaction(tx, program.provider.connection);
      saveDelegate(first.publicKey, publicKey, delegate);
      router.push("/game/" + first.publicKey.toBase58());
      return;
    }
    router.push("/game?create=true");
    return;
  }
  return (
    <Button onClick={onClick} primary>
      <span className="w-full font-bold text-start text-xl flex flex-row items-center">
        <HandPawn className="w-12 ml-8 lg:ml-16 mr-6" />
        Play Now
      </span>
    </Button>
  );
}
