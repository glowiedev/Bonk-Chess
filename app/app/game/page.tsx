"use client";

import BaseChessboard from "@/components/BaseChessboard";
import { Button } from "@/components/Button";
import Nameplate from "@/components/Nameplate";
import { useProgram } from "@/hooks/useProgram";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { ChessboardOptions } from "react-chessboard";

function CreateGame() {
  const [doWager, setDoWager] = useState(false);
  const [wager, setWager] = useState(0);
  const [isEditingWager, setIsEditingWager] = useState(false);
  const handleWagerUpdate = () => {
    let currentWager = wager;
    if (isNaN(currentWager)) {
      currentWager = 10000;
    }
    const clampedWager = Math.max(10000, Math.min(currentWager, 1000000));
    setWager(clampedWager);
    setIsEditingWager(false);
  };
  return (
    <div className="h-full w-full flex flex-col">
      <div className="flex flex-col items-center w-full grow py-8 gap-y-6">
        <h1 className="text-white font-extrabold text-4xl mb-4">New Game</h1>
        <div className="w-full flex flex-col items-center">
          <label htmlFor="friend" className="text-white font-bold text-3xl">
            Invite Friend
          </label>
          <span id="enableWager-description" className="text-gray-300 text-sm">
            Paste in a friends wallet address.
          </span>
          <div className="mt-2 mx-2 w-[75%] h-10">
            <input
              id="friend"
              name="friend"
              type="text"
              className="px-3 w-full h-full rounded-md bg-[#1E1E1E] text-gray-200 outline-1 -outline-offset-1 outline-[#BFBFBF] placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-primary sm:text-sm/6"
            />
          </div>
        </div>
        <div className="flex flex-col items-center gap-y-2">
          <h1 className="text-white font-bold text-3xl">Wager</h1>
          <div className="flex gap-2">
            <div className="flex h-6 shrink-0 items-center">
              <div className="group grid size-4 grid-cols-1">
                <input
                  onChange={() => {
                    setDoWager(!doWager);
                    if (doWager) setWager(0);
                  }}
                  value={doWager ? 1 : 0}
                  id="enableWager"
                  name="enableWager"
                  type="checkbox"
                  aria-describedby="enableWager-description"
                  className="col-start-1 row-start-1 appearance-none rounded-sm border border-gray-300 bg-white checked:border-primary checked:bg-primary indeterminate:border-primary indeterminate:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:border-gray-300 disabled:bg-gray-100 disabled:checked:bg-gray-100 forced-colors:appearance-auto"
                />
                <svg
                  fill="none"
                  viewBox="0 0 14 14"
                  className="pointer-events-none col-start-1 row-start-1 size-3.5 self-center justify-self-center stroke-white group-has-disabled:stroke-gray-950/25"
                >
                  <path
                    d="M3 8L6 11L11 3.5"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="opacity-0 group-has-checked:opacity-100"
                  />
                  <path
                    d="M3 7H11"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="opacity-0 group-has-indeterminate:opacity-100"
                  />
                </svg>
              </div>
            </div>
            <div className="text-sm/6">
              <label htmlFor="enableWager" className="text-gray-300">
                Bet a wager on the game.
              </label>
            </div>
          </div>
          <div
            className={`transition-opacity duration-500 ${
              !doWager ? "opacity-40 cursor-not-allowed" : "opacity-100"
            }`}
          >
            <div className="flex items-center">
              <span className="text-xs text-gray-300 w-12 text-left">10k</span>
              <input
                id="wager-slider"
                type="range"
                min="10000"
                max="1000000"
                step="1000"
                value={wager}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  console.log(Number(e.target.value));
                  setWager(Number(e.target.value));
                }}
                disabled={!doWager}
                className="w-full h-2 accent-primary bg-transparent rounded-lg cursor-pointer slider-thumb mx-0 md:mx-2"
              />
              <span className="text-xs text-gray-300 w-12 text-right">1M</span>
            </div>
            <div className="text-center mt-2 h-9">
              {isEditingWager && doWager ? (
                <input
                  type="number"
                  value={wager}
                  onChange={(e) => setWager(Number(e.target.value))}
                  onBlur={handleWagerUpdate}
                  onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                    if (e.key === "Enter") {
                      handleWagerUpdate();
                    }
                  }}
                  min="10000"
                  max="1000000"
                  step="1000"
                  className="w-40 rounded-md bg-transparent text-center text-2xl font-bold text-white focus:outline-none focus:ring-2 focus:ring-primary"
                  autoFocus
                />
              ) : (
                <span
                  className={`text-2xl font-bold text-white ${
                    !doWager
                      ? "opacity-40"
                      : "cursor-pointer opacity-100 hover:opacity-80"
                  }`}
                  onClick={() => {
                    if (doWager) setIsEditingWager(true);
                  }}
                >
                  {wager.toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="w-full h-16 my-4 flex justify-center">
        <Button className="flex flex-col items-center w-2/3" primary>
          <span className="w-full py-1 items-center font-extrabold text-2xl">
            Start Game
          </span>
        </Button>
      </div>
    </div>
  );
}

function GameLobby({
  address,
  set,
}: {
  address: string | PublicKey;
  set: Dispatch<SetStateAction<"create" | "lobby">>;
}) {
  address = new PublicKey(address);
  const program = useProgram();
  const [games, setGames] = useState<{ fen: string; id: PublicKey }[]>([]);
  useEffect(() => {
    const promise = async () => {
      let games = await program.account.game.all();
      games = games.filter(
        (predicate) =>
          predicate.account.status.waitingForOpponent &&
          !(
            predicate.account.playerWhite === address ||
            predicate.account.playerBlack === address
          )
      );
      let filteredGames = games.map((cb) => ({
        fen: cb.account.fen,
        id: cb.publicKey,
      }));
      setGames(filteredGames);
    };
    promise();
  }, [program]);
  return (
    <div className="flex flex-col items-center w-full h-full">
      <h1 className="text-white font-extrabold text-4xl my-8">Join Game</h1>
      {games.length > 0 ? (
        <div className="grid grid-cols-3 gap-4 grow">
          {games.map((game, idx) => {
            const options: ChessboardOptions = {
              position: game.fen,
            };
            return (
              <div key={idx} className="max-w-[100px]">
                <BaseChessboard options={options} />
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center grow">
          <h1 className="text-white font-extrabold text-xl my-4">
            Lobby Empty
          </h1>
        </div>
      )}
      <div className="w-full h-16 my-4 flex justify-center">
        <Button
          className="flex flex-col items-center w-2/3"
          onClick={() => set("create")}
          primary
        >
          <span className="w-full py-1 items-center font-extrabold text-2xl">
            Create Game
          </span>
        </Button>
      </div>
    </div>
  );
}

export default function Page() {
  const { publicKey } = useWallet();
  const [createOrLobby, setCreateOrLobby] = useState<"create" | "lobby">(
    "lobby"
  );
  return (
    <div className="mx-auto lg:max-w-7xl max-w-3xl flex flex-col-reverse lg:flex-row w-full mt-2 md:mt-4 lg:mt-4 gap-y-6">
      <div className="mx-auto lg:mx-0 flex flex-col gap-y-1 max-w-[400px] md:max-w-[600px] lg:max-w-[700px]">
        <Nameplate side="b" />
        <div className="mb-[3px]">
          <BaseChessboard />
        </div>
        <Nameplate address={publicKey!.toBase58()} side="w" />
      </div>
      <div className="flex flex-row mx-auto lg:mx-8 w-10/12 lg:w-full">
        <div className="w-[1px] h-full bg-[#BFBFBF] dark:opacity-20" />
        <div className="flex flex-col h-full w-full">
          <div className="h-[1px] w-full bg-[#BFBFBF] dark:opacity-20" />
          <div className="bg-secondary h-full w-full">
            {createOrLobby === "create" ? (
              <CreateGame />
            ) : (
              <GameLobby
                address={publicKey!.toBase58()}
                set={setCreateOrLobby}
              />
            )}
          </div>
          <div className="h-[1px] w-full bg-[#BFBFBF] dark:opacity-20" />
        </div>
        <div className="w-[1px] h-full bg-[#BFBFBF] dark:opacity-20" />
      </div>
    </div>
  );
}
