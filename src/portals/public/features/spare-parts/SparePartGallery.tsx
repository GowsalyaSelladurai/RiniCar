"use client";

import React, { useState } from "react";
import { cn } from "@shared/utils/cn";
import { Badge } from "@shared/components/ui";

interface SparePartGalleryProps {
  images: string[];
  partName: string;
}

export function SparePartGallery({ images, partName }: SparePartGalleryProps) {
  const safeImages =
    images.length > 0 ? images : ["/images/spare-parts/brake-caliper.jpg"];
  const [activeIndex, setActiveIndex] = useState(0);
  const activeUrl = safeImages[activeIndex] ?? safeImages[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#0E2E48] border border-white/12 shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activeUrl}
          alt={partName}
          className="h-full w-full object-cover"
        />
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
          {safeImages.map((url, idx) => (
            <button
              key={`${url}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View part image ${idx + 1}`}
              className={cn(
                "relative aspect-[16/10] rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-[#0E2E48]",
                idx === activeIndex
                  ? "border-[#104E78] ring-2 ring-[#104E78]/25"
                  : "border-white/12 opacity-75 hover:opacity-100"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`${partName} view ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
