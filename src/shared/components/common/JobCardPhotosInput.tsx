"use client";

import React from "react";
import { Camera, Trash2, Upload } from "lucide-react";
import type { JobCardPhotos } from "@shared/types";

export const JOB_CARD_PHOTO_SLOTS: Array<{
  key: keyof JobCardPhotos;
  label: string;
}> = [
  { key: "front", label: "1. Front" },
  { key: "back", label: "2. Back" },
  { key: "top", label: "3. Top" },
  { key: "bottom", label: "4. Bottom" },
  { key: "rightSide", label: "5. Right Side" },
  { key: "leftSide", label: "6. Left Side" },
];

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const img = new window.Image();
      img.onload = () => {
        const maxWidth = 640;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

interface JobCardPhotosInputProps {
  value: JobCardPhotos;
  onChange: (next: JobCardPhotos) => void;
  readOnly?: boolean;
}

export function JobCardPhotosInput({
  value,
  onChange,
  readOnly = false,
}: JobCardPhotosInputProps) {
  const handleFileChange = async (
    key: keyof JobCardPhotos,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      onChange({ ...value, [key]: dataUrl });
    } catch {
      // Ignore invalid image files gracefully
    }
    e.target.value = "";
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-white flex items-center gap-1.5">
          <Camera className="h-4 w-4" />
          6-Angle Vehicle Inspection Photos
        </span>
        <span className="text-xs text-white">
          {Object.values(value).filter(Boolean).length}/6 uploaded
        </span>
      </div>

      <div className="grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-3 gap-3">
        {JOB_CARD_PHOTO_SLOTS.map((slot) => {
          const preview = value[slot.key];
          return (
            <div
              key={slot.key}
              className="rounded-xl bg-[#090E14]/70 border border-white/20 p-2.5 space-y-2 min-w-0"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-semibold text-white">
                  {slot.label}
                </span>
                {preview && !readOnly && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...value, [slot.key]: undefined })}
                    aria-label={`Remove ${slot.label} photo`}
                    className="text-white hover:opacity-80 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {preview ? (
                <div className="relative aspect-[16/10] rounded-lg overflow-hidden bg-[#0E2E48] border border-white/15">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={preview}
                    alt={slot.label}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : readOnly ? (
                <div className="aspect-[16/10] rounded-lg bg-[#0E2E48]/50 border border-dashed border-white/20 flex items-center justify-center text-[11px] text-white">
                  No photo
                </div>
              ) : (
                <label className="aspect-[16/10] rounded-lg bg-[#0E2E48]/60 hover:bg-[#104E78]/60 border border-dashed border-white/30 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors text-white">
                  <Upload className="h-4 w-4" />
                  <span className="text-[11px]">Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => void handleFileChange(slot.key, e)}
                  />
                </label>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
