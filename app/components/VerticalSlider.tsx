"use client";

import { Dispatch, SetStateAction } from "react";

export default function VerticalSlider({
  min = 100,
  max = 3200,
  step = 10,
  value,
  action,
}: {
  min?: number;
  max?: number;
  step?: number;
  value: number;
  action: Dispatch<SetStateAction<number>>;
}) {
  return (
    <>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => action(parseInt(e.target.value, 10))}
        className="vertical-slider"
      />
    </>
  );
}
