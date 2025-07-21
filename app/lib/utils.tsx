import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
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
