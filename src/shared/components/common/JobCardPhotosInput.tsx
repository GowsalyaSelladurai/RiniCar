
"use client";

import React, { useRef, useState } from "react";
import { Camera, Trash2, Upload, ImagePlus } from "lucide-react";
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

    reader.onerror = () => reject(new Error("Failed to read image"));

    reader.onload = () => {
      const result = reader.result;

      if (typeof result !== "string") {
        reject(new Error("Invalid image"));
        return;
      }

      const img = new window.Image();

      img.onload = () => {
        const maxWidth = 640;
        const scale = Math.min(1, maxWidth / img.width);

        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));

        const ctx = canvas.getContext("2d");

        if (!ctx) {
          reject(new Error("Image compression failed"));
          return;
        }

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };

      img.onerror = () => reject(new Error("Unable to load image"));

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
  const [uploading, setUploading] = useState<string | null>(null);
  const [error, setError] = useState("");

  const inputRefs = useRef<
    Partial<Record<keyof JobCardPhotos, HTMLInputElement | null>>
  >({});

  const photos = value ?? ({} as JobCardPhotos);

  const uploadedCount = JOB_CARD_PHOTO_SLOTS.filter(
    (slot) => Boolean(photos[slot.key])
  ).length;

  const handleFileChange = async (
    key: keyof JobCardPhotos,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Image size must be less than 10 MB.");
      e.target.value = "";
      return;
    }

    try {
      setUploading(key);

      const dataUrl = await compressImageToDataUrl(file);

      onChange({
        ...photos,
        [key]: dataUrl,
      });
    } catch (err) {
      console.error("Vehicle photo upload error:", err);
      setError("Unable to upload image. Please try another image.");
    } finally {
      setUploading(null);
      e.target.value = "";
    }
  };

  const removePhoto = (key: keyof JobCardPhotos) => {
    const updated = { ...photos };
    delete updated[key];
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-white flex items-center gap-1.5">
          <Camera className="h-4 w-4" />
          6-Angle Vehicle Inspection Photos
        </span>

        <span className="text-xs text-white">
          {uploadedCount}/6 uploaded
        </span>
      </div>

      {error && (
        <div className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-3 gap-3">
        {JOB_CARD_PHOTO_SLOTS.map((slot) => {
          const preview = photos[slot.key];
          const isUploading = uploading === slot.key;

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
                    onClick={() => removePhoto(slot.key)}
                    aria-label={`Remove ${slot.label} photo`}
                    className="text-white hover:text-red-400 cursor-pointer"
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

                  {!readOnly && (
                    <button
                      type="button"
                      onClick={() => inputRefs.current[slot.key]?.click()}
                      className="absolute bottom-2 right-2 rounded-lg bg-black/70 p-2 text-white hover:bg-black"
                      aria-label={`Change ${slot.label} photo`}
                    >
                      <Upload className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ) : readOnly ? (
                <div className="aspect-[16/10] rounded-lg bg-[#0E2E48]/50 border border-dashed border-white/20 flex items-center justify-center text-[11px] text-white">
                  No photo
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => inputRefs.current[slot.key]?.click()}
                  className="w-full aspect-[16/10] rounded-lg bg-[#0E2E48]/60 hover:bg-[#104E78]/60 border border-dashed border-white/30 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors text-white disabled:opacity-50"
                >
                  {isUploading ? (
                    <>
                      <span className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white" />
                      <span className="text-[11px]">Uploading...</span>
                    </>
                  ) : (
                    <>
                      <ImagePlus className="h-5 w-5" />
                      <span className="text-[11px]">Upload Image</span>
                    </>
                  )}
                </button>
              )}

              <input
                ref={(el) => {
                  inputRefs.current[slot.key] = el;
                }}
                type="file"
                accept="image/*"
                className="hidden"
                disabled={readOnly || isUploading}
                onChange={(e) => void handleFileChange(slot.key, e)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
