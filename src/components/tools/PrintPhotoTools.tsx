import React, { useEffect, useRef, useState } from 'react';
import { Download, Printer, Upload, RotateCcw, Image as ImageIcon, Crop, FileCheck2, Plus, Trash2, Share2, ChevronDown, ChevronUp, ZoomIn, ZoomOut, Maximize2, SlidersHorizontal } from 'lucide-react';
import { downloadDataUrl, loadImage, readFileAsDataUrl } from './ToolShell';
import {
  InteractiveCropper,
  PerspectiveCropper,
  DEFAULT_QUAD,
  getDefaultCrop,
  renderCroppedDataUrl,
  renderPerspectiveWarpedDataUrl,
  type CropRect,
  type QuadPoints,
} from './InteractiveCropper';

interface ToolCallbackProps {
  onExport?: (summary: string) => void;
}

const INPUT_CLASS =
  'w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600';
const LABEL_CLASS = 'block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1';
const PANEL_CLASS = 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5';

// 1. Passport Photo Maker (with Live Interactive Crop Box)
export function PassportPhotoTool({ onExport }: ToolCallbackProps) {
  const [rawSrc, setRawSrc] = useState<string | null>(null);
  const [croppedSrc, setCroppedSrc] = useState<string | null>(null);
  const [mode, setMode] = useState<'crop' | 'sheet'>('sheet');
  const [sizePreset, setSizePreset] = useState<'india' | 'us' | 'stamp'>('india');
  const [sheetPreset, setSheetPreset] = useState<'4x6-8' | 'a4-12' | 'a4-30' | 'a4-36'>('4x6-8');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [borderOn, setBorderOn] = useState(true);
  const [rotation, setRotation] = useState(0);
  const [straighten, setStraighten] = useState(0);
  const [brightness, setBrightness] = useState(105);
  const [contrast, setContrast] = useState(105);
  const [crop, setCrop] = useState<CropRect>({ x: 0.15, y: 0.08, w: 0.7, h: 0.84 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const aspectRatio = sizePreset === 'india' ? 35 / 45 : sizePreset === 'us' ? 1 : 25 / 30;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    const img = await loadImage(dataUrl);
    setRawSrc(dataUrl);
    setRotation(0);
    setStraighten(0);
    setCrop(getDefaultCrop(img.width, img.height, aspectRatio));
    setMode('crop');
  };

  useEffect(() => {
    if (!rawSrc) return;
    let active = true;
    void loadImage(rawSrc).then((img) => {
      if (!active) return;
      const swap = ((rotation % 360) + 360) % 360 === 90 || ((rotation % 360) + 360) % 360 === 270;
      setCrop(getDefaultCrop(swap ? img.height : img.width, swap ? img.width : img.height, aspectRatio));
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aspectRatio]);

  // Re-render cropped portrait whenever crop/rotation/filter changes
  useEffect(() => {
    if (!rawSrc) return;
    let active = true;
    const timer = setTimeout(() => {
      void renderCroppedDataUrl({
        imageSrc: rawSrc,
        crop,
        rotation,
        straighten,
        brightness,
        contrast,
      }).then((out) => {
        if (active) setCroppedSrc(out);
      });
    }, 60);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [rawSrc, crop, rotation, straighten, brightness, contrast]);

  // Draw final sheet
  useEffect(() => {
    if (mode !== 'sheet') return;
    let active = true;
    const draw = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const is4x6 = sheetPreset === '4x6-8';
      const dpi = 150;
      const sheetW = is4x6 ? 6 * dpi : Math.round(8.27 * dpi);
      const sheetH = is4x6 ? 4 * dpi : Math.round(11.69 * dpi);
      canvas.width = sheetW;
      canvas.height = sheetH;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, sheetW, sheetH);

      const dims =
        sizePreset === 'india'
          ? { w: Math.round((35 / 25.4) * dpi), h: Math.round((45 / 25.4) * dpi) }
          : sizePreset === 'us'
          ? { w: 2 * dpi, h: 2 * dpi }
          : { w: Math.round((25 / 25.4) * dpi), h: Math.round((30 / 25.4) * dpi) };

      const count =
        sheetPreset === '4x6-8' ? 8 : sheetPreset === 'a4-12' ? 12 : sheetPreset === 'a4-30' ? 30 : 36;
      const cols = is4x6 ? 4 : sizePreset === 'stamp' ? 7 : 6;
      const gap = 14;
      const marginX = Math.max(24, Math.floor((sheetW - (cols * dims.w + (cols - 1) * gap)) / 2));
      const marginY = 36;

      let img: HTMLImageElement | null = null;
      if (croppedSrc) {
        try {
          img = await loadImage(croppedSrc);
        } catch {
          img = null;
        }
      }
      if (!active) return;

      for (let i = 0; i < count; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = marginX + col * (dims.w + gap);
        const y = marginY + row * (dims.h + gap);
        if (y + dims.h > sheetH - 16) break;

        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, dims.w, dims.h);
        ctx.clip();

        ctx.fillStyle = bgColor;
        ctx.fillRect(x, y, dims.w, dims.h);

        if (img) {
          ctx.drawImage(img, x, y, dims.w, dims.h);
        } else {
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(x, y, dims.w, dims.h);
          ctx.fillStyle = '#94a3b8';
          ctx.beginPath();
          ctx.arc(x + dims.w / 2, y + dims.h * 0.38, dims.w * 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(x + dims.w / 2, y + dims.h * 0.92, dims.w * 0.38, Math.PI, 0);
          ctx.fill();
        }
        ctx.restore();

        if (borderOn) {
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x, y, dims.w, dims.h);
        }
      }
    };
    void draw();
    return () => {
      active = false;
    };
  }, [croppedSrc, mode, sizePreset, sheetPreset, bgColor, borderOn]);

  const handleDownload = () => {
    setMode('sheet');
    setTimeout(() => {
      if (!canvasRef.current) return;
      downloadDataUrl(canvasRef.current.toDataURL('image/jpeg', 0.95), `toolmitra-passport-${sheetPreset}.jpg`);
      onExport?.(`Exported ${sheetPreset} passport sheet (${sizePreset})`);
    }, 100);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className={`lg:col-span-4 space-y-4 no-print ${PANEL_CLASS}`}>
        <div>
          <label className={LABEL_CLASS}>Upload Portrait Photo</label>
          <label className="flex items-center justify-center gap-2 px-4 py-5 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer hover:border-blue-600 transition-colors text-sm text-slate-600 dark:text-slate-300">
            <Upload className="w-4 h-4" />
            <span>{rawSrc ? 'Change Photo' : 'Choose JPG or PNG'}</span>
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={LABEL_CLASS}>Photo Size</label>
            <select value={sizePreset} onChange={(e) => setSizePreset(e.target.value as 'india' | 'us' | 'stamp')} className={INPUT_CLASS}>
              <option value="india">India (35×45 mm)</option>
              <option value="us">US / Visa (2×2 in)</option>
              <option value="stamp">Stamp (25×30 mm)</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Print Sheet</label>
            <select value={sheetPreset} onChange={(e) => setSheetPreset(e.target.value as '4x6-8' | 'a4-12' | 'a4-30' | 'a4-36')} className={INPUT_CLASS}>
              <option value="4x6-8">4×6 in (8 copies)</option>
              <option value="a4-12">A4 (12 copies)</option>
              <option value="a4-30">A4 (30 copies)</option>
              <option value="a4-36">A4 (36 copies)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={LABEL_CLASS}>Brightness ({brightness}%)</label>
            <input type="range" min="70" max="150" value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full accent-blue-700" />
          </div>
          <div>
            <label className={LABEL_CLASS}>Contrast ({contrast}%)</label>
            <input type="range" min="70" max="150" value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full accent-blue-700" />
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Background Color</label>
          <div className="flex items-center gap-2">
            {['#ffffff', '#e0f2fe', '#dbeafe', '#fee2e2', '#f1f5f9'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setBgColor(c)}
                className={`w-8 h-8 rounded-lg border-2 cursor-pointer ${bgColor === c ? 'border-blue-700 scale-105' : 'border-slate-300 dark:border-slate-700'}`}
                style={{ backgroundColor: c }}
                aria-label={`Set background ${c}`}
              />
            ))}
            <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
          </div>
        </div>

        {croppedSrc && (
          <div className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <img src={croppedSrc} alt="Cropped passport preview" className="w-12 h-14 object-cover rounded border border-slate-300 bg-white" />
            <div className="text-xs space-y-1">
              <div className="font-medium text-slate-800 dark:text-slate-200">Live Crop Preview</div>
              <button
                type="button"
                onClick={() => setMode('crop')}
                className="text-blue-700 dark:text-blue-400 hover:underline font-medium cursor-pointer"
              >
                Adjust Crop Box
              </button>
            </div>
          </div>
        )}

        <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
          <input type="checkbox" checked={borderOn} onChange={(e) => setBorderOn(e.target.checked)} className="rounded accent-blue-700" />
          Show cutting border lines
        </label>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download Sheet
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('sheet');
              setTimeout(() => window.print(), 100);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
        </div>
      </div>

      <div className={`lg:col-span-8 print-area space-y-4 ${PANEL_CLASS}`}>
        <div className="no-print flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              disabled={!rawSrc}
              onClick={() => setMode('crop')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer disabled:opacity-40 ${
                mode === 'crop' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Crop className="w-3.5 h-3.5" />
              1. Crop Photo
            </button>
            <button
              type="button"
              onClick={() => setMode('sheet')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                mode === 'sheet' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              2. Print Sheet
            </button>
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {sheetPreset === '4x6-8' ? '6 × 4 in' : 'A4 (210 × 297 mm)'}
          </span>
        </div>

        {mode === 'crop' && rawSrc ? (
          <InteractiveCropper
            imageSrc={rawSrc}
            aspectRatio={aspectRatio}
            crop={crop}
            onChangeCrop={setCrop}
            rotation={rotation}
            onRotate={setRotation}
            straighten={straighten}
            onStraightenChange={setStraighten}
            brightness={brightness}
            contrast={contrast}
            hint="Box ko drag karke chehra center me set karein · kone pakad kar resize karein"
            onApply={() => setMode('sheet')}
            applyLabel="Apply & View Sheet"
          />
        ) : (
          <div className="bg-slate-100 dark:bg-slate-950 rounded-lg p-4 flex items-center justify-center overflow-auto">
            <canvas ref={canvasRef} className="max-w-full max-h-[580px] h-auto shadow-md bg-white" />
          </div>
        )}
      </div>
    </div>
  );
}

// 2. ID Card Crop & Print Studio (3-column JustMitra layout + True 4-Corner Perspective Align + 3x9 Grid)
interface IdSideState {
  rawSrc: string | null;
  croppedSrc: string | null;
  quad: QuadPoints;
  crop: CropRect;
  rotation: number;
  straighten: number;
}

interface IdCardEntry {
  id: string;
  label: string;
  front: IdSideState;
  back: IdSideState;
}

const makeDefaultSide = (): IdSideState => ({
  rawSrc: null,
  croppedSrc: null,
  quad: [
    { ...DEFAULT_QUAD[0] },
    { ...DEFAULT_QUAD[1] },
    { ...DEFAULT_QUAD[2] },
    { ...DEFAULT_QUAD[3] },
  ],
  crop: { x: 0.08, y: 0.12, w: 0.84, h: 0.76 },
  rotation: 0,
  straighten: 0,
});

const makeCardEntry = (num: number): IdCardEntry => ({
  id: `card-${Date.now()}-${num}`,
  label: `Card ${num}`,
  front: makeDefaultSide(),
  back: makeDefaultSide(),
});

type CardSizeId = 'cr80' | 'cr80-vert' | 'laminate' | 'mini';
const CARD_SIZES: Record<CardSizeId, { label: string; wMm: number; hMm: number }> = {
  cr80: { label: 'Standard ID · 85.6 × 54 mm', wMm: 85.6, hMm: 54 },
  'cr80-vert': { label: 'Vertical PVC · 54 × 85.6 mm', wMm: 54, hMm: 85.6 },
  laminate: { label: 'Large Laminate · 90 × 60 mm', wMm: 90, hMm: 60 },
  mini: { label: 'Compact ID · 80 × 50 mm', wMm: 80, hMm: 50 },
};

type ColorPreset = 'original' | 'natural' | 'magic' | 'enhance' | 'gray' | 'bw';
type IdLayoutMode = 'side-by-side' | 'stacked' | 'one-per-row' | 'compact' | 'album' | 'grid-3x9';

const COLOR_PRESETS: Array<{ id: ColorPreset; label: string; b: number; c: number; gray: boolean }> = [
  { id: 'original', label: 'Original', b: 100, c: 100, gray: false },
  { id: 'natural', label: 'Natural', b: 104, c: 106, gray: false },
  { id: 'magic', label: 'Magic', b: 110, c: 118, gray: false },
  { id: 'enhance', label: 'Enhance', b: 106, c: 124, gray: false },
  { id: 'gray', label: 'Gray', b: 104, c: 110, gray: true },
  { id: 'bw', label: 'B&W', b: 114, c: 145, gray: true },
];

export function IdCardCropTool({ onExport }: ToolCallbackProps) {
  const [toolMode, setToolMode] = useState<'id-card' | 'document' | 'custom'>('id-card');
  const [cards, setCards] = useState<IdCardEntry[]>(() => [makeCardEntry(1)]);
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [activeStep, setActiveStep] = useState<'front' | 'back' | 'sheet'>('sheet');
  const [cropMode, setCropMode] = useState<'perspective' | 'rect'>('perspective');
  const [lockRatio, setLockRatio] = useState(true);
  const [doubleSide, setDoubleSide] = useState(true);
  const [paperSize, setPaperSize] = useState<'a4' | 'pvc' | '4x6'>('a4');
  const [cardSizeId, setCardSizeId] = useState<CardSizeId>('cr80');
  const [copies, setCopies] = useState(1);
  const [layout, setLayout] = useState<IdLayoutMode>('side-by-side');
  const [enhanceMode, setEnhanceMode] = useState<ColorPreset>('original');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [sharpness, setSharpness] = useState(0);
  const [showAdjust, setShowAdjust] = useState(false);
  const [showMoreSettings, setShowMoreSettings] = useState(false);
  const [borderOn, setBorderOn] = useState(true);
  const [spacingMm, setSpacingMm] = useState(6);
  const [hideAadhaar, setHideAadhaar] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const safeCardIdx = Math.min(activeCardIdx, cards.length - 1);
  const activeCard = cards[safeCardIdx];
  const sizeObj = CARD_SIZES[cardSizeId];
  const cardRatio = toolMode === 'document' ? 210 / 297 : sizeObj.wMm / sizeObj.hMm;

  const activePresetObj = COLOR_PRESETS.find((p) => p.id === enhanceMode) || COLOR_PRESETS[0];
  const isGrayscale = activePresetObj.gray;
  const effectiveContrast = Math.min(200, contrast + Math.round(sharpness * 0.45));

  const maxCopiesForCurrentLayout =
    paperSize === 'pvc'
      ? 1
      : layout === 'grid-3x9'
      ? 27
      : paperSize === '4x6'
      ? layout === 'compact'
        ? 4
        : 3
      : layout === 'compact'
      ? 10
      : layout === 'stacked'
      ? 5
      : 5;

  const applyEnhancePreset = (mode: ColorPreset) => {
    setEnhanceMode(mode);
    const p = COLOR_PRESETS.find((x) => x.id === mode) || COLOR_PRESETS[0];
    setBrightness(p.b);
    setContrast(p.c);
  };

  const updateCardSide = (cardIndex: number, side: 'front' | 'back', patch: Partial<IdSideState>) => {
    setCards((prev) =>
      prev.map((card, i) =>
        i === cardIndex ? { ...card, [side]: { ...card[side], ...patch } } : card
      )
    );
  };

  const swapCardSides = (cardIndex: number) => {
    setCards((prev) =>
      prev.map((card, i) =>
        i === cardIndex ? { ...card, front: card.back, back: card.front } : card
      )
    );
  };

  const addAnotherCard = () => {
    setCards((prev) => {
      const next = [...prev, makeCardEntry(prev.length + 1)];
      setActiveCardIdx(next.length - 1);
      return next;
    });
  };

  const removeCard = (idx: number) => {
    if (cards.length <= 1) return;
    setCards((prev) => prev.filter((_, i) => i !== idx));
    setActiveCardIdx(0);
    setActiveStep('sheet');
  };

  const loadDataUrlIntoSide = async (cardIndex: number, side: 'front' | 'back', rawSrc: string) => {
    const img = await loadImage(rawSrc);
    const nextState: IdSideState = {
      rawSrc,
      croppedSrc: null,
      quad: [
        { ...DEFAULT_QUAD[0] },
        { ...DEFAULT_QUAD[1] },
        { ...DEFAULT_QUAD[2] },
        { ...DEFAULT_QUAD[3] },
      ],
      crop: getDefaultCrop(img.width, img.height, lockRatio && toolMode !== 'custom' ? cardRatio : null),
      rotation: 0,
      straighten: 0,
    };
    updateCardSide(cardIndex, side, nextState);
    setActiveCardIdx(cardIndex);
    setActiveStep(side);
    setStatusMsg(`${side === 'front' ? 'Front' : 'Back'} image loaded — drag the 4 corners to straighten`);
  };

  const handleUploadSide = async (cardIndex: number, side: 'front' | 'back', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const rawSrc = await readFileAsDataUrl(file);
    await loadDataUrlIntoSide(cardIndex, side, rawSrc);
    e.target.value = '';
  };

  const handleSmartUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;
    if (files.length >= 2) {
      const f0 = await readFileAsDataUrl(files[0]);
      const f1 = await readFileAsDataUrl(files[1]);
      await loadDataUrlIntoSide(safeCardIdx, 'front', f0);
      await loadDataUrlIntoSide(safeCardIdx, 'back', f1);
      setActiveStep('front');
    } else {
      const dataUrl = await readFileAsDataUrl(files[0]);
      const targetSide = !activeCard.front.rawSrc ? 'front' : doubleSide && !activeCard.back.rawSrc ? 'back' : 'front';
      await loadDataUrlIntoSide(safeCardIdx, targetSide, dataUrl);
    }
    e.target.value = '';
  };

  // Global Ctrl+V screenshot paste support
  useEffect(() => {
    const onPaste = (ev: ClipboardEvent) => {
      const items = ev.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            void readFileAsDataUrl(file).then((rawSrc) => {
              const targetSide = activeStep === 'back' ? 'back' : activeStep === 'front' ? 'front' : !activeCard.front.rawSrc ? 'front' : doubleSide ? 'back' : 'front';
              void loadDataUrlIntoSide(safeCardIdx, targetSide, rawSrc);
            });
            ev.preventDefault();
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeCardIdx, activeStep, doubleSide, activeCard.front.rawSrc, cardRatio, lockRatio, toolMode]);

  // Live re-crop / perspective dewarp for active card's front and back
  useEffect(() => {
    const src = activeCard.front.rawSrc;
    if (!src) return;
    let active = true;
    const outputW = 720;
    const outputH = Math.max(240, Math.round(outputW / cardRatio));
    const timer = setTimeout(() => {
      const promise =
        cropMode === 'perspective'
          ? renderPerspectiveWarpedDataUrl({
              imageSrc: src,
              quad: activeCard.front.quad,
              rotation: activeCard.front.rotation,
              brightness,
              contrast: effectiveContrast,
              grayscale: isGrayscale,
              outputW,
              outputH,
            })
          : renderCroppedDataUrl({
              imageSrc: src,
              crop: activeCard.front.crop,
              rotation: activeCard.front.rotation,
              straighten: activeCard.front.straighten,
              brightness,
              contrast: effectiveContrast,
              grayscale: isGrayscale,
              outputW,
              outputH,
            });
      void promise.then((url) => {
        if (active) updateCardSide(safeCardIdx, 'front', { croppedSrc: url });
      });
    }, cropMode === 'perspective' ? 90 : 60);
    return () => {
      active = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    safeCardIdx,
    activeCard.front.rawSrc,
    activeCard.front.quad,
    activeCard.front.crop,
    activeCard.front.rotation,
    activeCard.front.straighten,
    cropMode,
    brightness,
    effectiveContrast,
    isGrayscale,
    cardRatio,
  ]);

  useEffect(() => {
    const src = activeCard.back.rawSrc;
    if (!src) return;
    let active = true;
    const outputW = 720;
    const outputH = Math.max(240, Math.round(outputW / cardRatio));
    const timer = setTimeout(() => {
      const promise =
        cropMode === 'perspective'
          ? renderPerspectiveWarpedDataUrl({
              imageSrc: src,
              quad: activeCard.back.quad,
              rotation: activeCard.back.rotation,
              brightness,
              contrast: effectiveContrast,
              grayscale: isGrayscale,
              outputW,
              outputH,
            })
          : renderCroppedDataUrl({
              imageSrc: src,
              crop: activeCard.back.crop,
              rotation: activeCard.back.rotation,
              straighten: activeCard.back.straighten,
              brightness,
              contrast: effectiveContrast,
              grayscale: isGrayscale,
              outputW,
              outputH,
            });
      void promise.then((url) => {
        if (active) updateCardSide(safeCardIdx, 'back', { croppedSrc: url });
      });
    }, cropMode === 'perspective' ? 90 : 60);
    return () => {
      active = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    safeCardIdx,
    activeCard.back.rawSrc,
    activeCard.back.quad,
    activeCard.back.crop,
    activeCard.back.rotation,
    activeCard.back.straighten,
    cropMode,
    brightness,
    effectiveContrast,
    isGrayscale,
    cardRatio,
  ]);

  // Draw live A4 / PVC / 4×6 / 3×9 Sheet
  useEffect(() => {
    if (activeStep !== 'sheet') return;
    let active = true;
    const draw = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Exact sheet coordinates in mm converted to px
      const pxPerMm = paperSize === 'pvc' ? 12 : paperSize === '4x6' ? 7 : 6;
      const sheetWMm = paperSize === 'pvc' ? sizeObj.wMm : paperSize === '4x6' ? 101.6 : 210;
      const sheetHMm = paperSize === 'pvc' ? sizeObj.hMm : paperSize === '4x6' ? 152.4 : 297;
      canvas.width = Math.round(sheetWMm * pxPerMm);
      canvas.height = Math.round(sheetHMm * pxPerMm);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const drawCard = async (src: string | null, x: number, y: number, w: number, h: number, label: string, applyMask: boolean) => {
        ctx.save();
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x, y, w, h);

        if (src) {
          const img = await loadImage(src);
          if (!active) return;
          ctx.drawImage(img, x, y, w, h);
          if (applyMask && hideAadhaar) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(x + w * 0.28, y + h * 0.77, w * 0.30, h * 0.11);
            ctx.fillStyle = '#0f172a';
            ctx.font = `bold ${Math.max(8, Math.round(h * 0.068))}px monospace`;
            ctx.textAlign = 'center';
            ctx.fillText('XXXX XXXX', x + w * 0.43, y + h * 0.85);
          }
        } else {
          ctx.fillStyle = '#94a3b8';
          ctx.font = `600 ${Math.max(11, Math.round(h * 0.14))}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText('+', x + w / 2, y + h / 2 - h * 0.08);
          ctx.fillStyle = '#475569';
          ctx.font = `600 ${Math.max(9, Math.round(h * 0.095))}px sans-serif`;
          ctx.fillText(label, x + w / 2, y + h / 2 + h * 0.08);
          if (h > 90) {
            ctx.fillStyle = '#94a3b8';
            ctx.font = `${Math.max(8, Math.round(h * 0.055))}px monospace`;
            ctx.fillText(`${sizeObj.wMm} × ${sizeObj.hMm} mm`, x + w / 2, y + h / 2 + h * 0.20);
          }
        }

        if (borderOn) {
          ctx.setLineDash([6, 4]);
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = Math.max(1, pxPerMm * 0.25);
          ctx.strokeRect(x, y, w, h);
        }
        ctx.restore();
      };

      if (paperSize === 'pvc') {
        await drawCard(activeCard.front.croppedSrc, 0, 0, canvas.width, canvas.height, 'Front', true);
        return;
      }

      // Build expanded sequence of cards to place
      const itemsToPlace: Array<{ src: string | null; label: string }> = [];
      for (let copy = 0; copy < copies; copy++) {
        for (const c of cards) {
          itemsToPlace.push({ src: c.front.croppedSrc, label: `${c.label} · Front` });
          if (doubleSide && layout !== 'grid-3x9') {
            itemsToPlace.push({ src: c.back.croppedSrc, label: `${c.label} · Back` });
          }
        }
      }

      // Special 3 Columns × 9 Rows (27 cards/page) Layout requested by user
      if (layout === 'grid-3x9') {
        const cols = 3;
        const rows = 9;
        const gap = Math.max(6, Math.round(spacingMm * pxPerMm * 0.5));
        const margin = Math.round(8 * pxPerMm);
        const slotW = (canvas.width - margin * 2 - gap * (cols - 1)) / cols;
        const slotH = (canvas.height - margin * 2 - gap * (rows - 1)) / rows;

        // Fill up to 27 slots: repeat uploaded cards if user hit Fill Page or copies
        const totalSlots = Math.min(27, Math.max(itemsToPlace.length, copies));
        const pool = cards.flatMap((c) =>
          doubleSide && c.back.croppedSrc
            ? [
                { src: c.front.croppedSrc, label: `${c.label} F` },
                { src: c.back.croppedSrc, label: `${c.label} B` },
              ]
            : [{ src: c.front.croppedSrc, label: c.label }]
        );

        for (let i = 0; i < totalSlots; i++) {
          const r = Math.floor(i / cols);
          const col = i % cols;
          const x = margin + col * (slotW + gap);
          const y = margin + r * (slotH + gap);
          const item = pool[i % pool.length];
          await drawCard(item.src, x, y, slotW, slotH, item.label, true);
        }
        return;
      }

      const cardW = Math.round(sizeObj.wMm * pxPerMm);
      const cardH = Math.round(sizeObj.hMm * pxPerMm);
      const gap = Math.round(spacingMm * pxPerMm);
      const topPad = paperSize === '4x6' ? Math.round(8 * pxPerMm) : Math.round(14 * pxPerMm);

      if (layout === 'album') {
        // Vertical fold line down center of A4
        ctx.save();
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, 16);
        ctx.lineTo(canvas.width / 2, canvas.height - 16);
        ctx.stroke();
        ctx.restore();
      }

      if (layout === 'compact') {
        const cols = Math.max(1, Math.floor((canvas.width - 24) / (cardW + gap)));
        let idx = 0;
        for (const item of itemsToPlace) {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const sx = (canvas.width - (cols * cardW + (cols - 1) * gap)) / 2;
          const x = sx + col * (cardW + gap);
          const y = topPad + row * (cardH + gap);
          if (y + cardH > canvas.height - 12) break;
          await drawCard(item.src, x, y, cardW, cardH, item.label, true);
          idx++;
        }
        return;
      }

      if (layout === 'one-per-row') {
        let y = topPad;
        const sx = (canvas.width - cardW) / 2;
        for (const item of itemsToPlace) {
          if (y + cardH > canvas.height - 12) break;
          await drawCard(item.src, sx, y, cardW, cardH, item.label, true);
          y += cardH + gap;
        }
        return;
      }

      if (layout === 'stacked') {
        let y = topPad;
        const sx = (canvas.width - cardW) / 2;
        for (let r = 0; r < copies; r++) {
          for (const c of cards) {
            if (y + cardH > canvas.height - 12) break;
            await drawCard(c.front.croppedSrc, sx, y, cardW, cardH, `${c.label} · Front`, true);
            y += cardH + Math.round(gap * 0.65);
            if (doubleSide && y + cardH <= canvas.height - 12) {
              await drawCard(c.back.croppedSrc, sx, y, cardW, cardH, `${c.label} · Back`, true);
              y += cardH + gap * 1.4;
            }
          }
        }
        return;
      }

      // Default 'side-by-side' or 'album'
      const sx = (canvas.width - (doubleSide ? cardW * 2 + gap : cardW)) / 2;
      let y = topPad;
      for (let r = 0; r < copies; r++) {
        for (const c of cards) {
          if (y + cardH > canvas.height - 12) break;
          await drawCard(c.front.croppedSrc, sx, y, cardW, cardH, `${c.label} · Front`, true);
          if (doubleSide) {
            await drawCard(c.back.croppedSrc, sx + cardW + gap, y, cardW, cardH, `${c.label} · Back`, true);
          }
          y += cardH + gap;
        }
      }
    };
    void draw();
    return () => {
      active = false;
    };
  }, [cards, activeCard, layout, activeStep, paperSize, sizeObj, copies, doubleSide, hideAadhaar, borderOn, spacingMm]);

  const handleDownload = () => {
    setActiveStep('sheet');
    setTimeout(() => {
      if (!canvasRef.current) return;
      downloadDataUrl(canvasRef.current.toDataURL('image/png'), `toolmitra-id-${layout}-${paperSize}.png`);
      onExport?.(`Exported ${paperSize.toUpperCase()} ID sheet (${layout === 'grid-3x9' ? '3×9 Grid · 27 cards' : sizeObj.label})`);
    }, 150);
  };

  const handleShare = async () => {
    if (!canvasRef.current) return;
    try {
      const blob = await new Promise<Blob | null>((res) => canvasRef.current?.toBlob(res, 'image/png'));
      if (blob && navigator.share && navigator.canShare) {
        const file = new File([blob], 'id-card-sheet.png', { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ title: 'ID Card Print Sheet', files: [file] });
          return;
        }
      }
      handleDownload();
    } catch {
      handleDownload();
    }
  };

  const currentSide = activeStep === 'front' ? activeCard.front : activeCard.back;
  const updateCurrentSide = (patch: Partial<IdSideState>) => {
    updateCardSide(safeCardIdx, activeStep === 'front' ? 'front' : 'back', patch);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* LEFT RAIL: Mode tabs, Upload Dropzone, Multi-card list (Screenshot 1) */}
      <div className={`lg:col-span-3 space-y-3.5 no-print ${PANEL_CLASS}`}>
        {/* ID Card / Document / Custom tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          {([
            ['id-card', 'ID Card'],
            ['document', 'Document'],
            ['custom', 'Custom'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setToolMode(id)}
              className={`py-1.5 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer ${
                toolMode === id ? 'bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-xs' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Upload Dropzone */}
        <label className="flex flex-col items-center justify-center gap-1.5 p-4 border-2 border-dashed border-purple-200 dark:border-purple-900 bg-purple-50/40 dark:bg-purple-950/20 rounded-xl text-center cursor-pointer hover:border-purple-500 transition-colors">
          <div className="w-9 h-9 rounded-full bg-white dark:bg-slate-900 shadow-xs flex items-center justify-center text-purple-700">
            <Upload className="w-4 h-4" />
          </div>
          <div className="text-xs font-bold text-slate-800 dark:text-slate-100">Drop photos here</div>
          <div className="text-[10px] text-slate-500">Front & back ID card images</div>
          <span className="mt-1 px-4 py-1.5 text-xs font-semibold text-white bg-purple-700 hover:bg-purple-800 rounded-lg shadow-xs">
            + Choose files
          </span>
          <span className="text-[10px] text-slate-400 mt-0.5">or paste screenshot (Ctrl + V)</span>
          <input type="file" accept="image/*" multiple onChange={(e) => void handleSmartUpload(e)} className="hidden" />
        </label>

        {/* CARDS Header + Double Side */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Cards ({cards.length})</span>
          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
            <span>Double side</span>
            <input type="checkbox" checked={doubleSide} onChange={(e) => setDoubleSide(e.target.checked)} className="w-4 h-4 accent-purple-700 cursor-pointer" />
          </label>
        </div>

        {/* Multi-card Queue */}
        <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-0.5">
          {cards.map((card, idx) => (
            <div
              key={card.id}
              onClick={() => setActiveCardIdx(idx)}
              className={`border rounded-xl p-2.5 space-y-2 cursor-pointer transition-colors ${
                safeCardIdx === idx
                  ? 'border-purple-400 dark:border-purple-700 bg-purple-50/20 dark:bg-purple-950/15'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-md bg-purple-700 text-white text-[10px] font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{card.label}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      swapCardSides(idx);
                    }}
                    className="text-[10px] font-semibold text-purple-700 dark:text-purple-400 hover:underline cursor-pointer"
                    title="Swap front & back"
                  >
                    ⇄ Swap
                  </button>
                  {cards.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeCard(idx);
                      }}
                      className="text-red-500 hover:bg-red-50 p-0.5 rounded cursor-pointer"
                      aria-label="Remove card"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              <div className={`grid gap-2 ${doubleSide ? 'grid-cols-2' : 'grid-cols-1'}`}>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveCardIdx(idx);
                      setActiveStep('front');
                    }}
                    className={`w-full aspect-[85.6/54] rounded-lg border-2 overflow-hidden flex items-center justify-center cursor-pointer ${
                      safeCardIdx === idx && activeStep === 'front'
                        ? 'border-purple-600 bg-purple-50/40'
                        : 'border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950'
                    }`}
                  >
                    {card.front.croppedSrc ? (
                      <img src={card.front.croppedSrc} alt="Front" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[10px] font-bold text-purple-600">FRONT</span>
                    )}
                  </button>
                  <label onClick={(e) => e.stopPropagation()} className="block text-center text-[10px] font-medium text-purple-700 dark:text-purple-400 cursor-pointer hover:underline">
                    {card.front.rawSrc ? 'Change' : 'Upload'}
                    <input type="file" accept="image/*" onChange={(e) => void handleUploadSide(idx, 'front', e)} className="hidden" />
                  </label>
                </div>

                {doubleSide && (
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveCardIdx(idx);
                        setActiveStep('back');
                      }}
                      className={`w-full aspect-[85.6/54] rounded-lg border-2 overflow-hidden flex items-center justify-center cursor-pointer ${
                        safeCardIdx === idx && activeStep === 'back'
                          ? 'border-purple-600 bg-purple-50/40'
                          : 'border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950'
                      }`}
                    >
                      {card.back.croppedSrc ? (
                        <img src={card.back.croppedSrc} alt="Back" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-[10px] font-bold text-orange-500">BACK</span>
                      )}
                    </button>
                    <label onClick={(e) => e.stopPropagation()} className="block text-center text-[10px] font-medium text-purple-700 dark:text-purple-400 cursor-pointer hover:underline">
                      {card.back.rawSrc ? 'Change' : 'Upload'}
                      <input type="file" accept="image/*" onChange={(e) => void handleUploadSide(idx, 'back', e)} className="hidden" />
                    </label>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addAnotherCard}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-purple-700 dark:text-purple-300 border border-dashed border-purple-300 dark:border-purple-800 hover:bg-purple-50 dark:hover:bg-purple-950/30 rounded-xl cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add another card
        </button>

        {/* Crop Mode Selector */}
        <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
          <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setCropMode('perspective')}
              className={`flex-1 py-1 text-[10px] font-semibold rounded-md cursor-pointer ${
                cropMode === 'perspective' ? 'bg-white dark:bg-slate-900 shadow-xs text-purple-700 dark:text-purple-300' : 'text-slate-500'
              }`}
            >
              4-Corner Align
            </button>
            <button
              type="button"
              onClick={() => setCropMode('rect')}
              className={`flex-1 py-1 text-[10px] font-semibold rounded-md cursor-pointer ${
                cropMode === 'rect' ? 'bg-white dark:bg-slate-900 shadow-xs text-purple-700 dark:text-purple-300' : 'text-slate-500'
              }`}
            >
              Box Crop
            </button>
          </div>
          {cropMode === 'rect' && (
            <div className="flex gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button type="button" onClick={() => setLockRatio(true)} className={`flex-1 py-1 text-[10px] rounded-md cursor-pointer ${lockRatio ? 'bg-white dark:bg-slate-900 shadow-xs' : ''}`}>ID Size Lock</button>
              <button type="button" onClick={() => setLockRatio(false)} className={`flex-1 py-1 text-[10px] rounded-md cursor-pointer ${!lockRatio ? 'bg-white dark:bg-slate-900 shadow-xs' : ''}`}>Free Crop</button>
            </div>
          )}
        </div>
      </div>

      {/* CENTER: Live Dot-Grid A4 Preview Sheet OR 4-Corner Perspective Aligner */}
      <div className={`lg:col-span-6 print-area space-y-3 ${PANEL_CLASS}`}>
        <div className="no-print flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {([
              ['sheet', layout === 'grid-3x9' ? '3×9 Sheet (27)' : 'Live Sheet'],
              ['front', `Crop ${activeCard.label} F`],
              ['back', `Crop ${activeCard.label} B`],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveStep(id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  activeStep === id ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-[11px] font-mono text-slate-500">
            {paperSize === 'a4' ? 'A4 · 210 × 297 mm' : paperSize === 'pvc' ? `${sizeObj.wMm} × ${sizeObj.hMm} mm` : '4×6 · Photo'}
          </span>
        </div>

        {activeStep === 'sheet' ? (
          <>
            <div
              className="rounded-xl p-4 sm:p-6 flex flex-col items-center justify-center overflow-auto min-h-[540px] bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800"
              style={{
                backgroundImage: 'radial-gradient(rgba(100,116,139,0.22) 1px, transparent 1px)',
                backgroundSize: '18px 18px',
              }}
            >
              <div style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }} className="transition-transform">
                <canvas ref={canvasRef} className="max-w-full max-h-[580px] h-auto shadow-xl bg-white rounded-sm" />
              </div>
            </div>

            <div className="no-print flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1">
              <span>{statusMsg || 'Drop a photo or click Upload on the left to start'}</span>
              <div className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
                <button type="button" onClick={() => setZoom((z) => Math.max(60, z - 15))} className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded cursor-pointer" title="Zoom out">
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 font-mono font-semibold tabular-nums">{zoom}%</span>
                <button type="button" onClick={() => setZoom((z) => Math.min(180, z + 15))} className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded cursor-pointer" title="Zoom in">
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => setZoom(100)} className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded cursor-pointer" title="Fit">
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </>
        ) : currentSide.rawSrc ? (
          cropMode === 'perspective' ? (
            <PerspectiveCropper
              imageSrc={currentSide.rawSrc}
              quad={currentSide.quad}
              onChangeQuad={(next) => updateCurrentSide({ quad: next })}
              rotation={currentSide.rotation}
              onRotate={(deg) => updateCurrentSide({ rotation: deg })}
              brightness={brightness}
              contrast={effectiveContrast}
              grayscale={isGrayscale}
              hint={`${activeCard.label} ${activeStep === 'front' ? 'Front' : 'Back'}: Sirf wahi kona khiskega jo aap pakdenge — tirchhi ID bilkul seedhi ho jayegi.`}
              onApply={() => setActiveStep(activeStep === 'front' && doubleSide && activeCard.back.rawSrc ? 'back' : 'sheet')}
              applyLabel={activeStep === 'front' && doubleSide && activeCard.back.rawSrc ? 'Done · Crop Back' : 'Apply & Live Sheet'}
            />
          ) : (
            <InteractiveCropper
              imageSrc={currentSide.rawSrc}
              aspectRatio={lockRatio && toolMode !== 'custom' ? cardRatio : null}
              crop={currentSide.crop}
              onChangeCrop={(next) => updateCurrentSide({ crop: next })}
              rotation={currentSide.rotation}
              onRotate={(deg) => updateCurrentSide({ rotation: deg })}
              straighten={currentSide.straighten}
              onStraightenChange={(deg) => updateCurrentSide({ straighten: deg })}
              brightness={brightness}
              contrast={effectiveContrast}
              grayscale={isGrayscale}
              onApply={() => setActiveStep(activeStep === 'front' && doubleSide && activeCard.back.rawSrc ? 'back' : 'sheet')}
              applyLabel={activeStep === 'front' && doubleSide && activeCard.back.rawSrc ? 'Done · Crop Back' : 'Apply & Live Sheet'}
            />
          )
        ) : (
          <div className="min-h-[420px] border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl flex flex-col items-center justify-center gap-3 p-6 text-center bg-slate-50 dark:bg-slate-950">
            <Crop className="w-9 h-9 text-purple-600 opacity-80" />
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Upload {activeCard.label} · {activeStep === 'front' ? 'Front Side' : 'Back Side'}
            </p>
            <p className="text-xs text-slate-500 max-w-xs">
              4 independent corners (TL, TR, BR, BL) milenge — tirchhi ID ko seedha align karne ke liye.
            </p>
            <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-purple-700 hover:bg-purple-800 rounded-lg cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Choose {activeStep === 'front' ? 'Front' : 'Back'} Image</span>
              <input type="file" accept="image/*" onChange={(e) => void handleUploadSide(safeCardIdx, activeStep, e)} className="hidden" />
            </label>
          </div>
        )}
      </div>

      {/* RIGHT RAIL: Print Settings (Screenshot 1) */}
      <div className={`lg:col-span-3 space-y-3.5 no-print ${PANEL_CLASS}`}>
        <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Print settings</div>

        {/* Print On */}
        <div className="space-y-1">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Print on</div>
          <div className="grid grid-cols-3 gap-1">
            {([['a4', 'A4'], ['pvc', 'PVC card'], ['4x6', '4×6 photo']] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setPaperSize(id)}
                className={`py-1.5 text-[11px] font-semibold rounded-lg border cursor-pointer ${
                  paperSize === id ? 'border-purple-600 bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300' : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Card Size */}
        <div className="space-y-1">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Card size</div>
          <select
            value={cardSizeId}
            onChange={(e) => setCardSizeId(e.target.value as CardSizeId)}
            className="w-full px-2.5 py-2 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
          >
            {Object.entries(CARD_SIZES).map(([id, meta]) => (
              <option key={id} value={id}>{meta.label}</option>
            ))}
          </select>
        </div>

        {/* Copies + Fill Page */}
        {paperSize !== 'pvc' && (
          <div className="space-y-1">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Copies</div>
            <div className="flex items-center gap-2">
              <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                <button type="button" onClick={() => setCopies((c) => Math.max(1, c - 1))} className="px-2.5 py-1 text-sm hover:bg-slate-100 cursor-pointer">-</button>
                <span className="px-3 text-xs font-mono font-bold tabular-nums">{copies}</span>
                <button type="button" onClick={() => setCopies((c) => Math.min(maxCopiesForCurrentLayout, c + 1))} className="px-2.5 py-1 text-sm hover:bg-slate-100 cursor-pointer">+</button>
              </div>
              <button
                type="button"
                onClick={() => setCopies(maxCopiesForCurrentLayout)}
                className="flex-1 py-1.5 text-[11px] font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 rounded-lg cursor-pointer"
              >
                Fill page ({maxCopiesForCurrentLayout})
              </button>
            </div>
          </div>
        )}

        {/* Colour Presets */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Colour</span>
            <span className="text-[10px] font-semibold text-purple-700 dark:text-purple-400">{activePresetObj.label}</span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {COLOR_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyEnhancePreset(p.id)}
                className={`py-1.5 text-[11px] font-medium rounded-lg border cursor-pointer ${
                  enhanceMode === p.id ? 'border-purple-600 bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-300 font-semibold' : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Collapsible Adjust Drawer */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowAdjust((v) => !v)}
            className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50/70 dark:bg-slate-800/40 cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-purple-600" />
              Adjust
            </span>
            {showAdjust ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          {showAdjust && (
            <div className="p-3 space-y-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <div className="flex justify-between text-[10px] text-slate-500"><span>Brightness</span><span className="font-mono">{brightness}%</span></div>
                <input type="range" min="70" max="150" value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full accent-purple-600" />
              </div>
              <div>
                <div className="flex justify-between text-[10px] text-slate-500"><span>Contrast</span><span className="font-mono">{contrast}%</span></div>
                <input type="range" min="70" max="170" value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full accent-purple-600" />
              </div>
              <div>
                <div className="flex justify-between text-[10px] text-slate-500"><span>Sharpness</span><span className="font-mono">{sharpness}%</span></div>
                <input type="range" min="0" max="100" value={sharpness} onChange={(e) => setSharpness(Number(e.target.value))} className="w-full accent-purple-600" />
              </div>
            </div>
          )}
        </div>

        {/* Hide Aadhaar Number Toggle */}
        <label className="flex items-start justify-between gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer">
          <div>
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">Hide Aadhaar number</div>
            <div className="text-[10px] text-slate-500">Prints only the last 4 digits</div>
          </div>
          <input type="checkbox" checked={hideAadhaar} onChange={(e) => setHideAadhaar(e.target.checked)} className="w-4 h-4 mt-0.5 accent-purple-600" />
        </label>

        {/* Layout Selector (All 5 from Screenshot 1 + 3×9 Grid) */}
        {paperSize !== 'pvc' && (
          <div className="space-y-1.5">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Layout</div>
            <div className="grid grid-cols-2 gap-1.5">
              {([
                ['side-by-side', 'Side by side'],
                ['stacked', 'Front above back'],
                ['one-per-row', 'One per row'],
                ['compact', 'Compact'],
                ['album', 'Album · fold A4'],
                ['grid-3x9', '3 × 9 Grid (27)'],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setLayout(id);
                    if (id === 'grid-3x9' && copies < 27) setCopies(27);
                  }}
                  className={`py-1.5 px-1.5 text-[11px] font-medium rounded-lg border cursor-pointer ${
                    layout === id ? 'border-purple-600 bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-300 font-semibold' : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* More Settings Drawer */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowMoreSettings((v) => !v)}
            className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50/70 dark:bg-slate-800/40 cursor-pointer"
          >
            <span>More settings</span>
            <span className="text-[10px] font-semibold text-purple-700 dark:text-purple-400">
              {showMoreSettings ? 'Hide' : 'Show'}
            </span>
          </button>
          {showMoreSettings && (
            <div className="p-3 space-y-2.5 border-t border-slate-100 dark:border-slate-800 text-xs">
              <label className="flex items-center justify-between cursor-pointer">
                <span>Cut border lines</span>
                <input type="checkbox" checked={borderOn} onChange={(e) => setBorderOn(e.target.checked)} className="accent-purple-600" />
              </label>
              <div>
                <div className="flex justify-between text-[10px] text-slate-500"><span>Spacing</span><span className="font-mono">{spacingMm} mm</span></div>
                <input type="range" min="1" max="12" value={spacingMm} onChange={(e) => setSpacingMm(Number(e.target.value))} className="w-full accent-purple-600" />
              </div>
            </div>
          )}
        </div>

        {/* Bottom Print / Save / Share */}
        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={() => {
              setActiveStep('sheet');
              setTimeout(() => {
                window.print();
                onExport?.(`Printed ID card sheet (${layout})`);
              }, 140);
            }}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-white bg-purple-700 hover:bg-purple-800 rounded-xl cursor-pointer shadow-xs"
          >
            <Printer className="w-4 h-4" /> Print
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Download className="w-3.5 h-3.5" /> Save PNG
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Share2 className="w-3.5 h-3.5" /> Share
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// 3. Photo & Signature Resizer (Exact Pixels, Min/Max KB, DPI & Ctrl+V Paste)
export function PhotoResizerTool({ onExport }: ToolCallbackProps) {
  const [src, setSrc] = useState<string | null>(null);
  const [origKb, setOrigKb] = useState(0);
  const [itemKind, setItemKind] = useState<'photo' | 'signature' | 'thumb'>('photo');
  const [preset, setPreset] = useState('ssc-photo');
  const [targetW, setTargetW] = useState(275);
  const [targetH, setTargetH] = useState(354);
  const [minKb, setMinKb] = useState(20);
  const [maxKb, setMaxKb] = useState(50);
  const [dpi, setDpi] = useState(200);
  const [ratioLock, setRatioLock] = useState(true);
  const [zoom, setZoom] = useState(1.0);
  const [straighten, setStraighten] = useState(0);
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultKb, setResultKb] = useState(0);

  const presets: Record<string, { kind: 'photo' | 'signature' | 'thumb'; label: string; hint: string; w: number; h: number; minKb: number; maxKb: number; dpi: number }> = {
    'ssc-photo': { kind: 'photo', label: 'SSC · 275×354', hint: 'CGL · CHSL · MTS · GD', w: 275, h: 354, minKb: 20, maxKb: 50, dpi: 200 },
    'upsc-photo': { kind: 'photo', label: 'UPSC · 350×350', hint: 'IAS · NDA · CDS', w: 350, h: 350, minKb: 20, maxKb: 300, dpi: 200 },
    'ibps-photo': { kind: 'photo', label: 'IBPS / Bank · 200×230', hint: 'PO · Clerk · RRB', w: 200, h: 230, minKb: 20, maxKb: 50, dpi: 200 },
    'pan-photo': { kind: 'photo', label: 'PAN NSDL · 213×213', hint: '3.5 × 2.5 cm · 300 DPI', w: 213, h: 213, minKb: 10, maxKb: 30, dpi: 300 },
    'neet-photo': { kind: 'photo', label: 'NEET Passport · 413×531', hint: 'White background', w: 413, h: 531, minKb: 10, maxKb: 200, dpi: 300 },
    'ssc-sign': { kind: 'signature', label: 'SSC Sign · 140×60', hint: 'Black/blue ink on white', w: 140, h: 60, minKb: 10, maxKb: 20, dpi: 200 },
    'pan-sign': { kind: 'signature', label: 'PAN Sign · 400×200', hint: 'Clean white paper', w: 400, h: 200, minKb: 10, maxKb: 60, dpi: 200 },
    'ibps-thumb': { kind: 'thumb', label: 'IBPS Thumb · 240×240', hint: 'Left thumb impression', w: 240, h: 240, minKb: 20, maxKb: 50, dpi: 200 },
    custom: { kind: itemKind, label: 'Custom size', hint: 'Set exact px & KB', w: targetW, h: targetH, minKb, maxKb, dpi },
  };

  const applyPreset = (id: string) => {
    setPreset(id);
    if (id !== 'custom') {
      const p = presets[id];
      setItemKind(p.kind);
      setTargetW(p.w);
      setTargetH(p.h);
      setMinKb(p.minKb);
      setMaxKb(p.maxKb);
      setDpi(p.dpi);
    }
  };

  const switchKind = (kind: 'photo' | 'signature' | 'thumb') => {
    setItemKind(kind);
    if (kind === 'photo') applyPreset('ssc-photo');
    else if (kind === 'signature') applyPreset('ssc-sign');
    else applyPreset('ibps-thumb');
  };

  const loadImageFile = async (file: File) => {
    setOrigKb(Math.round((file.size / 1024) * 10) / 10);
    setSrc(await readFileAsDataUrl(file));
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await loadImageFile(file);
  };

  // Support Ctrl+V paste directly from clipboard
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const f = items[i].getAsFile();
          if (f) {
            void loadImageFile(f);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleProcess = async () => {
    if (!src) return;
    const img = await loadImage(src);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(20, targetW);
    canvas.height = Math.max(20, targetH);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((straighten * Math.PI) / 180);
    const b = Math.max(30, 100 + brightness);
    const c = Math.max(30, 100 + contrast);
    const extraSig = itemKind === 'signature' ? ' grayscale(100%) contrast(135%)' : '';
    ctx.filter = `brightness(${b}%) contrast(${c}%)${extraSig}`;

    const drawRatio = ratioLock ? Math.max(canvas.width / img.width, canvas.height / img.height) : 0;
    const dw = ratioLock ? img.width * drawRatio * zoom : canvas.width * zoom;
    const dh = ratioLock ? img.height * drawRatio * zoom : canvas.height * zoom;
    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();

    // Binary search quality to hit target maxKb
    let low = 0.08;
    let high = 0.98;
    let bestUrl = canvas.toDataURL('image/jpeg', 0.8);
    let bestSize = Math.round(((bestUrl.length * 3) / 4 / 1024) * 10) / 10;

    for (let i = 0; i < 8; i++) {
      const mid = (low + high) / 2;
      const url = canvas.toDataURL('image/jpeg', mid);
      const kb = Math.round(((url.length * 3) / 4 / 1024) * 10) / 10;
      if (kb <= maxKb) {
        bestUrl = url;
        bestSize = kb;
        low = mid;
      } else {
        high = mid;
        if (i === 0 || kb < bestSize) {
          bestUrl = url;
          bestSize = kb;
        }
      }
    }
    setResultUrl(bestUrl);
    setResultKb(bestSize);
  };

  useEffect(() => {
    if (src) void handleProcess();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, targetW, targetH, maxKb, itemKind, ratioLock, zoom, straighten, brightness, contrast]);

  const activeHint = presets[preset]?.hint || 'Custom exam format';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch min-h-[580px]">
      {/* Left Dot-Grid Dropzone / Live Editor Stage */}
      <div
        className="lg:col-span-9 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#f6f3fb] dark:bg-slate-950 flex items-center justify-center p-6 sm:p-10 relative overflow-hidden"
        style={{
          backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        {!src ? (
          <div className="bg-white dark:bg-slate-900 border-2 border-dashed border-violet-300 dark:border-violet-800 rounded-3xl p-8 sm:p-12 shadow-xl text-center max-w-md w-full space-y-4">
            <div className="flex items-center justify-center gap-3">
              <div className="w-12 h-14 rounded-lg bg-violet-100 border border-violet-200 flex items-center justify-center">
                <div className="w-6 h-6 rounded-full bg-violet-600/70" />
              </div>
              <div className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-indigo-700 font-serif italic text-lg">
                Sign
              </div>
            </div>
            <span className="inline-block px-3 py-1 rounded-full bg-orange-500 text-white text-xs font-bold shadow-xs">
              {minKb}–{maxKb} KB
            </span>
            <div className="space-y-1">
              <h2 className="text-xl font-black text-slate-900 dark:text-white">Drop a photo or signature</h2>
              <p className="text-xs text-slate-500">
                or tap to choose · JPG, PNG, WebP · <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border text-[10px] font-mono">Ctrl</kbd>+<kbd className="px-1.5 py-0.5 rounded bg-slate-100 border text-[10px] font-mono">V</kbd> to paste
              </p>
            </div>
            <label className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-bold shadow cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>Choose file</span>
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 pt-1">
              <span>✓ Exact px &amp; KB for SSC, Bank, NEET</span>
              <span>✓ Clean white signature paper</span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 w-full">
            <div className="bg-white p-4 rounded-2xl shadow-2xl border border-slate-200">
              {resultUrl && (
                <img
                  src={resultUrl}
                  alt="Resized result"
                  className="max-h-[400px] max-w-full object-contain border border-slate-200"
                />
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="px-3 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono">
                Original: {origKb} KB
              </span>
              <span className={`px-3 py-1 rounded-full border font-mono font-bold ${resultKb <= maxKb ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-amber-50 border-amber-300 text-amber-700'}`}>
                Output: {resultKb} KB · {targetW}×{targetH} px · {dpi} DPI
              </span>
              <label className="px-3 py-1 rounded-full bg-violet-700 text-white font-bold cursor-pointer hover:bg-violet-800">
                Change photo
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Right Settings Rail matching screenshot */}
      <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          {/* WHAT IS IT? */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">What is it?</div>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-[11px] font-bold">
              {([
                ['photo', 'Photo'],
                ['signature', 'Signature'],
                ['thumb', 'Thumb'],
              ] as const).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => switchKind(k)}
                  className={`py-1.5 rounded-lg cursor-pointer ${
                    itemKind === k ? 'bg-white dark:bg-slate-900 text-violet-700 shadow-xs' : 'text-slate-500'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* FORM PRESET */}
          <div className="space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Form</div>
            <select value={preset} onChange={(e) => applyPreset(e.target.value)} className={INPUT_CLASS}>
              {Object.entries(presets).map(([id, p]) => (
                <option key={id} value={id}>{p.label}</option>
              ))}
            </select>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="flex items-center justify-between gap-1 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg">
                <span className="text-[10px] text-slate-400">W</span>
                <input type="number" value={targetW} onChange={(e) => { setPreset('custom'); setTargetW(Math.max(20, Number(e.target.value))); }} className="w-14 text-right font-mono font-bold bg-transparent focus:outline-none" />
              </label>
              <label className="flex items-center justify-between gap-1 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg">
                <span className="text-[10px] text-slate-400">H</span>
                <input type="number" value={targetH} onChange={(e) => { setPreset('custom'); setTargetH(Math.max(20, Number(e.target.value))); }} className="w-14 text-right font-mono font-bold bg-transparent focus:outline-none" />
              </label>
              <label className="flex items-center justify-between gap-1 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg">
                <span className="text-[10px] text-slate-400">Min</span>
                <input type="number" value={minKb} onChange={(e) => { setPreset('custom'); setMinKb(Number(e.target.value)); }} className="w-12 text-right font-mono font-bold bg-transparent focus:outline-none" />
              </label>
              <label className="flex items-center justify-between gap-1 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg">
                <span className="text-[10px] text-slate-400">Max</span>
                <input type="number" value={maxKb} onChange={(e) => { setPreset('custom'); setMaxKb(Math.max(5, Number(e.target.value))); }} className="w-12 text-right font-mono font-bold bg-transparent focus:outline-none" />
              </label>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-500">
              <label className="flex items-center gap-1 px-2.5 py-1 border border-slate-200 dark:border-slate-700 rounded-lg">
                <span>DPI</span>
                <input type="number" value={dpi} onChange={(e) => setDpi(Number(e.target.value))} className="w-10 text-right font-mono font-bold bg-transparent focus:outline-none" />
              </label>
              <span className="leading-tight truncate">{activeHint}</span>
            </div>
          </div>

          {/* CROP */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Crop</span>
              <button type="button" onClick={() => { setZoom(1); setStraighten(0); setBrightness(0); setContrast(0); }} className="text-[10px] font-semibold text-violet-700 cursor-pointer">
                Reset
              </button>
            </div>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-semibold text-[11px]">Form ratio lock</span>
              <input type="checkbox" checked={ratioLock} onChange={(e) => setRatioLock(e.target.checked)} className="accent-violet-700 w-4 h-4" />
            </label>
            <label className="block space-y-0.5 text-[11px]">
              <div className="flex justify-between"><span>Zoom</span><span className="font-mono">{zoom.toFixed(1)}×</span></div>
              <input type="range" min={0.6} max={2.2} step={0.1} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full accent-violet-700" />
            </label>
            <label className="block space-y-0.5 text-[11px]">
              <div className="flex justify-between"><span>Straighten</span><span className="font-mono">{straighten}°</span></div>
              <input type="range" min={-15} max={15} step={1} value={straighten} onChange={(e) => setStraighten(Number(e.target.value))} className="w-full accent-violet-700" />
            </label>
          </div>

          {/* LIGHT */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Light</div>
            <label className="block space-y-0.5">
              <div className="flex justify-between"><span>Brightness</span><span className="font-mono">{brightness}</span></div>
              <input type="range" min={-40} max={50} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full accent-violet-700" />
            </label>
            <label className="block space-y-0.5">
              <div className="flex justify-between"><span>Contrast</span><span className="font-mono">{contrast}</span></div>
              <input type="range" min={-40} max={60} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full accent-violet-700" />
            </label>
          </div>
        </div>

        {/* Live Result Thumb + Orange Download JPG */}
        <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Result</div>
          <div className="flex items-center gap-3 p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
            <div className="w-12 h-12 rounded-lg bg-slate-200/70 overflow-hidden flex items-center justify-center shrink-0">
              {resultUrl ? <img src={resultUrl} alt="thumb" className="w-full h-full object-cover" /> : <ImageIcon className="w-4 h-4 text-slate-400" />}
            </div>
            <div className="text-[11px] min-w-0">
              <div className="font-bold font-mono text-slate-900 dark:text-white">{resultKb ? `${resultKb} KB` : '—'}</div>
              <div className="text-[10px] text-slate-500 truncate">{src ? `${targetW}×${targetH} px JPG` : 'Add a file to start'}</div>
            </div>
          </div>

          <button
            type="button"
            disabled={!resultUrl}
            onClick={() => {
              if (!resultUrl) return;
              downloadDataUrl(resultUrl, `toolmitra-${targetW}x${targetH}-${Math.round(resultKb)}kb.jpg`);
              onExport?.(`Resized image to ${targetW}×${targetH}px (${resultKb} KB)`);
            }}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 disabled:bg-orange-200 disabled:cursor-not-allowed shadow-xs cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download JPG</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// 4. Background Color Changer (Chroma / Corner-Sample Removal)
export function BgRemoverTool({ onExport }: ToolCallbackProps) {
  const [src, setSrc] = useState<string | null>(null);
  const [targetHex, setTargetHex] = useState('#ffffff');
  const [replaceColor, setReplaceColor] = useState<string>('transparent');
  const [tolerance, setTolerance] = useState(42);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const hexToRgb = (hex: string) => {
    const clean = hex.replace('#', '');
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  };

  useEffect(() => {
    let active = true;
    const process = async () => {
      if (!src || !canvasRef.current) return;
      const img = await loadImage(src);
      if (!active) return;
      const canvas = canvasRef.current;
      const maxDim = 900;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const px = data.data;
      const t = hexToRgb(targetHex);
      const rep = replaceColor === 'transparent' ? null : hexToRgb(replaceColor);

      for (let i = 0; i < px.length; i += 4) {
        const dist = Math.hypot(px[i] - t.r, px[i + 1] - t.g, px[i + 2] - t.b);
        if (dist <= tolerance) {
          if (rep) {
            px[i] = rep.r;
            px[i + 1] = rep.g;
            px[i + 2] = rep.b;
            px[i + 3] = 255;
          } else {
            px[i + 3] = 0;
          }
        } else if (dist <= tolerance + 16) {
          const factor = (dist - tolerance) / 16;
          if (rep) {
            px[i] = Math.round(px[i] * factor + rep.r * (1 - factor));
            px[i + 1] = Math.round(px[i + 1] * factor + rep.g * (1 - factor));
            px[i + 2] = Math.round(px[i + 2] * factor + rep.b * (1 - factor));
          } else {
            px[i + 3] = Math.round(px[i + 3] * factor);
          }
        }
      }
      ctx.putImageData(data, 0, 0);
    };
    void process();
    return () => {
      active = false;
    };
  }, [src, targetHex, replaceColor, tolerance]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    // Auto sample top-left pixel as background
    const img = await loadImage(url);
    const tmp = document.createElement('canvas');
    tmp.width = 40;
    tmp.height = 40;
    const tctx = tmp.getContext('2d');
    if (tctx) {
      tctx.drawImage(img, 0, 0, 40, 40);
      const p = tctx.getImageData(4, 4, 1, 1).data;
      const toHex = (n: number) => n.toString(16).padStart(2, '0');
      setTargetHex(`#${toHex(p[0])}${toHex(p[1])}${toHex(p[2])}`);
    }
    setSrc(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className={`lg:col-span-4 space-y-4 ${PANEL_CLASS}`}>
        <label className="flex items-center justify-center gap-2 px-4 py-6 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer hover:border-blue-600 text-sm text-slate-600 dark:text-slate-300">
          <Upload className="w-4 h-4" />
          <span>{src ? 'Change Photo' : 'Upload Portrait Photo'}</span>
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        </label>

        <div>
          <label className={LABEL_CLASS}>Detected Background Color</label>
          <div className="flex items-center gap-3">
            <input type="color" value={targetHex} onChange={(e) => setTargetHex(e.target.value)} className="w-10 h-9 rounded cursor-pointer" />
            <span className="font-mono text-xs text-slate-600 dark:text-slate-400">{targetHex}</span>
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Tolerance ({tolerance})</label>
          <input type="range" min="10" max="120" value={tolerance} onChange={(e) => setTolerance(Number(e.target.value))} className="w-full accent-blue-700" />
        </div>

        <div>
          <label className={LABEL_CLASS}>New Background</label>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'transparent', label: 'Transparent' },
              { id: '#ffffff', label: 'White' },
              { id: '#dbeafe', label: 'Light Blue' },
              { id: '#1d4ed8', label: 'Studio Blue' },
              { id: '#dc2626', label: 'Red' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setReplaceColor(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  replaceColor === opt.id
                    ? 'border-blue-700 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                    : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            disabled={!src}
            onClick={() => {
              if (!canvasRef.current) return;
              const isPng = replaceColor === 'transparent';
              downloadDataUrl(
                canvasRef.current.toDataURL(isPng ? 'image/png' : 'image/jpeg', 0.94),
                `toolmitra-bg.${isPng ? 'png' : 'jpg'}`
              );
              onExport?.(`Changed photo background (${replaceColor})`);
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download Image
          </button>
          <button
            type="button"
            onClick={() => {
              setTolerance(42);
              setReplaceColor('transparent');
            }}
            className="p-2.5 border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer"
            title="Reset settings"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className={`lg:col-span-8 flex items-center justify-center min-h-[380px] ${PANEL_CLASS}`}>
        {src ? (
          <div
            className="rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700"
            style={{
              backgroundImage:
                'linear-gradient(45deg,#e2e8f0 25%,transparent 25%),linear-gradient(-45deg,#e2e8f0 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#e2e8f0 75%),linear-gradient(-45deg,transparent 75%,#e2e8f0 75%)',
              backgroundSize: '20px 20px',
              backgroundPosition: '0 0,0 10px,10px -10px,-10px 0px',
            }}
          >
            <canvas ref={canvasRef} className="max-w-full max-h-[500px] h-auto block" />
          </div>
        ) : (
          <p className="text-sm text-slate-400">Upload a portrait on a plain background to remove or change its color.</p>
        )}
      </div>
    </div>
  );
}

// 5. Joint Photo Maker
export function JointPhotoTool({ onExport }: ToolCallbackProps) {
  const [leftSrc, setLeftSrc] = useState<string | null>(null);
  const [rightSrc, setRightSrc] = useState<string | null>(null);
  const [bg, setBg] = useState('#ffffff');
  const [border, setBorder] = useState(6);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let active = true;
    const draw = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = 900;
      canvas.height = 580;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const drawSlot = async (src: string | null, x: number, w: number, label: string) => {
        if (src) {
          const img = await loadImage(src);
          if (!active) return;
          const h = canvas.height - border * 2;
          const ratio = img.width / img.height;
          const boxRatio = w / h;
          let dw = w;
          let dh = h;
          if (ratio > boxRatio) {
            dh = h;
            dw = dh * ratio;
          } else {
            dw = w;
            dh = dw / ratio;
          }
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, border, w, h);
          ctx.clip();
          ctx.drawImage(img, x + (w - dw) / 2, border + (h - dh) / 2, dw, dh);
          ctx.restore();
        } else {
          ctx.fillStyle = '#f1f5f9';
          ctx.fillRect(x, border, w, canvas.height - border * 2);
          ctx.fillStyle = '#64748b';
          ctx.font = '600 20px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(label, x + w / 2, canvas.height / 2);
        }
      };

      const slotW = (canvas.width - border * 3) / 2;
      await drawSlot(leftSrc, border, slotW, 'Person 1');
      await drawSlot(rightSrc, border * 2 + slotW, slotW, 'Person 2');
    };
    void draw();
    return () => {
      active = false;
    };
  }, [leftSrc, rightSrc, bg, border]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className={`lg:col-span-4 space-y-4 ${PANEL_CLASS}`}>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col items-center gap-1.5 p-4 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer hover:border-blue-600 text-xs font-medium">
            <Upload className="w-4 h-4" />
            <span>{leftSrc ? 'Change Left' : 'Person 1'}</span>
            <input type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setLeftSrc(await readFileAsDataUrl(e.target.files[0]))} className="hidden" />
          </label>
          <label className="flex flex-col items-center gap-1.5 p-4 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer hover:border-blue-600 text-xs font-medium">
            <Upload className="w-4 h-4" />
            <span>{rightSrc ? 'Change Right' : 'Person 2'}</span>
            <input type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setRightSrc(await readFileAsDataUrl(e.target.files[0]))} className="hidden" />
          </label>
        </div>

        <div>
          <label className={LABEL_CLASS}>Frame Thickness ({border}px)</label>
          <input type="range" min="0" max="24" value={border} onChange={(e) => setBorder(Number(e.target.value))} className="w-full accent-blue-700" />
        </div>

        <div>
          <label className={LABEL_CLASS}>Frame Color</label>
          <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="w-10 h-9 rounded cursor-pointer" />
        </div>

        <button
          type="button"
          onClick={() => {
            if (!canvasRef.current) return;
            downloadDataUrl(canvasRef.current.toDataURL('image/jpeg', 0.95), 'toolmitra-joint-photo.jpg');
            onExport?.('Created joint portrait photo');
          }}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Download Joint Photo
        </button>
      </div>

      <div className={`lg:col-span-8 flex items-center justify-center ${PANEL_CLASS}`}>
        <canvas ref={canvasRef} className="max-w-full h-auto rounded shadow border border-slate-200 dark:border-slate-700" />
      </div>
    </div>
  );
}
