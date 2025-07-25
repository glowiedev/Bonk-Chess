import { PublicKey } from "@solana/web3.js";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const TOKEN_MINT = new PublicKey(
  "C5uNXuqj3LecWoCXKwKaELyVJjQyUcPMGFxWcUwkbonk"
);

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function shortenAddress(address: PublicKey | string): string {
  address = new PublicKey(address).toBase58();
  return address.slice(0, 4) + ".." + address.slice(-4);
}

export const customPieces = () => {
  const customPiecesList = ["wK", "bK", "wQ", "bQ"];
  const pieceComponents: Record<
    string,
    (props?: {
      fill?: string;
      svgStyle?: React.CSSProperties;
    }) => React.JSX.Element
  > = {};

  customPiecesList.forEach((piece) => {
    pieceComponents[piece] = (props) => {
      return (
        <img
          src={`/pieces/${piece}.svg`}
          alt={piece}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            pointerEvents: "none",
            userSelect: "none",
            ...props?.svgStyle,
          }}
          onDragStart={() => false}
          onLoad={() => {}}
          onError={(e) => {
            console.log(`Custom piece ${piece} failed to load`);
            e.currentTarget.style.display = "none";
          }}
        />
      );
    };
  });
  return pieceComponents;
};
