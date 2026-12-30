"use client";

import React from "react";
import { KeyRound, Search, Smartphone } from "lucide-react";
import { Badge, Button, Card, Input } from "@shared/components/ui";

interface TrackSearchFormProps {
  trackingCode: string;
  lastFourMobile: string;
  onTrackingCodeChange: (val: string) => void;
  onLastFourChange: (val: string) => void;
  onSearch: (codeOverride?: string) => void;
  isSearching: boolean;
  validationError?: string;
  mobileError?: string;
}

const DEMO_CODES = [
  { code: "CS-8K4M2Q9P", label: "Demo Service" },
  { code: "CW-7N3P5R2X", label: "Demo Wash" },
];

export function TrackSearchForm({
  trackingCode,
  lastFourMobile,
  onTrackingCodeChange,
  onLastFourChange,
  onSearch,
  isSearching,
  validationError,
  mobileError,
}: TrackSearchFormProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <Card variant="metallic" padding="lg">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <div className="md:col-span-6">
            <Input
              label="Tracking Code"
              placeholder="e.g. CS-8K4M2Q9P or CW-7N3P5R2X"
              value={trackingCode}
              onChange={(e) => onTrackingCodeChange(e.target.value.toUpperCase())}
              leftIcon={<KeyRound className="h-4 w-4" />}
              className="font-mono uppercase tracking-wider"
              error={validationError}
              required
            />
          </div>

          <div className="md:col-span-4">
            <Input
              label="Last 4 Digits of Mobile"
              placeholder="e.g. 3210"
              inputMode="numeric"
              maxLength={4}
              value={lastFourMobile}
              onChange={(e) =>
                onLastFourChange(e.target.value.replace(/\D/g, "").slice(0, 4))
              }
              leftIcon={<Smartphone className="h-4 w-4" />}
              className="font-mono tracking-widest"
              error={mobileError}
              helperText="Required verification against registered mobile"
              required
            />
          </div>

          <div className="md:col-span-2 md:pt-[26px]">
            <Button
              type="submit"
              variant="primary"
              size="md"
              fullWidth
              isLoading={isSearching}
              leftIcon={<Search className="h-4 w-4" />}
            >
              Track
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/10">
          <Badge variant="info" size="sm">
            DEMO
          </Badge>
          <span className="text-xs text-white">
            Sample tracking codes:
          </span>
          {DEMO_CODES.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => {
                onTrackingCodeChange(item.code);
                onLastFourChange("");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] hover:bg-[#0E2E48] hover:text-white text-white border border-white/12 px-3 py-1 text-xs font-medium transition-colors cursor-pointer"
            >
              <span className="font-mono font-semibold">{item.code}</span>
              <span className="opacity-75">({item.label})</span>
            </button>
          ))}
        </div>
      </form>
    </Card>
  );
}
