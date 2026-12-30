"use client";

import React, { useState } from "react";
import type { CarImage } from "@shared/types";
import { cn } from "@shared/utils/cn";
import { Badge } from "@shared/components/ui";

interface UsedCarGalleryProps {
  images: CarImage[];
  carTitle: string;
}

export function UsedCarGallery({ images, carTitle }: UsedCarGalleryProps) {
  const safeImages: CarImage[] =
    images.length > 0
      ? images
      : [
          {
            id: "fallback",
            url: "/images/used-cars/maruti-swift.jpg",
            alt: carTitle,
          },
        ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [imgError, setImgError] = useState(false);
  const activeImage = safeImages[activeIndex] ?? safeImages[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#0E2E48] border border-white/12 shadow-sm">
        {imgError ? (
          <div className="h-full w-full flex items-center justify-center bg-[#0E2E48] px-4 text-center text-sm font-medium text-white">
            {activeImage.alt || carTitle} unavailable
          </div>
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={activeImage.url}
            alt={activeImage.alt || carTitle}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        )}
        <div className="absolute top-3 left-3">
          <Badge variant="info" size="sm">
            DEMO GALLERY
          </Badge>
        </div>
        <div className="absolute bottom-3 right-3 rounded-full bg-[#0E2E48]/80 text-white px-3 py-1 text-xs font-mono">
          {activeIndex + 1} / {safeImages.length}
        </div>
      </div>

      {safeImages.length > 1 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
          {safeImages.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => {
                setImgError(false);
                setActiveIndex(idx);
              }}
              aria-label={`View image ${idx + 1}`}
              className={cn(
                "relative aspect-[16/10] rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-[#0E2E48]",
                idx === activeIndex
                  ? "border-[#104E78] ring-2 ring-[#104E78]/25"
                  : "border-white/12 opacity-75 hover:opacity-100"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.alt}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
