"use client";

import { ReactNode } from "react";

interface ClickCopyProps {
  children: ReactNode;
  className?: string;
  copy: string;
}

export default function ClickCopy({
  children,
  className,
  copy,
}: ClickCopyProps) {
  return (
    <span
      className={className}
      onClick={() => navigator.clipboard.writeText(copy)}
    >
      {children}
    </span>
  );
}
