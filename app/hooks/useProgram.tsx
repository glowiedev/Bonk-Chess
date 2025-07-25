"use client";

import { ProgramContext } from "@/providers/ProgramProvider";
import { useContext } from "react";

export const useProgram = () => {
  const context = useContext(ProgramContext);
  if (!context) {
    throw new Error("useProgram must be used within a ProgramProvider");
  }
  return context;
};
