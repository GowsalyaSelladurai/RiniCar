import React from "react";

/**
 * Centralized Fixed Background Layer
 * To replace the website background in the future, swap `/images/dark-garage-bg.jpg`
 * (or update `GARAGE_BACKGROUND_IMAGE` below).
 */
export const GARAGE_BACKGROUND_IMAGE = "/images/dark-garage-bg.jpg";

export function FixedGarageBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden bg-[#06080B]"
    >
      {/* Stationary cinematic garage backdrop (no parallax, zoom, or scroll motion) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={GARAGE_BACKGROUND_IMAGE}
        alt=""
        className="h-full w-full object-cover object-[50%_58%] sm:object-center"
      />
      {/* Subtle 15% dark tint only for text legibility */}
      <div className="absolute inset-0 bg-black/15" />
    </div>
  );
}
