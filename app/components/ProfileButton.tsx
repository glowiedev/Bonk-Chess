"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { useRouter } from "next/navigation";
import { Button } from "./Button";
import { PublicKey } from "@solana/web3.js";
import { useEffect, useState } from "react";
import { useProgram } from "@/hooks/useProgram";
import { IdlAccounts } from "@coral-xyz/anchor";
import { BonkChess } from "@/lib/idl/bonk_chess";

export default function ProfileButton() {
  const program = useProgram();
  const { publicKey } = useWallet();
  const [profile, setProfile] = useState<IdlAccounts<BonkChess>["rating"]>();
  useEffect(() => {
    if (!publicKey) return;
    const [profilePda, _bump] = PublicKey.findProgramAddressSync(
      [Buffer.from("rating"), publicKey.toBuffer()],
      program.programId
    );
    program.account.rating.fetch(profilePda).then(setProfile);
  }, [publicKey]);
  return profile ? (
    <Button href={"/profile/" + profile.player.toBase58()} primary>
      <span className="py-0 md:py-[3px]">My Profile</span>
    </Button>
  ) : (
    <></>
  );
}
