"use client";

import React, { useEffect, useRef, useState } from "react";
import { useProgram } from "@/hooks/useProgram";
import { BN, IdlAccounts } from "@coral-xyz/anchor";
import { BonkChess } from "@/lib/idl/bonk_chess";
import {
  PublicKey,
  SystemProgram,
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

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  let { id } = React.use(params);
  const program = useProgram();
  const { publicKey, wallet } = useWallet();
  const router = useRouter();
  const [ourKey, setOurKey] = useState<undefined | PublicKey>();
  const [opponentKey, setOpponentKey] = useState<undefined | PublicKey>();
  const [game, setGame] = useState<IdlAccounts<BonkChess>["game"]>();
  const chessInternalRef = useRef(new Chess());
  const chess = chessInternalRef.current;
  const [subscriptionId, setSubscriptionId] = useState<number | undefined>(
    undefined
  );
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
    program.account.game
      .fetch(id)
      .then((acc) => {
        setGame(acc);
        console.log(acc.wagerAmount.toNumber());
      })
      .catch((e) => {
        router.push("/");
      });
    let isMounted = true;
    const subscribe = async () => {
      try {
        let sub = program.provider.connection.onAccountChange(
          new PublicKey(id),
          (info, _) =>
            setGame(
              program.coder.accounts.decode(
                "game",
                info.data
              ) as IdlAccounts<BonkChess>["game"]
            )
        );
        setSubscriptionId(sub);
        return sub;
      } catch (e) {}
    };
    subscribe().then((sub) => {
      console.log("Subscribed " + sub);
    });
    return () => {
      isMounted = false;
      if (subscriptionId) {
        program.provider.connection.removeAccountChangeListener(subscriptionId);
      }
    };
  }, []);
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
    squareStyles: {},
    position: game ? game.fen : chess.fen(),
    onSquareClick: ({ square, piece }) => {
      if (!isEitherSideMe(publicKey)) return;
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
      let fen = chess.fen();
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
      let delegate =
        yourSide(publicKey) === "white"
          ? game!.playerWhiteDelegate
          : game!.playerBlackDelegate;
      program.methods
        .movePiece(chess.fen())
        .accountsStrict({
          game: new PublicKey(id),
          ratingWhite: ratingWhiteAccountPda,
          ratingBlack: ratingBlackAccountPda,
          delegate: delegate,
        })
        .transaction()
        .then((tx) => {
          if (delegate.equals(publicKey!)) {
            wallet?.adapter
              .sendTransaction(tx, program.provider.connection)
              .catch(() => router.refresh());
          } else {
            program.provider.connection
              .sendTransaction(tx, [])
              .catch(() => router.refresh());
          }
        });
    },
  };
  return (
    <div className="mx-auto lg:max-w-7xl max-w-3xl flex flex-col md:flex-row w-full mt-2 lg:mt-4">
      <div
        className={`mx-auto ${
          isEitherSideMe(publicKey) ? "lg:mx-0" : ""
        } flex flex-col gap-y-1 max-w-[400px] md:max-w-[600px] lg:max-w-[700px]`}
      >
        <Nameplate
          address={opponentKey?.toBase58()}
          side={toShort(toOpposite(yourSide(publicKey)))}
        />
        <div className="mb-[3px]">
          <BaseChessboard options={chessboardOptions} />
        </div>
        <Nameplate
          address={ourKey?.toBase58()}
          side={toShort(yourSide(publicKey))}
        />
      </div>
      {isEitherSideMe(publicKey) && (
        <div className="flex flex-row mx-0 mt-4 lg:mt-0 lg:mx-8 w-full">
          <div className="w-[1px] h-full bg-[#BFBFBF] dark:opacity-20" />
          <div className="flex flex-col h-full w-full">
            <div className="h-[1px] w-full bg-[#BFBFBF] dark:opacity-20" />
            <div className="bg-secondary h-full w-full flex flex-col">
              <div className="grow" />
              <div className="w-full h-16 my-4 flex justify-center">
                {game?.wagerAmount.gt(new BN(0)) &&
                  (((game?.status.whiteWon ||
                    game?.status.waitingForOpponent) &&
                    game?.playerWhite.equals(publicKey!)) ||
                    (game?.status.blackWon &&
                      game?.playerBlack.equals(publicKey!)) ||
                    (game?.status.draw && isEitherSideMe(publicKey!))) && (
                    <Button
                      className="flex flex-col items-center w-2/3"
                      onClick={claimWager}
                      primary
                    >
                      <span className="w-full py-1 items-center text-lg">
                        {game?.status.waitingForOpponent
                          ? "Cancel Wager"
                          : "Claim Wager"}
                      </span>
                    </Button>
                  )}
              </div>
            </div>
            <div className="h-[1px] w-full bg-[#BFBFBF] dark:opacity-20" />
          </div>
          <div className="w-[1px] h-full bg-[#BFBFBF] dark:opacity-20" />
        </div>
      )}
    </div>
  );
}
