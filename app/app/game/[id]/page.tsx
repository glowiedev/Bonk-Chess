"use client";

import React, { useEffect, useRef, useState } from "react";
import { useProgram } from "@/hooks/useProgram";
import { IdlAccounts } from "@coral-xyz/anchor";
import { BonkChess } from "@/lib/idl/bonk_chess";
import {
  ComputeBudgetProgram,
  Keypair,
  LAMPORTS_PER_SOL,
  MessageV0,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
  TransactionMessage,
  VersionedMessage,
  VersionedTransaction,
} from "@solana/web3.js";
import Nameplate from "@/components/Nameplate";
import BaseChessboard from "@/components/BaseChessboard";
import { Button } from "@/components/Button";
import { ChessboardOptions, PieceDataType } from "react-chessboard";
import { useWallet } from "@solana/wallet-adapter-react";
import { useRouter } from "next/navigation";
import { TOKEN_MINT } from "@/lib/utils";
import {
  getAssociatedTokenAddressSync,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import { Chess, Square } from "chess.js";
import { getDelegate, saveDelegate } from "@/hooks/useGameDelegate";
import Clock from "@/components/Clock";

const WagerButton = ({
  game,
  publicKey,
  lastMoveTimestamp,
  claimWager,
  cancelWager,
}: {
  game: IdlAccounts<BonkChess>["game"];
  publicKey: PublicKey | null;
  lastMoveTimestamp: number;
  claimWager: () => Promise<void>;
  cancelWager: () => Promise<void>;
}) => {
  if (!game || game.wagerAmount.isZero()) {
    return null;
  }
  const isCreator = game.playerWhite.equals(publicKey || PublicKey.unique());
  const isOpponent = game.playerBlack.equals(publicKey || PublicKey.unique());
  const isParticipant = isCreator || isOpponent;
  const isWaiting = !!game.status.waitingForOpponent;
  const isActive = !!game.status.active;
  const isGameOver =
    !!game.status.whiteWon || !!game.status.blackWon || !!game.status.draw;
  const hasTimedOut =
    isActive && Math.floor(Date.now() / 1000) - lastMoveTimestamp > 900;
  const canCancel = isWaiting && isCreator;
  const canClaimWin =
    (game.status.whiteWon && isCreator) || (game.status.blackWon && isOpponent);
  const canClaimDraw = game.status.draw && isParticipant;
  const canClaimTimeout = hasTimedOut && isParticipant;
  const isEnabled = canCancel || canClaimWin || canClaimDraw || canClaimTimeout;
  if (!isWaiting && !isActive && !isGameOver) {
    return null;
  }
  const buttonText = isWaiting ? "Cancel Wager" : "Claim Wager";
  const wagerFunc = isWaiting ? cancelWager : claimWager;
  return (
    <Button
      className="flex flex-col items-center w-2/3"
      onClick={wagerFunc}
      disabled={!isEnabled}
      primary
    >
      <span className="w-full py-1 items-center text-lg">{buttonText}</span>
    </Button>
  );
};

const EndButton = ({
  game,
  capitulate,
  timeout,
}: {
  game: IdlAccounts<BonkChess>["game"];
  capitulate: () => Promise<void>;
  timeout: () => Promise<void>;
}) => {
  if (!game) {
    return null;
  }
  const currentTime = Math.floor(Date.now() / 1000);
  const hasTimedOut =
    (game.lastMoveTimestamp.toNumber() == 0 &&
      currentTime - game.gameStartTimestamp.toNumber() > 900) ||
    (game.lastMoveTimestamp.toNumber() > 0 &&
      currentTime - game.lastMoveTimestamp.toNumber() > 900);
  const buttonText = hasTimedOut ? "Force Timeout" : "Capitulate";
  const endFunc = hasTimedOut ? timeout : capitulate;
  return (
    <Button
      className="flex flex-col items-center w-2/3"
      onClick={endFunc}
      disabled={!game?.status.active}
    >
      <span className="w-full py-1 items-center text-lg">{buttonText}</span>
    </Button>
  );
};

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  let { id } = React.use(params);
  const program = useProgram();
  const { publicKey, wallet } = useWallet();
  const router = useRouter();
  const [ourKey, setOurKey] = useState<undefined | PublicKey>();
  const [opponentKey, setOpponentKey] = useState<undefined | PublicKey>();
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [game, setGame] = useState<IdlAccounts<BonkChess>["game"]>();
  const chessInternalRef = useRef(new Chess());
  const chess = chessInternalRef.current;
  const subscriptionIdRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);
  function toOpposite(colour: "white" | "black"): "white" | "black" {
    return colour === "white" ? "black" : "white";
  }
  function toShort(colour: "white" | "black"): "w" | "b" {
    return colour.at(0) as "w" | "b";
  }
  function yourSide(address: PublicKey | null): "white" | "black" {
    if (!address || !game) return "white";
    return address!.equals(game!.playerBlack!) ? "black" : "white";
  }
  function isEitherSideMe(address: PublicKey | null): boolean {
    if (!address) return false;
    return Boolean(
      game?.playerBlack.equals(address) || game?.playerWhite.equals(address)
    );
  }
  useEffect(() => {
    if (!publicKey) return;
    program.account.game
      .fetch(id)
      .then((acc) => {
        setGame(acc);
        if (
          acc.status.waitingForOpponent &&
          !acc.playerWhite.equals(publicKey) &&
          acc.playerBlack.equals(PublicKey.default)
        ) {
          const join = async () => {
            let gamePda = new PublicKey(id);
            const [prizePoolPda, _prizeBump] = PublicKey.findProgramAddressSync(
              [Buffer.from("prize"), TOKEN_MINT.toBuffer()],
              program.programId
            );
            const [vaultPda, _vaultBump] = PublicKey.findProgramAddressSync(
              [Buffer.from("vault"), gamePda.toBuffer()],
              program.programId
            );
            const [ratingAccountPda, _ratingBump] =
              PublicKey.findProgramAddressSync(
                [Buffer.from("rating"), publicKey.toBuffer()],
                program.programId
              );
            const nullableRatingAccount =
              await program.account.rating.fetchNullable(ratingAccountPda);
            const tx = acc.wagerAmount.gtn(0)
              ? program.methods.joinWager().accountsStrict({
                  game: gamePda,
                  rating: ratingAccountPda,
                  player: publicKey,
                  wagerMint: TOKEN_MINT,
                  prizePool: prizePoolPda,
                  tokenVault: vaultPda,
                  playerTokenAccount: getAssociatedTokenAddressSync(
                    TOKEN_MINT,
                    publicKey
                  ),
                  tokenProgram: TOKEN_PROGRAM_ID,
                  systemProgram: SystemProgram.programId,
                })
              : program.methods.join().accountsStrict({
                  game: gamePda,
                  rating: ratingAccountPda,
                  player: publicKey,
                });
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
                        game: gamePda,
                        player: publicKey,
                      })
                      .instruction(),
                    SystemProgram.transfer({
                      fromPubkey: publicKey,
                      toPubkey: delegate.publicKey,
                      lamports: LAMPORTS_PER_SOL / 800,
                    }),
                  ])
                  .transaction(),
                program.provider.connection
              )
              .then(() => {
                saveDelegate(gamePda, publicKey, delegate);
                router.refresh();
              });
          };
          join();
        }
      })
      .catch(() => router.refresh());
  }, [id, publicKey, program, router]);
  useEffect(() => {
    isMountedRef.current = true;
    const subscribeToGame = () => {
      if (!isMountedRef.current) return;
      try {
        const subId = program.provider.connection.onAccountChange(
          new PublicKey(id),
          (accountInfo, context) => {
            const newGameState = program.coder.accounts.decode(
              "game",
              accountInfo.data
            );
            setGame(newGameState as IdlAccounts<BonkChess>["game"]);
          },
          { commitment: "processed" }
        );
        subscriptionIdRef.current = subId;
      } catch (error) {
        setTimeout(() => {
          subscribeToGame();
        }, 5000);
      }
    };
    subscribeToGame();
    return () => {
      isMountedRef.current = false;
      if (subscriptionIdRef.current) {
        program.provider.connection.removeAccountChangeListener(
          subscriptionIdRef.current
        );
        subscriptionIdRef.current = null;
      }
    };
  }, [id, program]);
  useEffect(() => {
    if (!game) return;
    setOpponentKey(
      toOpposite(yourSide(publicKey)) === "white"
        ? game!.playerWhite
        : game!.playerBlack
    );
    setOurKey(
      yourSide(publicKey) === "black" ? game!.playerBlack : game!.playerWhite
    );
    chess.load(game.fen);
    if (
      chess.turn() === toShort(yourSide(publicKey)) &&
      isEitherSideMe(publicKey) &&
      game.status.active
    ) {
      try {
        const audio = new Audio("/sounds/bonk.mp3");
        audio.volume = 0.3;
        audio.play().catch((e) => console.log("Could not play sound:", e));
      } catch (error) {
        console.log("Audio not supported or file not found:", error);
      }
    }
  }, [game]);
  useEffect(() => {
    if (!game) return;
    const calculateSeconds = () => {
      if (game.gameStartTimestamp.gtn(0)) {
        if (game.lastMoveTimestamp.gtn(0) && game!.status.active) {
          setElapsedSeconds(
            Math.floor(Date.now() / 1000) - game.gameStartTimestamp.toNumber()
          );
        } else if (game.lastMoveTimestamp.eqn(0) && game!.status.active) {
          setElapsedSeconds(0);
        } else if (game.lastMoveTimestamp.gtn(0) && !game!.status.active) {
          setElapsedSeconds(
            game.lastMoveTimestamp.sub(game.gameStartTimestamp).toNumber()
          );
        }
      }
    };
    calculateSeconds();
    const intervalId = setInterval(calculateSeconds, 1000);
    return () => clearInterval(intervalId);
  }, [game]);
  const claimWager = async () => {
    const gameId = new PublicKey(id);
    const [vaultPda, _vaultBump] = PublicKey.findProgramAddressSync(
      [Buffer.from("vault"), gameId.toBuffer()],
      program.programId
    );
    const [ratingWhiteAccountPda, _ratingWhiteBump] =
      PublicKey.findProgramAddressSync(
        [Buffer.from("rating"), game!.playerWhite.toBuffer()],
        program.programId
      );
    const [ratingBlackAccountPda, _ratingBlackBump] =
      PublicKey.findProgramAddressSync(
        [Buffer.from("rating"), game!.playerBlack.toBuffer()],
        program.programId
      );
    const tx = await program.methods
      .claim()
      .accountsStrict({
        game: gameId,
        ratingWhite: ratingWhiteAccountPda,
        ratingBlack: ratingBlackAccountPda,
        claimant: publicKey!,
        wagerMint: TOKEN_MINT,
        tokenVault: vaultPda,
        claimantTokenAccount: getAssociatedTokenAddressSync(
          TOKEN_MINT,
          publicKey!
        ),
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
      })
      .transaction();
    await wallet?.adapter
      .sendTransaction(tx, program.provider.connection)
      .catch(() => {
        router.refresh();
      });
  };
  const cancelWager = async () => {
    const gameId = new PublicKey(id);
    const [vaultPda, _vaultBump] = PublicKey.findProgramAddressSync(
      [Buffer.from("vault"), gameId.toBuffer()],
      program.programId
    );
    const tx = await program.methods
      .cancel()
      .accountsStrict({
        game: gameId,
        claimant: publicKey!,
        wagerMint: TOKEN_MINT,
        tokenVault: vaultPda,
        claimantTokenAccount: getAssociatedTokenAddressSync(
          TOKEN_MINT,
          publicKey!
        ),
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
      })
      .transaction();
    await wallet?.adapter
      .sendTransaction(tx, program.provider.connection)
      .catch(() => router.push("/"));
  };
  const capitulate = async () => {
    const gameId = new PublicKey(id);
    const [ratingWhiteAccountPda, _ratingWhiteBump] =
      PublicKey.findProgramAddressSync(
        [Buffer.from("rating"), game!.playerWhite.toBuffer()],
        program.programId
      );
    const [ratingBlackAccountPda, _ratingBlackBump] =
      PublicKey.findProgramAddressSync(
        [Buffer.from("rating"), game!.playerBlack.toBuffer()],
        program.programId
      );
    const tx = await program.methods
      .capitulate()
      .accountsStrict({
        game: gameId,
        ratingWhite: ratingWhiteAccountPda,
        ratingBlack: ratingBlackAccountPda,
        player: publicKey!,
      })
      .transaction();
    await wallet?.adapter
      .sendTransaction(tx, program.provider.connection)
      .catch(() => {
        router.refresh();
      });
  };
  const timeout = async () => {
    const gameId = new PublicKey(id);
    const [ratingWhiteAccountPda, _ratingWhiteBump] =
      PublicKey.findProgramAddressSync(
        [Buffer.from("rating"), game!.playerWhite.toBuffer()],
        program.programId
      );
    const [ratingBlackAccountPda, _ratingBlackBump] =
      PublicKey.findProgramAddressSync(
        [Buffer.from("rating"), game!.playerBlack.toBuffer()],
        program.programId
      );
    const tx = await program.methods
      .timeout()
      .accountsStrict({
        game: gameId,
        ratingWhite: ratingWhiteAccountPda,
        ratingBlack: ratingBlackAccountPda,
        player: publicKey!,
      })
      .transaction();
    await wallet?.adapter
      .sendTransaction(tx, program.provider.connection)
      .catch(() => {
        router.refresh();
      });
  };
  const [moveFrom, setMoveFrom] = useState("");
  const [optionSquares, setOptionSquares] = useState({});
  function canMovePiece(piece: PieceDataType | null): boolean {
    if (!piece) return false;
    let isWhitePiece = piece.pieceType[0].at(0) === "w";
    if (yourSide(publicKey) === "white" && isWhitePiece) return true;
    if (yourSide(publicKey) === "black" && !isWhitePiece) return true;
    return false;
  }
  function getMoveOptions(square: Square) {
    const moves = chess.moves({
      square,
      verbose: true,
    });
    if (moves.length === 0) {
      setOptionSquares({});
      return false;
    }
    const newSquares: Record<string, React.CSSProperties> = {};
    for (const move of moves) {
      newSquares[move.to] = {
        background:
          chess.get(move.to) &&
          chess.get(move.to)?.color !== chess.get(square)?.color
            ? "radial-gradient(circle, rgba(0,0,0,.1) 85%, transparent 85%)"
            : "radial-gradient(circle, rgba(0,0,0,.1) 25%, transparent 25%)",
        borderRadius: "50%",
      };
    }
    newSquares[square] = {
      background: "rgba(255, 255, 0, 0.4)",
    };
    setOptionSquares(newSquares);
    return true;
  }
  const chessboardOptions: ChessboardOptions = {
    boardOrientation: yourSide(publicKey),
    squareStyles: optionSquares,
    position: game ? game.fen : chess.fen(),
    onSquareClick: ({ square, piece }) => {
      if (!isEitherSideMe(publicKey)) return;
      if (!game?.status.active) return;
      if (!moveFrom && piece) {
        if (!canMovePiece(piece)) return;
        const hasMoveOptions = getMoveOptions(square as Square);
        if (hasMoveOptions) {
          setMoveFrom(square);
        }
        return;
      }
      const moves = chess.moves({
        square: moveFrom as Square,
        verbose: true,
      });
      const foundMove = moves.find(
        (m) => m.from === moveFrom && m.to === square
      );
      if (!foundMove) {
        const hasMoveOptions = getMoveOptions(square as Square);
        setMoveFrom(hasMoveOptions ? square : "");
        return;
      }
      try {
        chess.move({
          from: moveFrom,
          to: square,
          promotion: "q",
        });
      } catch {
        const hasMoveOptions = getMoveOptions(square as Square);
        if (hasMoveOptions) {
          setMoveFrom(square);
        }
        return;
      }
      const [ratingWhiteAccountPda, _ratingWhiteBump] =
        PublicKey.findProgramAddressSync(
          [Buffer.from("rating"), game!.playerWhite.toBuffer()],
          program.programId
        );
      const [ratingBlackAccountPda, _ratingBlackBump] =
        PublicKey.findProgramAddressSync(
          [Buffer.from("rating"), game!.playerBlack.toBuffer()],
          program.programId
        );
      async function promise() {
        const gamePda = new PublicKey(id);
        let foundDelegate = getDelegate(gamePda, publicKey!);

        const { blockhash } =
          await program.provider.connection.getLatestBlockhash();

        let ixs: TransactionInstruction[] = [];
        let messageV0: MessageV0 | undefined;

        if (foundDelegate) {
          const moveIx = await program.methods
            .movePiece(chess.fen())
            .accountsStrict({
              game: gamePda,
              ratingWhite: ratingWhiteAccountPda,
              ratingBlack: ratingBlackAccountPda,
              delegate: foundDelegate.publicKey,
            })
            .instruction();
          ixs.push(moveIx);
          messageV0 = new TransactionMessage({
            payerKey: foundDelegate.publicKey,
            recentBlockhash: blockhash,
            instructions: ixs,
          }).compileToV0Message();
        } else {
          const newDelegate = Keypair.generate();
          const updateDelegateIx = await program.methods
            .updateDelegate(newDelegate.publicKey)
            .accountsStrict({
              game: gamePda,
              player: publicKey!,
            })
            .instruction();
          ixs.push(updateDelegateIx);
          const fundDelegate = SystemProgram.transfer({
            fromPubkey: publicKey!,
            toPubkey: newDelegate.publicKey,
            lamports: LAMPORTS_PER_SOL / 800,
          });
          ixs.push(fundDelegate);
          const moveIx = await program.methods
            .movePiece(chess.fen())
            .accountsStrict({
              game: gamePda,
              ratingWhite: ratingWhiteAccountPda,
              ratingBlack: ratingBlackAccountPda,
              delegate: newDelegate.publicKey,
            })
            .instruction();
          ixs.push(moveIx);
          messageV0 = new TransactionMessage({
            payerKey: publicKey!,
            recentBlockhash: blockhash,
            instructions: ixs,
          }).compileToV0Message();
          foundDelegate = newDelegate;
        }
        const vtx = new VersionedTransaction(messageV0);
        try {
          vtx.sign([foundDelegate]);
          if (ixs.length === 1) {
            let ix = ixs[0];
            const computePriceIx = ComputeBudgetProgram.setComputeUnitPrice({
              microLamports: 10000,
            });
            const computeLimitIx = ComputeBudgetProgram.setComputeUnitLimit({
              units: chess.isCheckmate() ? 100_000 : 50_000,
            });
            let ttx = new Transaction();
            ttx.add(computePriceIx);
            ttx.add(computeLimitIx);
            ttx.add(ix);
            ttx.feePayer = foundDelegate.publicKey;
            ttx.recentBlockhash = blockhash;
            await program.provider.connection.sendTransaction(ttx, [
              foundDelegate,
            ]);
          } else {
            await wallet?.adapter.sendTransaction(
              vtx,
              program.provider.connection
            );
            saveDelegate(gamePda, publicKey!, foundDelegate);
          }
        } catch (e) {
          console.error(e);
          router.refresh();
        }
      }
      promise();
      setMoveFrom("");
      setOptionSquares({});
    },
  };
  return (
    <div className="mx-auto lg:max-w-7xl max-w-3xl flex flex-col lg:flex-row w-full mt-2 lg:mt-4">
      <div
        className={`mx-auto ${
          isEitherSideMe(publicKey) ? "lg:mx-0" : ""
        } flex flex-col gap-y-1 max-w-[400px] md:max-w-[600px] lg:max-w-[700px]`}
      >
        <div className="flex flex-row w-full">
          <Nameplate
            className="grow"
            address={opponentKey?.toBase58()}
            side={toShort(toOpposite(yourSide(publicKey)))}
          />
          <div className="flex justify-end items-center w-36 mr-2 h-12">
            <span className="text-white font-bold text-lg px-2 py-2 bg-secondary border-2 border-solid border-primary rounded-lg ">
              {game?.status.active || game?.status.waitingForOpponent
                ? chess.turn() === "w"
                  ? "White's Turn"
                  : "Black's Turn"
                : game?.status.draw
                ? "Draw"
                : game?.status.whiteWon
                ? "White Won"
                : "Black Won"}
            </span>
          </div>
        </div>
        <div className="mb-[3px]">
          <BaseChessboard options={chessboardOptions} />
        </div>
        <div className="flex flex-row w-full">
          <Nameplate
            className="grow"
            address={ourKey?.toBase58()}
            side={toShort(yourSide(publicKey))}
          />
          <div className="bg-secondary border-2 border-solid border-primary rounded-lg px-4 py-2 h-12 mr-2">
            <Clock elapsedSeconds={elapsedSeconds} />
          </div>
        </div>
      </div>
      {isEitherSideMe(publicKey) && (
        <div className="lg:w-full flex flex-row mx-0 sm:mx-8 mt-4 lg:mt-0 sm:rounded-lg lg:border-2 lg:border-primary">
          <div className="flex flex-col h-full w-full">
            <div className="bg-secondary sm:rounded-lg h-full w-full flex flex-col">
              <div className="grow" />
              <div className="h-16 my-4 gap-x-4 mx-4 flex justify-center">
                <EndButton
                  game={game!}
                  capitulate={capitulate}
                  timeout={timeout}
                />
                <WagerButton
                  game={game!}
                  publicKey={publicKey}
                  lastMoveTimestamp={game?.lastMoveTimestamp.toNumber() || 0}
                  claimWager={claimWager}
                  cancelWager={cancelWager}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
