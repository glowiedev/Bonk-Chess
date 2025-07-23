"use client";

import { shortenAddress } from "@/lib/utils";
import Avatar from "./Avatar";
import { usePrimaryDomain } from "@bonfida/sns-react";
import { useProgram } from "@/hooks/useProgram";
import { useEffect, useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { getPrimaryDomain } from "@bonfida/spl-name-service";

export default function Nameplate({
  address,
  side,
  className,
}: {
  className?: string;
  address?: string;
  side?: "b" | "w";
}) {
  const program = useProgram();
  const [name, setName] = useState(
    address && address !== "11111111111111111111111111111111"
      ? shortenAddress(address)
      : "Waiting"
  );
  const [handle, setHandle] = useState<string | undefined>(undefined);
  const [elo, setElo] = useState(1200);
  useEffect(() => {
    if (!address) return;
    setName(
      address && address !== "11111111111111111111111111111111"
        ? shortenAddress(address)
        : "Waiting"
    );
    const promise = async () => {
      try {
        const { reverse } = await getPrimaryDomain(
          program.provider.connection,
          new PublicKey(address)
        );
        setName(reverse + ".sol");
      } catch (e) {}
      try {
        const [ratingAccountPda, _bump] = PublicKey.findProgramAddressSync(
          [Buffer.from("rating"), new PublicKey(address).toBuffer()],
          program.programId
        );
        const ratingAccount = await program.account.rating.fetchNullable(
          ratingAccountPda
        );
        if (ratingAccount) {
          setElo(ratingAccount.elo);
          const byteArray = new Uint8Array(ratingAccount.handle);
          const firstNull = byteArray.indexOf(0);
          const relevantBytes =
            firstNull === -1 ? byteArray : byteArray.slice(0, firstNull);
          const handle = new TextDecoder().decode(relevantBytes);
          if (handle.length > 0) {
            setHandle(handle);
          }
        }
      } catch (e) {}
    };
    promise();
  }, [address]);
  return (
    <div className={`flex flex-row gap-x-2 ${className}`}>
      <Avatar
        address={address}
        handle={handle}
        className="w-12 h-12 select-none pointer-events-none"
      />
      <div className="flex flex-col gap-y-0.5">
        <span className="text-white font-bold flex flex-row gap-x-1">
          {name}{" "}
          {address && <p className="text-gray-300 font-medium">({elo})</p>}
        </span>
        <span className="text-gray-300 font-bold">
          {side === "w" ? "White" : "Black"}
        </span>
      </div>
    </div>
  );
}
