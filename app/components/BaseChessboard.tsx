"use client";

import { customPieces } from "@/lib/utils";
import { Chessboard, ChessboardOptions, defaultPieces } from "react-chessboard";

export default function BaseChessboard({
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
    showNotation: false,
    canDragPiece: ({}) => false,
  };
  const chessboardOptions: ChessboardOptions = options || {};
  return <Chessboard options={{ ...baseOptions, ...chessboardOptions }} />;
}
