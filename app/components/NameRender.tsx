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
  address: string;
  handle?: string;
}) {
  const program = useProgram();
  const [name, setName] = useState(() => {
    try {
      new PublicKey(address); // Validate the address format
      return shortenAddress(address);
    } catch {
      return address; // Fallback for invalid addresses
    }
  });
  useEffect(() => {
    let isMounted = true;
    const promise = async () => {
      const { reverse } = await getPrimaryDomain(
        program.provider.connection,
        new PublicKey(address)
      );
      if (isMounted && reverse) {
        setName(reverse + ".sol");
      }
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
