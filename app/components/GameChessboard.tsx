"use client";

import { customPieces } from "@/lib/utils";
import { Chessboard, ChessboardOptions, defaultPieces } from "react-chessboard";

export default function GameChessboard({
  options,
}: {
  options?: ChessboardOptions;
}) {
  const baseOptions: ChessboardOptions = {
    pieces: {
      ...defaultPieces,
      ...customPieces(),
    },
    darkSquareStyle: {
      backgroundColor: "oklch(75% 0.183 55.934)",
    },
    allowDragOffBoard: false,
    allowDrawingArrows: false,
  };
  const chessboardOptions: ChessboardOptions = options || {
    canDragPiece: ({}) => false,
  };
  return <Chessboard options={{ ...baseOptions, ...chessboardOptions }} />;
}
