"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Camera, Check, Edit3, Plus, Trash2, Upload } from "lucide-react";
import type { PreExistingDamageEntry, VehicleDamageArea } from "@shared/types";
import { cn } from "@shared/utils/cn";
import {
  Badge,
  Button,
  Input,
  Select,
  type SelectOption,
} from "@shared/components/ui";

export const VEHICLE_DAMAGE_AREAS: VehicleDamageArea[] = [
  "Front Bumper",
  "Rear Bumper",
  "Left Side",
  "Right Side",
  "Driver Door",
  "Passenger Door",
  "Left Mirror",
  "Right Mirror",
  "Bonnet",
  "Roof",
  "Boot",
  "Windshield / Glass",
  "Interior",
  "Other",
];

const AREA_OPTIONS: SelectOption[] = VEHICLE_DAMAGE_AREAS.map((area) => ({
  label: area,
  value: area,
}));

function compressDamagePhoto(file: File): Promise<string> {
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

interface PreExistingDamageInputProps {
  entries: PreExistingDamageEntry[];
  onChange: (next: PreExistingDamageEntry[]) => void;
}

export function PreExistingDamageInput({
  entries,
  onChange,
}: PreExistingDamageInputProps) {
  const [hasPreviousDamage, setHasPreviousDamage] = useState<boolean>(
    entries.length > 0
  );
  const [area, setArea] = useState<VehicleDamageArea>("Front Bumper");
  const [description, setDescription] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (entries.length > 0) {
      const frame = requestAnimationFrame(() => {
        setHasPreviousDamage(true);
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [entries.length]);

  const handleSelectNoDamage = () => {
    setHasPreviousDamage(false);
    setEditingId(null);
    setDescription("");
    setPhotoUrl(undefined);
    setError("");
    if (entries.length > 0) {
      onChange([]);
    }
  };

  const handleSelectYesDamage = () => {
    setHasPreviousDamage(true);
    setError("");
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressDamagePhoto(file);
      setPhotoUrl(compressed);
    } catch {
      // Ignore invalid image file
    }
    e.target.value = "";
  };

  const handleSaveEntry = () => {
    setError("");
    if (!description.trim()) {
      setError("Enter a damage description before adding.");
      return;
    }

    if (editingId) {
      onChange(
        entries.map((item) =>
          item.id === editingId
            ? { ...item, area, description: description.trim(), photoUrl }
            : item
        )
      );
      setEditingId(null);
    } else {
      onChange([
        ...entries,
        {
          id: `dmg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          area,
          description: description.trim(),
          photoUrl,
        },
      ]);
    }

    setArea("Front Bumper");
    setDescription("");
    setPhotoUrl(undefined);
  };

  const handleEdit = (entry: PreExistingDamageEntry) => {
    setHasPreviousDamage(true);
    setEditingId(entry.id);
    setArea(entry.area);
    setDescription(entry.description);
    setPhotoUrl(entry.photoUrl);
    setError("");
  };

  const handleRemove = (id: string) => {
    onChange(entries.filter((item) => item.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setDescription("");
      setPhotoUrl(undefined);
    }
  };

  return (
    <div className="rounded-2xl bg-[#090E14]/70 border border-white/20 p-4 space-y-4 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-white flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-white shrink-0" />
          Previous Damage (Pre-existing Vehicle Condition)
        </span>
        <Badge variant="silver" size="sm">
          {hasPreviousDamage
            ? `${entries.length} ${entries.length === 1 ? "Entry" : "Entries"}`
            : "No Previous Damage"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleSelectYesDamage}
          className={cn(
            "w-full rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold border transition-colors flex items-center gap-2 cursor-pointer",
            hasPreviousDamage
              ? "bg-[#104E78] border-white/60 text-white"
              : "bg-[#0E2E48]/50 border-white/20 text-white hover:border-[#879EAF]"
          )}
        >
          <span
            className={cn(
              "h-4 w-4 rounded-full border flex items-center justify-center shrink-0",
              hasPreviousDamage ? "border-white bg-white/20" : "border-white/40"
            )}
          >
            {hasPreviousDamage && <Check className="h-2.5 w-2.5 text-white" />}
          </span>
          <span>Yes – Previous Damage Exists</span>
        </button>

        <button
          type="button"
          onClick={handleSelectNoDamage}
          className={cn(
            "w-full rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold border transition-colors flex items-center gap-2 cursor-pointer",
            !hasPreviousDamage
              ? "bg-[#104E78] border-white/60 text-white"
              : "bg-[#0E2E48]/50 border-white/20 text-white hover:border-[#879EAF]"
          )}
        >
          <span
            className={cn(
              "h-4 w-4 rounded-full border flex items-center justify-center shrink-0",
              !hasPreviousDamage ? "border-white bg-white/20" : "border-white/40"
            )}
          >
            {!hasPreviousDamage && <Check className="h-2.5 w-2.5 text-white" />}
          </span>
          <span>No – No Previous Damage</span>
        </button>
      </div>

      {!hasPreviousDamage ? (
        <div className="rounded-xl bg-white/[0.04] border border-white/15 px-3.5 py-3 text-xs text-white">
          No previous damage recorded.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="min-w-0">
              <Select
                label="Vehicle Area / Part"
                options={AREA_OPTIONS}
                value={area}
                onChange={(e) => setArea(e.target.value as VehicleDamageArea)}
              />
            </div>
            <div className="min-w-0">
              <Input
                label="Damage Description"
                placeholder="e.g. Left mirror broken, driver door paint peeling, existing bumper dent"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <label className="w-full sm:w-auto h-10 rounded-xl bg-[#0E2E48]/80 hover:bg-[#104E78] border border-white/25 px-4 flex items-center justify-center gap-2 text-xs font-semibold text-white cursor-pointer transition-colors">
              <Upload className="h-3.5 w-3.5 shrink-0" />
              <span>{photoUrl ? "Change Damage Photo" : "Upload Damage Photo"}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => void handlePhotoUpload(e)}
              />
            </label>
            <Button
              type="button"
              variant="primary"
              size="md"
              className="w-full sm:w-auto shrink-0"
              onClick={handleSaveEntry}
              leftIcon={<Plus className="h-4 w-4" />}
            >
              {editingId ? "Update Damage Entry" : "Add Damage Entry"}
            </Button>
          </div>
        </>
      )}

      {photoUrl && (
        <div className="flex items-center gap-3 rounded-xl bg-white/[0.05] border border-white/15 p-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoUrl}
            alt="Pending damage preview"
            className="h-12 w-16 rounded-lg object-cover border border-white/20"
          />
          <span className="text-xs text-white flex-1">
            Damage photo attached
          </span>
          <button
            type="button"
            onClick={() => setPhotoUrl(undefined)}
            className="text-xs text-white hover:underline cursor-pointer"
          >
            Remove Photo
          </button>
        </div>
      )}

      {error && (
        <p className="text-xs font-medium text-white bg-red-900/60 border border-red-400/50 rounded-md px-2.5 py-1 inline-block">
          {error}
        </p>
      )}

      {entries.length > 0 && (
        <div className="space-y-2 pt-1">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="rounded-xl bg-white/[0.06] border border-white/15 p-3 flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                {entry.photoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={entry.photoUrl}
                    alt={entry.area}
                    className="h-11 w-14 rounded-lg object-cover border border-white/15 shrink-0"
                  />
                ) : (
                  <div className="h-11 w-14 rounded-lg bg-[#0E2E48]/60 border border-white/15 flex items-center justify-center shrink-0">
                    <Camera className="h-4 w-4 text-white/60" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-bold text-white">{entry.area}</p>
                  <p className="text-white break-words">{entry.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`Edit ${entry.area}`}
                  onClick={() => handleEdit(entry)}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Remove ${entry.area}`}
                  onClick={() => handleRemove(entry.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function PreExistingDamageReport({
  entries,
}: {
  entries?: PreExistingDamageEntry[];
}) {
  const list = entries ?? [];

  return (
    <div className="rounded-xl bg-white/[0.06] border border-white/15 p-4 space-y-3">
      <h4 className="font-display text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
        <AlertTriangle className="h-3.5 w-3.5 text-white shrink-0" />
        Pre-existing Vehicle Condition (Recorded at Vehicle Intake)
      </h4>

      {list.length === 0 ? (
        <p className="text-xs text-white">No previous damage recorded.</p>
      ) : (
        <div className="space-y-2.5">
          {list.map((item) => (
            <div
              key={item.id}
              className="rounded-lg bg-[#0E2E48]/60 border border-white/15 p-3 flex items-start gap-3 text-xs"
            >
              {item.photoUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={item.photoUrl}
                  alt={item.area}
                  className="h-14 w-20 rounded-md object-cover border border-white/20 shrink-0"
                />
              )}
              <div className="min-w-0 space-y-0.5">
                <p className="font-bold text-white">{item.area}</p>
                <p className="text-white leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
