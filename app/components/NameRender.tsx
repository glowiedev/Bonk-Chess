"use client";

import { useProgram } from "@/hooks/useProgram";
import { shortenAddress } from "@/lib/utils";
import { getPrimaryDomain } from "@bonfida/spl-name-service";
import { PublicKey } from "@solana/web3.js";
import { useEffect, useState } from "react";

export default function NameRender({
  address,
  handle,
}: {
  address?: string;
  handle?: string;
}) {
  const program = useProgram();
  const [name, setName] = useState("Waiting");
  useEffect(() => {
    let isMounted = true;
    if (!address) return;
    if (address === "11111111111111111111111111111111") {
      setName("Waiting");
    } else {
      setName(shortenAddress(new PublicKey(address)));
    }
    const promise = async () => {
      try {
        const { reverse } = await getPrimaryDomain(
          program.provider.connection,
          new PublicKey(address)
        );
        if (isMounted && reverse) {
          setName(reverse + ".sol");
        }
      } catch (ignored) {}
    };
    promise();
    return () => {
      isMounted = false;
    };
  }, [address, program.provider.connection]);
  if (handle && handle.length > 0) {
    return <>{handle}</>;
  }
  return <>{name}</>;
}
