"use client";

import type { AdNetwork, AdSize, AdSlot } from "@/types";

type Props = {
  visible: boolean;
  network: AdNetwork;
  slot: AdSlot;
  size: AdSize;
};

export function AdBanner({ visible, size }: Props) {
  const height = size === "mobile" ? 50 : 90;

  if (!visible) return null;

  return (
    <div
      aria-label="advertisement"
      data-ad-slot
      style={{ minHeight: height }}
    />
  );
}
