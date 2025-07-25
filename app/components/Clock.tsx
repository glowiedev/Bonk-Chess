import { useEffect, useState } from "react";

export default function Clock({ elapsedSeconds }: { elapsedSeconds: number }) {
  const totalMinutes = Math.floor(elapsedSeconds / 60);
  const remainingSeconds = elapsedSeconds % 60;
  const formattedMinutes = String(totalMinutes).padStart(2, "0");
  const formattedSeconds = String(remainingSeconds).padStart(2, "0");
  const elapsedTime = `${formattedMinutes}:${formattedSeconds}`;
  return (
    <div className="text-2xl md:text-xl font-mono font-bold text-white">
      {elapsedTime}
    </div>
  );
}
