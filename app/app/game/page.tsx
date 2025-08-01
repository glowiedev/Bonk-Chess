"use client";

import BaseChessboard from "@/components/BaseChessboard";
import { Button } from "@/components/Button";
import Nameplate from "@/components/Nameplate";
import { saveDelegate } from "@/hooks/useGameDelegate";
import { useProgram } from "@/hooks/useProgram";
import { TOKEN_MINT } from "@/lib/utils";
import {
  getAssociatedTokenAddressSync,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import { useWallet } from "@solana/wallet-adapter-react";
import {
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";
import BN from "bn.js";
import { useRouter, useSearchParams } from "next/navigation";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { ChessboardOptions } from "react-chessboard";

function CreateGame({ address }: { address: string | PublicKey }) {
  address = new PublicKey(address);
  const program = useProgram();
  const { wallet } = useWallet();
  const router = useRouter();
  const [doWager, setDoWager] = useState(false);
  const [invite, setInvite] = useState<string>("");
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
  const initGame = async () => {
    console.log(address);
    let invitePublicKey = invite.length > 0 ? new PublicKey(invite) : null;
    let gameSeed = Keypair.generate().publicKey;
    const [gamePda, _gameBump] = PublicKey.findProgramAddressSync(
      [Buffer.from("game"), gameSeed.toBuffer()],
      program.programId
    );
    const [prizePoolPda, _prizeBump] = PublicKey.findProgramAddressSync(
      [Buffer.from("prize"), TOKEN_MINT.toBuffer()],
      program.programId
    );
    const [vaultPda, _vaultBump] = PublicKey.findProgramAddressSync(
      [Buffer.from("vault"), gamePda.toBuffer()],
      program.programId
    );
    const [ratingAccountPda, _ratingBump] = PublicKey.findProgramAddressSync(
      [Buffer.from("rating"), address.toBuffer()],
      program.programId
    );
    const nullableRatingAccount = await program.account.rating.fetchNullable(
      ratingAccountPda
    );
    const tx =
      wager >= 10_000
        ? program.methods
            .initializeWager(gameSeed, new BN(wager), invitePublicKey)
            .accountsStrict({
              game: gamePda,
              rating: ratingAccountPda,
              player: address,
              wagerMint: TOKEN_MINT,
              prizePool: prizePoolPda,
              tokenVault: vaultPda,
              playerTokenAccount: getAssociatedTokenAddressSync(
                TOKEN_MINT,
                address
              ),
              tokenProgram: TOKEN_PROGRAM_ID,
              systemProgram: SystemProgram.programId,
            })
        : program.methods.initialize(gameSeed, invitePublicKey).accountsStrict({
            game: gamePda,
            rating: ratingAccountPda,
            player: address,
            systemProgram: SystemProgram.programId,
          });
    try {
      const delegate = Keypair.generate();
      await wallet?.adapter
        .sendTransaction(
          await tx
            .preInstructions(
              nullableRatingAccount === null
                ? [
                    await program.methods
                      .initializeProfile()
                      .accountsStrict({
                        rating: ratingAccountPda,
                        player: address,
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
                  game: gamePda,
                  player: address,
                })
                .instruction(),
              SystemProgram.transfer({
                fromPubkey: address,
                toPubkey: delegate.publicKey,
                lamports: LAMPORTS_PER_SOL / 800,
              }),
            ])
            .transaction(),
          program.provider.connection
        )
        .then(() => {
          saveDelegate(gamePda, address, delegate);
          router.push("/game/" + gamePda.toBase58());
        });
    } catch (e) {
      console.error(e);
    }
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
              onChange={(e) => setInvite(e.target.value)}
              value={invite}
              className="px-3 w-full h-full rounded-md bg-[#1E1E1E] text-gray-200 outline-1 -outline-offset-1 outline-[#BFBFBF] placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-primary sm:text-sm/6"
            />
          </div>
        </div>
        <div className="w-full flex flex-col items-center gap-y-2">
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
            className={`w-[75%] transition-opacity duration-500 ${
              !doWager ? "opacity-40 cursor-not-allowed" : "opacity-100"
            }`}
          >
            <div className="w-full flex items-center">
              <span className="text-xs text-gray-300 w-16 text-left">10k</span>
              <input
                id="wager-slider"
                type="range"
                min="10000"
                max="1000000"
                step="1000"
                value={wager}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setWager(Number(e.target.value));
                }}
                disabled={!doWager}
                className="w-full h-2 accent-primary bg-transparent rounded-lg cursor-pointer slider-thumb mx-0 md:mx-2"
              />
              <span className="text-xs text-gray-300 w-16 text-right">1M</span>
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
        <Button
          onClick={initGame}
          className="flex flex-col items-center w-2/3"
          primary
        >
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
  const { wallet } = useWallet();
  const router = useRouter();
  const [games, setGames] = useState<{ fen: string; id: PublicKey }[]>([]);
  const [wagerGames, setWagerGames] = useState<
    { fen: string; id: PublicKey; wager: number }[]
  >([]);
  const [invitedGames, setInvitedGames] = useState<
    { fen: string; id: PublicKey; wager: number }[]
  >([]);
  useEffect(() => {
    const promise = async () => {
      let games = await program.account.game.all([
        {
          dataSize: 324,
        },
      ]);
      games = games.filter(
        (predicate) =>
          predicate.account.status.waitingForOpponent &&
          !(
            predicate.account.playerWhite.equals(address) ||
            predicate.account.playerBlack.equals(address)
          )
      );
      setWagerGames(
        games
          .filter(
            (predicate) =>
              predicate.account.wagerAmount.gt(new BN(0)) &&
              !predicate.account.opponent
          )
          .map((cb) => ({
            fen: cb.account.fen,
            id: cb.publicKey,
            wager: cb.account.wagerAmount.toNumber(),
          }))
      );
      setGames(
        games
          .filter(
            (predicate) =>
              predicate.account.wagerAmount.eq(new BN(0)) &&
              !predicate.account.opponent
          )
          .map((cb) => ({
            fen: cb.account.fen,
            id: cb.publicKey,
          }))
      );
      setInvitedGames(
        games
          .filter((predicate) => predicate.account.opponent?.equals(address))
          .map((cb) => ({
            fen: cb.account.fen,
            id: cb.publicKey,
            wager: cb.account.wagerAmount.toNumber(),
          }))
      );
    };
    promise();
  }, [program]);
  const joinGame = async (id: PublicKey, wager?: number) => {
    const [prizePoolPda, _prizeBump] = PublicKey.findProgramAddressSync(
      [Buffer.from("prize"), TOKEN_MINT.toBuffer()],
      program.programId
    );
    const [vaultPda, _vaultBump] = PublicKey.findProgramAddressSync(
      [Buffer.from("vault"), id.toBuffer()],
      program.programId
    );
    const [ratingAccountPda, _ratingBump] = PublicKey.findProgramAddressSync(
      [Buffer.from("rating"), address.toBuffer()],
      program.programId
    );
    const nullableRatingAccount = await program.account.rating.fetchNullable(
      ratingAccountPda
    );
    const tx =
      wager && wager > 0
        ? program.methods.joinWager().accountsStrict({
            game: id,
            rating: ratingAccountPda,
            player: address,
            wagerMint: TOKEN_MINT,
            prizePool: prizePoolPda,
            tokenVault: vaultPda,
            playerTokenAccount: getAssociatedTokenAddressSync(
              TOKEN_MINT,
              address
            ),
            tokenProgram: TOKEN_PROGRAM_ID,
            systemProgram: SystemProgram.programId,
          })
        : program.methods.join().accountsStrict({
            game: id,
            rating: ratingAccountPda,
            player: address,
          });
    try {
      const delegate = Keypair.generate();
      await wallet?.adapter
        .sendTransaction(
          await tx
            .preInstructions(
              nullableRatingAccount === null
                ? [
                    await program.methods
                      .initializeProfile()
                      .accountsStrict({
                        rating: ratingAccountPda,
                        player: address,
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
                  game: id,
                  player: address,
                })
                .instruction(),
              SystemProgram.transfer({
                fromPubkey: address,
                toPubkey: delegate.publicKey,
                lamports: LAMPORTS_PER_SOL / 800,
              }),
            ])
            .transaction(),
          program.provider.connection
        )
        .then(() => {
          saveDelegate(id, address, delegate);
          router.push("/game/" + id.toBase58());
        });
    } catch (e) {}
  };
  return (
    <div className="flex flex-col items-center w-full h-full">
      <h1 className="text-white font-extrabold text-4xl my-4 lg:my-8">
        Join Game
      </h1>
      {games.length > 0 || wagerGames.length > 0 || invitedGames.length > 0 ? (
        <div className="flex flex-col items-center w-full max-h-[65vh] no-scrollbar grow overflow-scroll">
          {invitedGames.length > 0 && (
            <>
              <h2 className="text-white font-bold text-3xl self-start w-[90%] mx-auto mt-2">
                Your Invites
              </h2>
              <div className="mx-4 w-[90%] grid grid-cols-4 gap-2 no-scrollbar">
                {invitedGames.map((game, idx) => {
                  const options: ChessboardOptions = {
                    position: game.fen,
                  };
                  return (
                    <div key={idx}>
                      <div
                        onClick={() => joinGame(game.id, game.wager)}
                        className="cursor-pointer"
                      >
                        <BaseChessboard options={options} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
          {games.length > 0 && (
            <>
              <h2 className="text-white font-bold text-3xl self-start w-[90%] mx-auto mt-2">
                Free
              </h2>
              <div className="mx-4 w-[90%] grid grid-cols-4 gap-2 no-scrollbar">
                {games.map((game, idx) => {
                  const options: ChessboardOptions = {
                    position: game.fen,
                  };
                  return (
                    <div key={idx}>
                      <div
                        onClick={() => joinGame(game.id)}
                        className="cursor-pointer"
                      >
                        <BaseChessboard options={options} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
          {wagerGames.length > 0 && (
            <>
              <h2 className="text-white font-bold text-3xl self-start w-[90%] mx-auto mt-2">
                Wager
              </h2>
              <div className="mx-4 w-[90%] grid grid-cols-4 gap-2 no-scrollbar">
                {wagerGames.map((game, idx) => {
                  const options: ChessboardOptions = {
                    position: game.fen,
                  };
                  return (
                    <div key={idx}>
                      <div
                        onClick={() => joinGame(game.id, game.wager)}
                        className="cursor-pointer"
                      >
                        <BaseChessboard options={options} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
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
  const searchParams = useSearchParams();
  const create = !!searchParams.get("create");
  const [createOrLobby, setCreateOrLobby] = useState<"create" | "lobby">(
    create ? "create" : "lobby"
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
              <CreateGame address={publicKey!.toBase58()} />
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
