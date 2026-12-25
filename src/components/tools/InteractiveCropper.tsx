import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCw, RotateCcw, Maximize2, Check } from 'lucide-react';

export interface CropRect {
  /** Normalized 0..1 coordinates relative to the rotated image */
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Point2D {
  /** Normalized 0..1 coordinates relative to the rotated image */
  x: number;
  y: number;
}

/** Order: [top-left, top-right, bottom-right, bottom-left] */
export type QuadPoints = [Point2D, Point2D, Point2D, Point2D];

export const DEFAULT_QUAD: QuadPoints = [
  { x: 0.08, y: 0.12 },
  { x: 0.92, y: 0.12 },
  { x: 0.92, y: 0.88 },
  { x: 0.08, y: 0.88 },
];

export const FULL_QUAD: QuadPoints = [
  { x: 0.01, y: 0.01 },
  { x: 0.99, y: 0.01 },
  { x: 0.99, y: 0.99 },
  { x: 0.01, y: 0.99 },
];

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

export function getDefaultCrop(imgW: number, imgH: number, aspectRatio?: number | null): CropRect {
  if (!aspectRatio || imgW <= 0 || imgH <= 0) {
    return { x: 0.06, y: 0.06, w: 0.88, h: 0.88 };
  }
  const imgRatio = imgW / imgH;
  if (imgRatio > aspectRatio) {
    const h = 0.86;
    const w = (h * aspectRatio) / imgRatio;
    return { x: (1 - w) / 2, y: (1 - h) / 2, w: clamp(w, 0.08, 1), h };
  } else {
    const w = 0.86;
    const h = (w * imgRatio) / aspectRatio;
    return { x: (1 - w) / 2, y: (1 - h) / 2, w, h: clamp(h, 0.08, 1) };
  }
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = src;
  });
}

/** Solves an 8x8 linear system A * x = b using Gaussian elimination with partial pivoting */
function solveLinear8(A: number[][], b: number[]): number[] | null {
  const n = 8;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > maxVal) {
        maxVal = Math.abs(M[r][col]);
        pivotRow = r;
      }
    }
    if (maxVal < 1e-10) return null;
    if (pivotRow !== col) {
      [M[col], M[pivotRow]] = [M[pivotRow], M[col]];
    }

    const pivot = M[col][col];
    for (let j = col; j <= n; j++) {
      M[col][j] /= pivot;
    }

    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let j = col; j <= n; j++) {
        M[r][j] -= factor * M[col][j];
      }
    }
  }
  return M.map((row) => row[n]);
}

/**
 * Computes projective homography H mapping destination rectangle (0,0)-(dstW,0)-(dstW,dstH)-(0,dstH)
 * to source quadrilateral [p0, p1, p2, p3].
 */
function computeHomography(
  dstW: number,
  dstH: number,
  src: [Point2D, Point2D, Point2D, Point2D]
): number[] | null {
  const dst: [Point2D, Point2D, Point2D, Point2D] = [
    { x: 0, y: 0 },
    { x: dstW, y: 0 },
    { x: dstW, y: dstH },
    { x: 0, y: dstH },
  ];

  const A: number[][] = [];
  const b: number[] = [];

  for (let i = 0; i < 4; i++) {
    const dx = dst[i].x;
    const dy = dst[i].y;
    const sx = src[i].x;
    const sy = src[i].y;
    A.push([dx, dy, 1, 0, 0, 0, -dx * sx, -dy * sx]);
    b.push(sx);
    A.push([0, 0, 0, dx, dy, 1, -dx * sy, -dy * sy]);
    b.push(sy);
  }

  return solveLinear8(A, b);
}

/**
 * Applies a TRUE 4-corner perspective dewarp (homography) so even crooked / tilted ID card scans
 * become perfectly straight, aligned CR80 rectangular cards.
 */
export async function renderPerspectiveWarpedDataUrl(params: {
  imageSrc: string;
  quad: QuadPoints;
  rotation: number;
  brightness?: number;
  contrast?: number;
  grayscale?: boolean;
  outputW?: number;
  outputH?: number;
}): Promise<string> {
  const {
    imageSrc,
    quad,
    rotation,
    brightness = 100,
    contrast = 100,
    grayscale = false,
    outputW = 720,
    outputH = 454,
  } = params;

  const img = await loadImg(imageSrc);
  const rotNorm = ((rotation % 360) + 360) % 360;
  const swap = rotNorm === 90 || rotNorm === 270;
  const rawW = swap ? img.height : img.width;
  const rawH = swap ? img.width : img.height;

  // Cap source canvas for fast real-time warping (<=1200px wide)
  const scale = Math.min(1, 1200 / Math.max(rawW, rawH));
  const srcW = Math.max(40, Math.round(rawW * scale));
  const srcH = Math.max(40, Math.round(rawH * scale));

  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = srcW;
  srcCanvas.height = srcH;
  const sctx = srcCanvas.getContext('2d');
  if (!sctx) return imageSrc;

  sctx.fillStyle = '#ffffff';
  sctx.fillRect(0, 0, srcW, srcH);
  sctx.save();
  sctx.translate(srcW / 2, srcH / 2);
  sctx.rotate((rotNorm * Math.PI) / 180);
  sctx.drawImage(img, (-img.width * scale) / 2, (-img.height * scale) / 2, img.width * scale, img.height * scale);
  sctx.restore();

  const srcPixels = sctx.getImageData(0, 0, srcW, srcH).data;

  const srcQuadPx: [Point2D, Point2D, Point2D, Point2D] = [
    { x: quad[0].x * (srcW - 1), y: quad[0].y * (srcH - 1) },
    { x: quad[1].x * (srcW - 1), y: quad[1].y * (srcH - 1) },
    { x: quad[2].x * (srcW - 1), y: quad[2].y * (srcH - 1) },
    { x: quad[3].x * (srcW - 1), y: quad[3].y * (srcH - 1) },
  ];

  const H = computeHomography(outputW - 1, outputH - 1, srcQuadPx);
  if (!H) return srcCanvas.toDataURL('image/png');

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outputW;
  outCanvas.height = outputH;
  const octx = outCanvas.getContext('2d');
  if (!octx) return imageSrc;

  const outImgData = octx.createImageData(outputW, outputH);
  const out = outImgData.data;

  const [h0, h1, h2, h3, h4, h5, h6, h7] = H;
  const brightFactor = brightness / 100;
  const contrastFactor = contrast / 100;

  for (let y = 0; y < outputH; y++) {
    for (let x = 0; x < outputW; x++) {
      const denom = h6 * x + h7 * y + 1;
      const u = (h0 * x + h1 * y + h2) / denom;
      const v = (h3 * x + h4 * y + h5) / denom;

      const idx = (y * outputW + x) * 4;
      if (u < 0 || v < 0 || u >= srcW - 1 || v >= srcH - 1) {
        out[idx] = 255;
        out[idx + 1] = 255;
        out[idx + 2] = 255;
        out[idx + 3] = 255;
        continue;
      }

      const x0 = Math.floor(u);
      const y0 = Math.floor(v);
      const fx = u - x0;
      const fy = v - y0;
      const x1 = x0 + 1;
      const y1 = y0 + 1;

      const i00 = (y0 * srcW + x0) * 4;
      const i10 = (y0 * srcW + x1) * 4;
      const i01 = (y1 * srcW + x0) * 4;
      const i11 = (y1 * srcW + x1) * 4;

      const w00 = (1 - fx) * (1 - fy);
      const w10 = fx * (1 - fy);
      const w01 = (1 - fx) * fy;
      const w11 = fx * fy;

      let r = srcPixels[i00] * w00 + srcPixels[i10] * w10 + srcPixels[i01] * w01 + srcPixels[i11] * w11;
      let g = srcPixels[i00 + 1] * w00 + srcPixels[i10 + 1] * w10 + srcPixels[i01 + 1] * w01 + srcPixels[i11 + 1] * w11;
      let b = srcPixels[i00 + 2] * w00 + srcPixels[i10 + 2] * w10 + srcPixels[i01 + 2] * w01 + srcPixels[i11 + 2] * w11;

      // Apply brightness & contrast directly
      r = (r * brightFactor - 128) * contrastFactor + 128;
      g = (g * brightFactor - 128) * contrastFactor + 128;
      b = (b * brightFactor - 128) * contrastFactor + 128;

      if (grayscale) {
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        r = lum;
        g = lum;
        b = lum;
      }

      out[idx] = clamp(Math.round(r), 0, 255);
      out[idx + 1] = clamp(Math.round(g), 0, 255);
      out[idx + 2] = clamp(Math.round(b), 0, 255);
      out[idx + 3] = 255;
    }
  }

  octx.putImageData(outImgData, 0, 0);
  return outCanvas.toDataURL('image/png');
}

/**
 * Renders a rotated + straightened rectangular crop (used for Passport Photo Maker).
 */
export async function renderCroppedDataUrl(params: {
  imageSrc: string;
  crop: CropRect;
  rotation: number;
  straighten?: number;
  brightness?: number;
  contrast?: number;
  grayscale?: boolean;
  outputW?: number;
  outputH?: number;
}): Promise<string> {
  const {
    imageSrc,
    crop,
    rotation,
    straighten = 0,
    brightness = 100,
    contrast = 100,
    grayscale = false,
    outputW,
    outputH,
  } = params;

  const img = await loadImg(imageSrc);
  const rotNorm = ((rotation % 360) + 360) % 360;
  const swap = rotNorm === 90 || rotNorm === 270;
  const baseW = swap ? img.height : img.width;
  const baseH = swap ? img.width : img.height;

  const temp = document.createElement('canvas');
  temp.width = baseW;
  temp.height = baseH;
  const tctx = temp.getContext('2d');
  if (!tctx) return imageSrc;

  tctx.fillStyle = '#ffffff';
  tctx.fillRect(0, 0, baseW, baseH);
  tctx.save();
  tctx.translate(baseW / 2, baseH / 2);
  tctx.rotate(((rotNorm + straighten) * Math.PI) / 180);
  tctx.drawImage(img, -img.width / 2, -img.height / 2);
  tctx.restore();

  const sx = Math.round(crop.x * baseW);
  const sy = Math.round(crop.y * baseH);
  const sw = Math.max(10, Math.round(crop.w * baseW));
  const sh = Math.max(10, Math.round(crop.h * baseH));

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outputW || sw;
  outCanvas.height = outputH || sh;
  const octx = outCanvas.getContext('2d');
  if (!octx) return imageSrc;

  octx.fillStyle = '#ffffff';
  octx.fillRect(0, 0, outCanvas.width, outCanvas.height);
  octx.filter = `brightness(${brightness}%) contrast(${contrast}%)${grayscale ? ' grayscale(100%)' : ''}`;
  octx.drawImage(temp, sx, sy, sw, sh, 0, 0, outCanvas.width, outCanvas.height);
  octx.filter = 'none';

  return outCanvas.toDataURL('image/png');
}

// =========================================================================
// 1. TRUE 4-CORNER PERSPECTIVE CROPPER (Free Independent Corner Handles)
// =========================================================================
interface PerspectiveCropperProps {
  imageSrc: string;
  quad: QuadPoints;
  onChangeQuad: (next: QuadPoints) => void;
  rotation: number;
  onRotate: (deg: number) => void;
  brightness?: number;
  contrast?: number;
  grayscale?: boolean;
  onApply?: () => void;
  applyLabel?: string;
  hint?: string;
}

const CORNER_LABELS = ['TL', 'TR', 'BR', 'BL'];

export function PerspectiveCropper({
  imageSrc,
  quad,
  onChangeQuad,
  rotation,
  onRotate,
  brightness = 100,
  contrast = 100,
  grayscale = false,
  onApply,
  applyLabel = 'Apply & Straighten Card',
  hint = 'Har kona alag se pakad kar ID card ke 4 kono par rakhein — tirchhi ID bilkul seedhi ho jayegi.',
}: PerspectiveCropperProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [rotatedPreview, setRotatedPreview] = useState<string>(imageSrc);
  const [activeCorner, setActiveCorner] = useState<number | null>(null);
  const dragStateRef = useRef<{
    type: 'corner' | 'move' | null;
    index: number;
    startX: number;
    startY: number;
    startQuad: QuadPoints;
    stageW: number;
    stageH: number;
  }>({
    type: null,
    index: -1,
    startX: 0,
    startY: 0,
    startQuad: quad,
    stageW: 1,
    stageH: 1,
  });

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!active) return;
      const rotNorm = ((rotation % 360) + 360) % 360;
      const swap = rotNorm === 90 || rotNorm === 270;
      const rawW = swap ? img.height : img.width;
      const rawH = swap ? img.width : img.height;
      const maxDim = 1000;
      const scale = Math.min(1, maxDim / Math.max(rawW, rawH));
      const cw = Math.max(40, Math.round(rawW * scale));
      const ch = Math.max(40, Math.round(rawH * scale));

      const canvas = document.createElement('canvas');
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, cw, ch);
      ctx.save();
      ctx.translate(cw / 2, ch / 2);
      ctx.rotate((rotNorm * Math.PI) / 180);
      ctx.drawImage(img, (-img.width * scale) / 2, (-img.height * scale) / 2, img.width * scale, img.height * scale);
      ctx.restore();
      setRotatedPreview(canvas.toDataURL('image/jpeg', 0.92));
    };
    img.src = imageSrc;
    return () => {
      active = false;
    };
  }, [imageSrc, rotation]);

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      const d = dragStateRef.current;
      if (!d.type || d.stageW <= 0 || d.stageH <= 0) return;
      e.preventDefault();

      const dx = (e.clientX - d.startX) / d.stageW;
      const dy = (e.clientY - d.startY) / d.stageH;

      if (d.type === 'corner' && d.index >= 0 && d.index < 4) {
        // ONLY move the single corner the user grabbed! Other 3 stay 100% locked!
        const next: QuadPoints = [
          { ...d.startQuad[0] },
          { ...d.startQuad[1] },
          { ...d.startQuad[2] },
          { ...d.startQuad[3] },
        ];
        next[d.index] = {
          x: clamp(d.startQuad[d.index].x + dx, 0, 1),
          y: clamp(d.startQuad[d.index].y + dy, 0, 1),
        };
        onChangeQuad(next);
      } else if (d.type === 'move') {
        // Move entire polygon together keeping shape intact
        const xs = d.startQuad.map((p) => p.x);
        const ys = d.startQuad.map((p) => p.y);
        const minDx = -Math.min(...xs);
        const maxDx = 1 - Math.max(...xs);
        const minDy = -Math.min(...ys);
        const maxDy = 1 - Math.max(...ys);
        const cdx = clamp(dx, minDx, maxDx);
        const cdy = clamp(dy, minDy, maxDy);
        onChangeQuad([
          { x: d.startQuad[0].x + cdx, y: d.startQuad[0].y + cdy },
          { x: d.startQuad[1].x + cdx, y: d.startQuad[1].y + cdy },
          { x: d.startQuad[2].x + cdx, y: d.startQuad[2].y + cdy },
          { x: d.startQuad[3].x + cdx, y: d.startQuad[3].y + cdy },
        ]);
      }
    },
    [onChangeQuad]
  );

  const handlePointerUp = useCallback(() => {
    dragStateRef.current.type = null;
    setActiveCorner(null);
  }, []);

  useEffect(() => {
    window.addEventListener('pointermove', handlePointerMove, { passive: false });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [handlePointerMove, handlePointerUp]);

  const startCornerDrag = (index: number) => (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    setActiveCorner(index);
    dragStateRef.current = {
      type: 'corner',
      index,
      startX: e.clientX,
      startY: e.clientY,
      startQuad: quad,
      stageW: rect.width,
      stageH: rect.height,
    };
  };

  const startMovePolygon = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragStateRef.current = {
      type: 'move',
      index: -1,
      startX: e.clientX,
      startY: e.clientY,
      startQuad: quad,
      stageW: rect.width,
      stageH: rect.height,
    };
  };

  const svgPolyPoints = quad.map((p) => `${p.x * 100},${p.y * 100}`).join(' ');
  const outerPath = `M 0 0 H 100 V 100 H 0 Z M ${quad[0].x * 100} ${quad[0].y * 100} L ${quad[1].x * 100} ${quad[1].y * 100} L ${quad[2].x * 100} ${quad[2].y * 100} L ${quad[3].x * 100} ${quad[3].y * 100} Z`;
  const filterStyle = `brightness(${brightness}%) contrast(${contrast}%)${grayscale ? ' grayscale(100%)' : ''}`;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-600 dark:text-slate-400">{hint}</span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onRotate((rotation - 90 + 360) % 360)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>-90°</span>
          </button>
          <button
            type="button"
            onClick={() => onRotate((rotation + 90) % 360)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>+90°</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeQuad(DEFAULT_QUAD)}
            className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            Reset Corners
          </button>
          <button
            type="button"
            onClick={() => onChangeQuad(FULL_QUAD)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Full
          </button>
        </div>
      </div>

      {/* Interactive 4-Corner SVG Stage */}
      <div className="bg-slate-900 rounded-xl p-4 sm:p-6 flex items-center justify-center overflow-hidden select-none">
        <div
          ref={stageRef}
          className="relative inline-block max-w-full touch-none"
          style={{ maxHeight: '460px' }}
        >
          <img
            src={rotatedPreview}
            alt="ID card to align"
            draggable={false}
            style={{ filter: filterStyle, maxHeight: '460px' }}
            className="block max-w-full h-auto w-auto pointer-events-none select-none"
          />

          {/* SVG Mask + Polygon Edges (draggable inside to move whole shape) */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <path d={outerPath} fill="rgba(0,0,0,0.58)" fillRule="evenodd" />
            <polygon
              points={svgPolyPoints}
              fill="rgba(29,78,216,0.08)"
              stroke="#3b82f6"
              strokeWidth="0.65"
              vectorEffect="non-scaling-stroke"
              style={{ pointerEvents: 'all', cursor: 'move' }}
              onPointerDown={startMovePolygon}
            />
            <polygon
              points={svgPolyPoints}
              fill="none"
              stroke="#ffffff"
              strokeWidth="2"
              strokeDasharray="6 4"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* 4 Independent Corner Handles (TL=0, TR=1, BR=2, BL=3) */}
          {quad.map((pt, idx) => {
            const isActive = activeCorner === idx;
            return (
              <button
                key={idx}
                type="button"
                onPointerDown={startCornerDrag(idx)}
                aria-label={`Drag ${CORNER_LABELS[idx]} corner`}
                style={{
                  left: `${pt.x * 100}%`,
                  top: `${pt.y * 100}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-full cursor-grab active:cursor-grabbing touch-none focus:outline-none ${
                  isActive ? 'z-30' : 'z-20'
                }`}
              >
                <span
                  className={`flex items-center justify-center rounded-full border-2 border-white shadow-lg text-[10px] font-bold transition-transform ${
                    isActive
                      ? 'w-9 h-9 bg-amber-500 text-white scale-110 ring-4 ring-amber-400/40'
                      : 'w-7 h-7 bg-blue-600 text-white hover:scale-110'
                  }`}
                >
                  {CORNER_LABELS[idx]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {activeCorner !== null
            ? `Moving ${CORNER_LABELS[activeCorner]} corner only (${Math.round(quad[activeCorner].x * 100)}%, ${Math.round(quad[activeCorner].y * 100)}%)`
            : '4 corners independent mode — sirf pakda hua kona hi hilega'}
        </span>
        {onApply && (
          <button
            type="button"
            onClick={onApply}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <Check className="w-4 h-4" />
            {applyLabel}
          </button>
        )}
      </div>
    </div>
  );
}

// =========================================================================
// 2. RECTANGLE INTERACTIVE CROPPER (for Passport Photo Maker)
// =========================================================================
interface InteractiveCropperProps {
  imageSrc: string;
  aspectRatio?: number | null;
  crop: CropRect;
  onChangeCrop: (next: CropRect) => void;
  rotation: number;
  onRotate: (deg: number) => void;
  straighten?: number;
  onStraightenChange?: (deg: number) => void;
  brightness?: number;
  contrast?: number;
  grayscale?: boolean;
  onApply?: () => void;
  applyLabel?: string;
  hint?: string;
}

type DragMode = null | 'move' | 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'e' | 'w';
const MIN_SIZE = 0.08;

export function InteractiveCropper({
  imageSrc,
  aspectRatio = null,
  crop,
  onChangeCrop,
  rotation,
  onRotate,
  straighten = 0,
  onStraightenChange,
  brightness = 100,
  contrast = 100,
  grayscale = false,
  onApply,
  applyLabel = 'Apply Crop',
  hint = 'Drag the box to move. Drag corners or edges to resize live.',
}: InteractiveCropperProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [imgSize, setImgSize] = useState<{ w: number; h: number }>({ w: 1, h: 1 });
  const [rotatedPreview, setRotatedPreview] = useState<string>(imageSrc);
  const dragRef = useRef<{
    mode: DragMode;
    startX: number;
    startY: number;
    startCrop: CropRect;
    stageW: number;
    stageH: number;
  }>({ mode: null, startX: 0, startY: 0, startCrop: crop, stageW: 1, stageH: 1 });

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!active) return;
      const rotNorm = ((rotation % 360) + 360) % 360;
      const swap = rotNorm === 90 || rotNorm === 270;
      const rawW = swap ? img.height : img.width;
      const rawH = swap ? img.width : img.height;
      const maxDim = 1000;
      const scale = Math.min(1, maxDim / Math.max(rawW, rawH));
      const cw = Math.max(40, Math.round(rawW * scale));
      const ch = Math.max(40, Math.round(rawH * scale));

      const canvas = document.createElement('canvas');
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, cw, ch);
      ctx.save();
      ctx.translate(cw / 2, ch / 2);
      ctx.rotate(((rotNorm + straighten) * Math.PI) / 180);
      ctx.drawImage(img, (-img.width * scale) / 2, (-img.height * scale) / 2, img.width * scale, img.height * scale);
      ctx.restore();

      setImgSize({ w: cw, h: ch });
      setRotatedPreview(canvas.toDataURL('image/jpeg', 0.9));
    };
    img.src = imageSrc;
    return () => {
      active = false;
    };
  }, [imageSrc, rotation, straighten]);

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d.mode || d.stageW <= 0 || d.stageH <= 0) return;
      e.preventDefault();

      const dx = (e.clientX - d.startX) / d.stageW;
      const dy = (e.clientY - d.startY) / d.stageH;
      const s = d.startCrop;
      const imgRatio = imgSize.w / imgSize.h;
      const lockedFactor = aspectRatio ? imgRatio / aspectRatio : null;

      let { x, y, w, h } = s;

      if (d.mode === 'move') {
        onChangeCrop({ x: clamp(s.x + dx, 0, 1 - s.w), y: clamp(s.y + dy, 0, 1 - s.h), w, h });
        return;
      }

      if (d.mode.includes('e')) w = clamp(s.w + dx, MIN_SIZE, 1 - s.x);
      if (d.mode.includes('s')) h = clamp(s.h + dy, MIN_SIZE, 1 - s.y);
      if (d.mode.includes('w')) {
        const nextX = clamp(s.x + dx, 0, s.x + s.w - MIN_SIZE);
        w = s.x + s.w - nextX;
        x = nextX;
      }
      if (d.mode.includes('n')) {
        const nextY = clamp(s.y + dy, 0, s.y + s.h - MIN_SIZE);
        h = s.y + s.h - nextY;
        y = nextY;
      }

      if (lockedFactor) {
        if (d.mode === 'n' || d.mode === 's') {
          w = h / lockedFactor;
          if (x + w > 1) {
            w = 1 - x;
            h = w * lockedFactor;
          }
        } else {
          h = w * lockedFactor;
          if (y + h > 1) {
            h = 1 - y;
            w = h / lockedFactor;
          }
          if (d.mode.includes('n')) y = clamp(s.y + s.h - h, 0, 1 - h);
        }
        if (d.mode.includes('w')) x = clamp(s.x + s.w - w, 0, 1 - w);
      }

      x = clamp(x, 0, 1 - MIN_SIZE);
      y = clamp(y, 0, 1 - MIN_SIZE);
      w = clamp(w, MIN_SIZE, 1 - x);
      h = clamp(h, MIN_SIZE, 1 - y);
      onChangeCrop({ x, y, w, h });
    },
    [aspectRatio, imgSize.h, imgSize.w, onChangeCrop]
  );

  const handlePointerUp = useCallback(() => {
    dragRef.current.mode = null;
  }, []);

  useEffect(() => {
    window.addEventListener('pointermove', handlePointerMove, { passive: false });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [handlePointerMove, handlePointerUp]);

  const startDrag = (mode: DragMode) => (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragRef.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      startCrop: crop,
      stageW: rect.width,
      stageH: rect.height,
    };
  };

  const handleBoxStyle: React.CSSProperties = {
    left: `${crop.x * 100}%`,
    top: `${crop.y * 100}%`,
    width: `${crop.w * 100}%`,
    height: `${crop.h * 100}%`,
  };
  const filterStyle = `brightness(${brightness}%) contrast(${contrast}%)${grayscale ? ' grayscale(100%)' : ''}`;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-600 dark:text-slate-400">{hint}</span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={() => onRotate((rotation - 90 + 360) % 360)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 cursor-pointer">
            <RotateCcw className="w-3.5 h-3.5" /><span>-90°</span>
          </button>
          <button type="button" onClick={() => onRotate((rotation + 90) % 360)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 cursor-pointer">
            <RotateCw className="w-3.5 h-3.5" /><span>+90°</span>
          </button>
          <button type="button" onClick={() => onChangeCrop(getDefaultCrop(imgSize.w, imgSize.h, aspectRatio))} className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 cursor-pointer">
            Reset Box
          </button>
        </div>
      </div>

      <div className="bg-slate-900 rounded-xl p-3 sm:p-4 flex items-center justify-center overflow-hidden select-none">
        <div ref={stageRef} className="relative inline-block max-w-full touch-none" style={{ maxHeight: '460px' }}>
          <img src={rotatedPreview} alt="Image to crop" draggable={false} style={{ filter: filterStyle, maxHeight: '460px' }} className="block max-w-full h-auto w-auto pointer-events-none select-none" />
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute left-0 right-0 top-0 bg-black/60" style={{ height: `${crop.y * 100}%` }} />
            <div className="absolute left-0 right-0 bottom-0 bg-black/60" style={{ top: `${(crop.y + crop.h) * 100}%` }} />
            <div className="absolute left-0 bg-black/60" style={{ top: `${crop.y * 100}%`, height: `${crop.h * 100}%`, width: `${crop.x * 100}%` }} />
            <div className="absolute right-0 bg-black/60" style={{ top: `${crop.y * 100}%`, height: `${crop.h * 100}%`, left: `${(crop.x + crop.w) * 100}%` }} />
          </div>
          <div onPointerDown={startDrag('move')} style={handleBoxStyle} className="absolute border-2 border-white shadow-[0_0_0_1px_rgba(29,78,216,0.9)] cursor-move touch-none">
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/45" />
              <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/45" />
              <div className="absolute top-1/3 left-0 right-0 h-px bg-white/45" />
              <div className="absolute top-2/3 left-0 right-0 h-px bg-white/45" />
            </div>
            {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => (
              <button
                key={corner}
                type="button"
                onPointerDown={startDrag(corner)}
                aria-label={`Resize ${corner}`}
                className={`absolute w-6 h-6 flex items-center justify-center touch-none ${
                  corner === 'nw' ? '-left-2.5 -top-2.5 cursor-nwse-resize' : corner === 'ne' ? '-right-2.5 -top-2.5 cursor-nesw-resize' : corner === 'sw' ? '-left-2.5 -bottom-2.5 cursor-nesw-resize' : '-right-2.5 -bottom-2.5 cursor-nwse-resize'
                }`}
              >
                <span className="w-4 h-4 rounded-sm bg-blue-600 border-2 border-white shadow" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        {onStraightenChange ? (
          <div className="flex items-center gap-3 flex-1 max-w-sm">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
              Straighten ({straighten > 0 ? `+${straighten}` : straighten}°)
            </span>
            <input type="range" min="-15" max="15" step="0.5" value={straighten} onChange={(e) => onStraightenChange(Number(e.target.value))} className="w-full accent-blue-700" />
          </div>
        ) : (
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            Selection: {Math.round(crop.w * 100)}% × {Math.round(crop.h * 100)}%
          </span>
        )}
        {onApply && (
          <button type="button" onClick={onApply} className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer whitespace-nowrap shrink-0">
            <Check className="w-4 h-4" />
            {applyLabel}
          </button>
        )}
      </div>
    </div>
  );
}
