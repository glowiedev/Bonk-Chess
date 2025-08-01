"use client";

import BaseChessboard from "@/components/BaseChessboard";
import Clock from "@/components/Clock";
import Nameplate from "@/components/Nameplate";
import { useProgram } from "@/hooks/useProgram";
import Bonkbot from "@/icons/Bonkbot";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { Chess, Square } from "chess.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChessboardOptions, PieceDataType } from "react-chessboard";

class Engine {
  private stockfish: Worker | null;

  constructor() {
    this.stockfish =
      typeof Worker !== "undefined" ? new Worker("/stockfish.js") : null;
    this.onMessage = this.onMessage.bind(this);
    if (this.stockfish) {
      this.sendMessage("uci");
      this.sendMessage("isready");
    }
  }

  onMessage(callback: (data: { bestMove: string }) => void) {
    if (this.stockfish) {
      this.stockfish.addEventListener("message", (e) => {
        const bestMove = e.data?.match(/bestmove\s+(\S+)/)?.[1];
        callback({ bestMove });
      });
    }
  }

  evaluatePosition(fen: string, depth: number) {
    if (this.stockfish) {
      this.stockfish.postMessage(`position fen ${fen}`);
      this.stockfish.postMessage(`go depth ${depth}`);
    }
  }

  private sendMessage(message: string) {
    if (this.stockfish) {
      this.stockfish.postMessage(message);
    }
  }
}

export default function Page() {
  const engine = useMemo(() => new Engine(), []);
  const program = useProgram();
  const { publicKey } = useWallet();
  const chessInternalRef = useRef(new Chess());
  const chess = chessInternalRef.current;
  const [chessPosition, setChessPosition] = useState(chess.fen());
  const [difficulty, setDifficulty] = useState(6);
  const [gameStartTime, setGameStartTime] = useState(0);
  const [gameEndTime, setGameEndTime] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [moveFrom, setMoveFrom] = useState("");
  const [optionSquares, setOptionSquares] = useState({});
  const [side, setSide] = useState<"white" | "black">(
    Math.random() >= 0.5 ? "white" : "black"
  );
  useEffect(() => {
    if (!publicKey) return;
    const [ratingAccountPda, _ratingBump] = PublicKey.findProgramAddressSync(
      [Buffer.from("rating"), publicKey.toBuffer()],
      program.programId
    );
    program.account.rating.fetchNullable(ratingAccountPda).then((rating) => {
      if (rating) {
        if (rating.elo <= 100) {
          setDifficulty(1);
          return;
        } else if (rating.elo >= 3200) {
          setDifficulty(12);
          return;
        }
        let scaled_value = 0.0;
        if (rating.elo <= 1200) {
          scaled_value = 1 + (rating.elo - 100) * (5 / 1100);
        } else {
          scaled_value = 6 + (rating.elo - 1200) * (6 / 2000);
        }
        setDifficulty(Math.round(scaled_value));
      }
    });
  }, [publicKey]);
  useEffect(() => {
    if (!publicKey) return;
    let opponent = side === "white" ? "w" : "b";
    if (chess.turn() !== opponent && !chess.isGameOver()) {
      engine.evaluatePosition(chessPosition, difficulty);
      engine.onMessage(({ bestMove }) => {
        if (bestMove) {
          try {
            chess.move({
              from: bestMove.substring(0, 2) as Square,
              to: bestMove.substring(2, 4) as Square,
              promotion: bestMove.substring(4, 5) as
                | "q"
                | "n"
                | "r"
                | "b"
                | undefined,
            });
          } catch (ignored) {}
          setChessPosition(chess.fen());
        }
      });
    }
    if (chess.moveNumber() === 1) {
      setGameStartTime(Math.floor(Date.now() / 1000));
    } else if (chess.isGameOver()) {
      setGameEndTime(Math.floor(Date.now() / 1000));
    }
  }, [publicKey, chessPosition]);
  useEffect(() => {
    if (gameStartTime === 0) return;
    const calculateSeconds = () => {
      if (gameStartTime > 0 && gameEndTime === 0) {
        setElapsedSeconds(Math.floor(Date.now() / 1000) - gameStartTime);
      } else if (gameStartTime > 0 && gameEndTime > 0) {
        setElapsedSeconds(gameEndTime - gameStartTime);
      }
    };
    calculateSeconds();
    const intervalId = setInterval(calculateSeconds, 1000);
    return () => clearInterval(intervalId);
  }, [gameStartTime, gameEndTime]);
  function canMovePiece(piece: PieceDataType | null): boolean {
    if (!piece) return false;
    let isWhitePiece = piece.pieceType[0].at(0) === "w";
    if (side === "white" && isWhitePiece) return true;
    if (side === "black" && !isWhitePiece) return true;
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
    boardOrientation: side,
    squareStyles: optionSquares,
    position: chessPosition,
    onSquareClick: ({ square, piece }) => {
      if (chess.isGameOver()) return;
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
      setMoveFrom("");
      setOptionSquares({});
      setChessPosition(chess.fen());
    },
  };
  return (
    <div className="mx-auto lg:max-w-7xl max-w-3xl flex flex-col lg:flex-row w-full mt-2 lg:mt-4">
      <div
        className={`mx-auto flex flex-col gap-y-1 max-w-[400px] md:max-w-[600px] lg:max-w-[700px]`}
      >
        <div className="flex flex-row w-full">
          <div className={`flex flex-row gap-x-2 grow`}>
            <Bonkbot className="w-12 h-12 select-none pointer-events-none" />
            <div className="flex flex-col gap-y-0.5">
              <span className="text-white font-bold">Bonkfish</span>
              <span className="text-gray-300 font-bold">
                {side === "white" ? "Black" : "White"}
              </span>
            </div>
          </div>
          <div className="flex justify-end items-center w-36 mr-2 h-12">
            <span className="text-white font-bold text-lg px-2 py-2 bg-secondary border-2 border-solid border-primary rounded-lg ">
              {!chess.isGameOver()
                ? chess.turn() === "w"
                  ? "White's Turn"
                  : "Black's Turn"
                : chess.isDraw()
                ? "Draw"
                : chess.turn() === "b"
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
            address={publicKey?.toBase58()}
            side={side === "white" ? "w" : "b"}
          />
          <div className="bg-secondary border-2 border-solid border-primary rounded-lg px-4 py-2 h-12 mr-2">
            <Clock elapsedSeconds={elapsedSeconds} />
          </div>
        </div>
      </div>
    </div>
  );
}
