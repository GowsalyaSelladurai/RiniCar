"use client";

import React, { useEffect, useRef } from "react";

const TOTAL_FRAMES = 150;
const LERP_FACTOR = 0.14;
const PRELOAD_CONCURRENCY = 6;

function getFrameSrc(indexZeroBased: number): string {
  const frameNum = Math.min(TOTAL_FRAMES, Math.max(1, indexZeroBased + 1));
  return `/home-frames/frame-${String(frameNum).padStart(4, "0")}.png`;
}

function findNearestLoadedFrame(
  frames: Array<HTMLImageElement | null>,
  targetIndex: number
): { img: HTMLImageElement; index: number } | null {
  const exact = frames[targetIndex];
  if (exact && exact.complete && exact.naturalWidth > 0) {
    return { img: exact, index: targetIndex };
  }

  for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
    const prev = targetIndex - offset;
    if (prev >= 0) {
      const img = frames[prev];
      if (img && img.complete && img.naturalWidth > 0) {
        return { img, index: prev };
      }
    }
    const next = targetIndex + offset;
    if (next < TOTAL_FRAMES) {
      const img = frames[next];
      if (img && img.complete && img.naturalWidth > 0) {
        return { img, index: next };
      }
    }
  }

  return null;
}

interface HeroScrollCanvasProps {
  containerRef: React.RefObject<HTMLElement | null>;
  stickyRef: React.RefObject<HTMLDivElement | null>;
}

export function HeroScrollCanvas({
  containerRef,
  stickyRef,
}: HeroScrollCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<Array<HTMLImageElement | null>>(
    new Array(TOTAL_FRAMES).fill(null)
  );
  const targetFrameRef = useRef(0);
  const currentFrameRef = useRef(0);
  const lastDrawnIndexRef = useRef(-1);
  const needsRedrawRef = useRef(true);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPref = () => {
      reducedMotionRef.current = mediaQuery.matches;
      if (mediaQuery.matches) {
        targetFrameRef.current = 0;
        currentFrameRef.current = 0;
        needsRedrawRef.current = true;
      }
    };
    updateMotionPref();
    mediaQuery.addEventListener("change", updateMotionPref);

    const canvas = canvasRef.current;
    if (!canvas) {
      return () => {
        mediaQuery.removeEventListener("change", updateMotionPref);
      };
    }

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) {
      return () => {
        mediaQuery.removeEventListener("change", updateMotionPref);
      };
    }

    let cssWidth = 0;
    let cssHeight = 0;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssWidth = rect.width;
      cssHeight = rect.height;
      const targetWidth = Math.max(1, Math.round(cssWidth * dpr));
      const targetHeight = Math.max(1, Math.round(cssHeight * dpr));

      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        needsRedrawRef.current = true;
      }
    };

    const updateTargetFromScroll = () => {
      if (reducedMotionRef.current) {
        targetFrameRef.current = 0;
        return;
      }
      const container = containerRef.current;
      const stickyEl = stickyRef.current;
      if (!container || !stickyEl) return;

      const headerOffset = window.innerWidth >= 640 ? 110 : 102;
      const rect = container.getBoundingClientRect();
      const scrollableDistance = Math.max(
        1,
        container.offsetHeight - stickyEl.offsetHeight
      );
      const scrolled = headerOffset - rect.top;
      const progress = Math.min(1, Math.max(0, scrolled / scrollableDistance));
      targetFrameRef.current = progress * (TOTAL_FRAMES - 1);
    };

    const drawFrame = (img: HTMLImageElement) => {
      if (cssWidth <= 0 || cssHeight <= 0) return;
      const imgW = img.naturalWidth;
      const imgH = img.naturalHeight;
      if (!imgW || !imgH) return;

      // Full-bleed cover scaling for 1920x1080 frames without stretching
      const scale = Math.max(cssWidth / imgW, cssHeight / imgH);
      const drawW = imgW * scale;
      const drawH = imgH * scale;
      // Keep car centered on desktop/laptop; bias slightly toward car subject on narrow portrait screens
      const focalX = cssWidth < 768 ? 0.65 : 0.5;
      const focalY = 0.52;
      const drawX = (cssWidth - drawW) * focalX;
      const drawY = (cssHeight - drawH) * focalY;

      ctx.fillStyle = "#0E2E48";
      ctx.fillRect(0, 0, cssWidth, cssHeight);
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
    };

    resizeCanvas();
    updateTargetFromScroll();

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
      updateTargetFromScroll();
    });
    resizeObserver.observe(canvas);

    window.addEventListener("scroll", updateTargetFromScroll, { passive: true });
    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("resize", updateTargetFromScroll, { passive: true });

    // Progressive preloading: frame 0 first, then frames nearest to current scroll target
    let isCancelled = false;
    const pending = new Set<number>();
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      pending.add(i);
    }

    const pickNextIndex = (): number | null => {
      if (pending.size === 0) return null;
      if (pending.has(0)) {
        pending.delete(0);
        return 0;
      }

      const focus = Math.min(
        TOTAL_FRAMES - 1,
        Math.max(0, Math.round(targetFrameRef.current))
      );

      let bestIdx: number | null = null;
      let bestDist = Infinity;
      pending.forEach((idx) => {
        const dist = Math.abs(idx - focus);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      if (bestIdx !== null) {
        pending.delete(bestIdx);
      }
      return bestIdx;
    };

    const activeImages = new Set<HTMLImageElement>();

    const loadNext = () => {
      if (isCancelled) return;
      const idx = pickNextIndex();
      if (idx === null) return;

      const img = new window.Image();
      img.decoding = "async";
      activeImages.add(img);
      img.onload = () => {
        activeImages.delete(img);
        if (isCancelled) return;
        framesRef.current[idx] = img;
        // Trigger redraw if this is frame 0 or close to current frame
        if (
          idx === 0 ||
          Math.abs(idx - Math.round(currentFrameRef.current)) <= 6
        ) {
          needsRedrawRef.current = true;
        }
        loadNext();
      };
      img.onerror = () => {
        activeImages.delete(img);
        if (!isCancelled) loadNext();
      };
      img.src = getFrameSrc(idx);
    };

    // Start frame 0 immediately, then spawn concurrent workers
    loadNext();
    for (let w = 1; w < PRELOAD_CONCURRENCY; w++) {
      loadNext();
    }

    // Persistent rAF loop
    let rafId = 0;
    const renderLoop = () => {
      if (!reducedMotionRef.current) {
        const diff = targetFrameRef.current - currentFrameRef.current;
        if (Math.abs(diff) > 0.001) {
          currentFrameRef.current += diff * LERP_FACTOR;
        } else {
          currentFrameRef.current = targetFrameRef.current;
        }
      }

      const desiredIndex = Math.min(
        TOTAL_FRAMES - 1,
        Math.max(0, Math.round(currentFrameRef.current))
      );

      if (
        needsRedrawRef.current ||
        desiredIndex !== lastDrawnIndexRef.current
      ) {
        const resolved = findNearestLoadedFrame(framesRef.current, desiredIndex);
        if (resolved) {
          drawFrame(resolved.img);
          lastDrawnIndexRef.current = resolved.index;
          needsRedrawRef.current = resolved.index !== desiredIndex;
        }
      }

      rafId = window.requestAnimationFrame(renderLoop);
    };

    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      isCancelled = true;
      window.cancelAnimationFrame(rafId);
      activeImages.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
      activeImages.clear();
      resizeObserver.disconnect();
      window.removeEventListener("scroll", updateTargetFromScroll);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("resize", updateTargetFromScroll);
      mediaQuery.removeEventListener("change", updateMotionPref);
    };
  }, [containerRef, stickyRef]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
      />
      {/* Subtle navy scrim to preserve crisp contrast for existing hero typography */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(14,46,72,0.40) 0%, rgba(14,46,72,0.26) 50%, rgba(14,46,72,0.45) 100%)",
        }}
      />
    </div>
  );
}
