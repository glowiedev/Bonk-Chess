"use client";

import { useProgram } from "@/hooks/useProgram";
import { PublicKey } from "@solana/web3.js";
import { useEffect, useState } from "react";

export default function UsageStatistic({}: {}) {
  const program = useProgram();
  const [games, setGames] = useState<number>(0);
  const [burned, setBurned] = useState<number>(0);
  useEffect(() => {
    const promise = async () => {
      let game_accounts = [];
      try {
        game_accounts = await program.account.game.all();
        setGames(game_accounts.length);
      } catch (e) {
        console.log(
          "An issue occured to where game accounts are not of same version as client."
        );
      }
      let burned = 0;
      try {
        const token = await program.provider.connection.getTokenSupply(
          new PublicKey("C5uNXuqj3LecWoCXKwKaELyVJjQyUcPMGFxWcUwkbonk")
        );
        burned = 1_000_000_000 - Number(token.value.uiAmount);
        setBurned(burned);
      } catch (e) {
        console.log("Could not get token supply info.");
      }
      return [game_accounts.length, burned];
    };
    promise();
  }, [program]);
  function formatNumber(num: number) {
    if (typeof num !== "number" || isNaN(num)) {
      return "Invalid Input";
    }
    const formatter = new Intl.NumberFormat("en", {
      notation: "compact",
      compactDisplay: "short",
      maximumFractionDigits: 1,
    });
    return formatter.format(num).replace("K", "k");
  }
  return (
    <div className="flex flex-col sm:flex-row gap-x-8 gap-y-2 my-4 items-center">
      <span className="font-medium text-lg text-gray-300 flex flex-row gap-x-3">
        <p className="font-bold text-white">{games}</p> Games Played
      </span>
      <span className="font-medium text-lg text-gray-300 flex flex-row gap-x-3">
        <p className="font-bold text-white">{formatNumber(burned)}</p> Tokens
        Burned
      </span>
    </div>
  );
}
