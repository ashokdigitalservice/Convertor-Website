import React, { useMemo, useState } from 'react';
import {
  Sliders,
  Type,
  Crop,
  Sparkles,
  PlusSquare,
  Upload,
  Download,
  RotateCcw,
  Eye,
  Trash2,
} from 'lucide-react';
import { downloadDataUrl, loadImage, readFileAsDataUrl } from './ToolShell';

interface PhotoEditorStudioProps {
  onExport?: (summary: string) => void;
}

type EditorTab = 'adjust' | 'text' | 'crop' | 'enhance' | 'add';

interface LookPreset {
  id: string;
  label: string;
  brightness: number;
  contrast: number;
  saturate: number;
  sepia: number;
  grayscale: number;
  hue: number;
}

const LOOK_PRESETS: LookPreset[] = [
  { id: 'normal', label: 'Normal', brightness: 100, contrast: 100, saturate: 100, sepia: 0, grayscale: 0, hue: 0 },
  { id: 'bright', label: 'Bright', brightness: 122, contrast: 106, saturate: 108, sepia: 0, grayscale: 0, hue: 0 },
  { id: 'vivid', label: 'Vivid', brightness: 106, contrast: 118, saturate: 138, sepia: 0, grayscale: 0, hue: 0 },
  { id: 'warm', label: 'Warm', brightness: 108, contrast: 104, saturate: 115, sepia: 28, grayscale: 0, hue: 0 },
  { id: 'cool', label: 'Cool', brightness: 106, contrast: 108, saturate: 95, sepia: 0, grayscale: 0, hue: -12 },
  { id: 'soft', label: 'Soft', brightness: 112, contrast: 88, saturate: 90, sepia: 8, grayscale: 0, hue: 0 },
  { id: 'bw', label: 'B & W', brightness: 106, contrast: 120, saturate: 0, sepia: 0, grayscale: 100, hue: 0 },
  { id: 'old', label: 'Old', brightness: 104, contrast: 96, saturate: 78, sepia: 62, grayscale: 0, hue: 0 },
  { id: 'film', label: 'Film', brightness: 102, contrast: 112, saturate: 88, sepia: 18, grayscale: 0, hue: 6 },
];

export function PhotoEditorStudio({ onExport }: PhotoEditorStudioProps) {
  const [src, setSrc] = useState<string | null>(null);
  const [fileDims, setFileDims] = useState<{ w: number; h: number } | null>(null);
  const [tab, setTab] = useState<EditorTab>('adjust');
  const [lookId, setLookId] = useState('normal');
  const [comparing, setComparing] = useState(false);

  // Sliders matching screenshot
  const [brightness, setBrightness] = useState(0); // -50..50
  const [contrast, setContrast] = useState(0); // -50..50
  const [shadows, setShadows] = useState(0); // -50..50
  const [saturation, setSaturation] = useState(0); // -50..50
  const [warmth, setWarmth] = useState(0); // 0..60
  const [grayscale, setGrayscale] = useState(0); // 0..100
  const [sharpness, setSharpness] = useState(0); // 0..50

  // Crop / frame
  const [cropAspect, setCropAspect] = useState<'orig' | '1/1' | '3/4' | '4/5' | '16/9'>('orig');
  const [frameStyle, setFrameStyle] = useState<'none' | 'white' | 'gold' | 'black'>('none');
  const [radius, setRadius] = useState(0);

  // Text stamp
  const [stampText, setStampText] = useState('');
  const [stampColor, setStampColor] = useState('#ffffff');
  const [stampSize, setStampSize] = useState(26);
  const [stampY, setStampY] = useState(86);

  const handleUpload = async (file: File) => {
    const dataUrl = await readFileAsDataUrl(file);
    const img = await loadImage(dataUrl);
    setSrc(dataUrl);
    setFileDims({ w: img.width, h: img.height });
    resetAll();
  };

  const resetAll = () => {
    setLookId('normal');
    setBrightness(0);
    setContrast(0);
    setShadows(0);
    setSaturation(0);
    setWarmth(0);
    setGrayscale(0);
    setSharpness(0);
    setCropAspect('orig');
    setFrameStyle('none');
    setRadius(0);
  };

  const applyLook = (preset: LookPreset) => {
    setLookId(preset.id);
    setBrightness(preset.brightness - 100);
    setContrast(preset.contrast - 100);
    setSaturation(preset.saturate - 100);
    setWarmth(preset.sepia);
    setGrayscale(preset.grayscale);
  };

  const autoFix = () => {
    setLookId('bright');
    setBrightness(18);
    setContrast(12);
    setShadows(16);
    setSaturation(10);
    setWarmth(4);
    setGrayscale(0);
  };

  const filterCss = useMemo(() => {
    if (comparing) return 'none';
    const b = Math.max(20, 100 + brightness + Math.round(shadows * 0.45));
    const c = Math.max(30, 100 + contrast + Math.round(sharpness * 0.35));
    const s = Math.max(0, 100 + saturation);
    return `brightness(${b}%) contrast(${c}%) saturate(${s}%) sepia(${warmth}%) grayscale(${grayscale}%)`;
  }, [comparing, brightness, contrast, shadows, saturation, warmth, grayscale, sharpness]);

  const handleSave = async () => {
    if (!src) return;
    const img = await loadImage(src);
    let sx = 0;
    let sy = 0;
    let sw = img.width;
    let sh = img.height;

    if (cropAspect !== 'orig') {
      const [rw, rh] = cropAspect.split('/').map(Number);
      const target = rw / rh;
      const cur = img.width / img.height;
      if (cur > target) {
        sw = Math.round(img.height * target);
        sx = Math.round((img.width - sw) / 2);
      } else {
        sh = Math.round(img.width / target);
        sy = Math.round((img.height - sh) / 2);
      }
    }

    const pad = frameStyle === 'none' ? 0 : Math.round(Math.min(sw, sh) * 0.045);
    const canvas = document.createElement('canvas');
    canvas.width = sw + pad * 2;
    canvas.height = sh + pad * 2;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (pad > 0) {
      ctx.fillStyle = frameStyle === 'white' ? '#ffffff' : frameStyle === 'gold' ? '#d4af37' : '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    const b = Math.max(20, 100 + brightness + Math.round(shadows * 0.45));
    const c = Math.max(30, 100 + contrast + Math.round(sharpness * 0.35));
    const s = Math.max(0, 100 + saturation);
    ctx.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%) sepia(${warmth}%) grayscale(${grayscale}%)`;
    ctx.drawImage(img, sx, sy, sw, sh, pad, pad, sw, sh);
    ctx.filter = 'none';

    if (stampText.trim()) {
      const px = Math.round((stampSize / 480) * sw);
      ctx.font = `700 ${px}px system-ui, sans-serif`;
      ctx.fillStyle = stampColor;
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 8;
      ctx.fillText(stampText.trim(), canvas.width / 2, pad + (stampY / 100) * sh);
    }

    downloadDataUrl(canvas.toDataURL('image/jpeg', 0.94), 'edited-photo.jpg');
    onExport?.(`Edited and saved photo (${lookId})`);
  };

  const frameClass =
    frameStyle === 'white'
      ? 'p-4 bg-white shadow-xl'
      : frameStyle === 'gold'
      ? 'p-3 bg-gradient-to-br from-[#e6c576] to-[#9a7128] shadow-xl'
      : frameStyle === 'black'
      ? 'p-3 bg-slate-900 shadow-xl'
      : '';

  return (
    <div className="space-y-3">
      {/* Top Bar matching screenshot */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-bold text-slate-900 dark:text-white">Photo Editor</span>
          {fileDims && <span className="font-mono text-slate-400">{fileDims.w} × {fileDims.h} px</span>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!src}
            onPointerDown={() => setComparing(true)}
            onPointerUp={() => setComparing(false)}
            onPointerLeave={() => setComparing(false)}
            onClick={() => setComparing((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border rounded-xl cursor-pointer disabled:opacity-40 ${
              comparing ? 'border-violet-600 bg-violet-50 text-violet-700' : 'border-slate-200 dark:border-slate-700'
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> {comparing ? 'Showing Original' : 'Compare'}
          </button>

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Open
            <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && void handleUpload(e.target.files[0])} className="hidden" />
          </label>

          <button
            type="button"
            disabled={!src}
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs sm:text-sm font-bold text-white bg-violet-700 hover:bg-violet-800 rounded-xl shadow-xs cursor-pointer disabled:opacity-40"
          >
            <Download className="w-4 h-4" /> Save
          </button>
        </div>
      </div>

      {/* Main Editor Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch min-h-[600px]">
        {/* Left Vertical Rail + Controls */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex">
          <div className="w-[66px] bg-slate-50 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col items-center py-3 gap-2 shrink-0">
            {([
              ['adjust', 'Adjust', Sliders],
              ['text', 'Text', Type],
              ['crop', 'Crop', Crop],
              ['enhance', 'Enhance', Sparkles],
              ['add', 'Frame', PlusSquare],
            ] as const).map(([id, label, Icon]) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`w-13 py-2 rounded-xl flex flex-col items-center gap-1 text-[10px] font-semibold cursor-pointer ${
                    active ? 'bg-violet-700 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {tab === 'adjust' && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">Adjust</span>
                  <button type="button" onClick={resetAll} className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-violet-700 cursor-pointer">
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                </div>

                <button
                  type="button"
                  onClick={autoFix}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#6d28d9] to-[#4f46e5] hover:from-[#5b21b6] hover:to-[#4338ca] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" /> Auto fix
                </button>

                {/* 9 Live Look Thumbnails */}
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Looks</div>
                  <div className="grid grid-cols-3 gap-2">
                    {LOOK_PRESETS.map((p) => {
                      const active = lookId === p.id;
                      const css = `brightness(${p.brightness}%) contrast(${p.contrast}%) saturate(${p.saturate}%) sepia(${p.sepia}%) grayscale(${p.grayscale}%)`;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => applyLook(p)}
                          className="text-center cursor-pointer"
                        >
                          <div className={`aspect-4/3 rounded-lg overflow-hidden border-2 bg-slate-100 ${active ? 'border-violet-600 ring-2 ring-violet-200' : 'border-transparent'}`}>
                            {src ? (
                              <img src={src} alt={p.label} className="w-full h-full object-cover" style={{ filter: css }} />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-amber-200 via-rose-200 to-sky-200" style={{ filter: css }} />
                            )}
                          </div>
                          <div className={`text-[10px] font-semibold mt-0.5 ${active ? 'text-violet-700' : 'text-slate-500'}`}>{p.label}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Light, Colour & Detail Sliders */}
                <div className="space-y-2.5 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="font-bold text-slate-700 dark:text-slate-300">Light</div>
                  <label className="block space-y-0.5">
                    <div className="flex justify-between text-[11px]"><span>Brightness</span><span className="font-mono">{brightness}</span></div>
                    <input type="range" min={-50} max={50} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full accent-violet-700" />
                  </label>
                  <label className="block space-y-0.5">
                    <div className="flex justify-between text-[11px]"><span>Contrast</span><span className="font-mono">{contrast}</span></div>
                    <input type="range" min={-50} max={50} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full accent-violet-700" />
                  </label>
                  <label className="block space-y-0.5">
                    <div className="flex justify-between text-[11px]"><span>Dark parts</span><span className="font-mono">{shadows}</span></div>
                    <input type="range" min={-50} max={50} value={shadows} onChange={(e) => setShadows(Number(e.target.value))} className="w-full accent-violet-700" />
                  </label>

                  <div className="font-bold text-slate-700 dark:text-slate-300 pt-1">Colour</div>
                  <label className="block space-y-0.5">
                    <div className="flex justify-between text-[11px]"><span>Colour</span><span className="font-mono">{saturation}</span></div>
                    <input type="range" min={-100} max={80} value={saturation} onChange={(e) => setSaturation(Number(e.target.value))} className="w-full accent-violet-700" />
                  </label>
                  <label className="block space-y-0.5">
                    <div className="flex justify-between text-[11px]"><span>Warmth</span><span className="font-mono">{warmth}</span></div>
                    <input type="range" min={0} max={80} value={warmth} onChange={(e) => setWarmth(Number(e.target.value))} className="w-full accent-violet-700" />
                  </label>

                  <div className="font-bold text-slate-700 dark:text-slate-300 pt-1">Detail</div>
                  <label className="block space-y-0.5">
                    <div className="flex justify-between text-[11px]"><span>Sharpness</span><span className="font-mono">{sharpness}</span></div>
                    <input type="range" min={0} max={50} value={sharpness} onChange={(e) => setSharpness(Number(e.target.value))} className="w-full accent-violet-700" />
                  </label>
                </div>
              </>
            )}

            {tab === 'text' && (
              <div className="space-y-3">
                <div className="text-sm font-bold">Add Text on Photo</div>
                <input value={stampText} onChange={(e) => setStampText(e.target.value)} placeholder="e.g. Name & Date (12/2026)" className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white dark:bg-slate-950" />
                <div className="flex items-center gap-2 text-xs">
                  <input type="color" value={stampColor} onChange={(e) => setStampColor(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
                  <label className="flex-1">Size ({stampSize}px) <input type="range" min={14} max={48} value={stampSize} onChange={(e) => setStampSize(Number(e.target.value))} className="w-full accent-violet-700" /></label>
                </div>
                <label className="block text-xs">Vertical Position ({stampY}%) <input type="range" min={10} max={92} value={stampY} onChange={(e) => setStampY(Number(e.target.value))} className="w-full accent-violet-700" /></label>
                {stampText && (
                  <button type="button" onClick={() => setStampText('')} className="inline-flex items-center gap-1 text-xs text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /> Clear text</button>
                )}
              </div>
            )}

            {tab === 'crop' && (
              <div className="space-y-3">
                <div className="text-sm font-bold">Crop Ratio</div>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    ['orig', 'Original'],
                    ['1/1', 'Square 1:1'],
                    ['3/4', 'Portrait 3:4'],
                    ['4/5', 'Post 4:5'],
                    ['16/9', 'Wide 16:9'],
                  ] as const).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setCropAspect(val)}
                      className={`py-2.5 text-xs font-bold rounded-xl border cursor-pointer ${
                        cropAspect === val ? 'bg-violet-700 text-white border-violet-700' : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tab === 'enhance' && (
              <div className="space-y-2.5">
                <div className="text-sm font-bold">One-Click Enhance</div>
                <button type="button" onClick={autoFix} className="w-full p-3 text-left rounded-xl border border-slate-200 hover:border-violet-500 cursor-pointer">
                  <div className="text-xs font-bold text-violet-700">Studio Portrait Bright</div>
                  <div className="text-[11px] text-slate-500">Clean skin tones and balanced light for passport &amp; ID prints.</div>
                </button>
                <button
                  type="button"
                  onClick={() => { setBrightness(28); setContrast(38); setSaturation(-100); setGrayscale(100); setSharpness(25); }}
                  className="w-full p-3 text-left rounded-xl border border-slate-200 hover:border-violet-500 cursor-pointer"
                >
                  <div className="text-xs font-bold text-slate-800 dark:text-white">Crisp Document Scan</div>
                  <div className="text-[11px] text-slate-500">Whitens paper background and sharpens dark printed ink.</div>
                </button>
                <button
                  type="button"
                  onClick={() => { setBrightness(12); setContrast(10); setSaturation(24); setWarmth(18); setGrayscale(0); }}
                  className="w-full p-3 text-left rounded-xl border border-slate-200 hover:border-violet-500 cursor-pointer"
                >
                  <div className="text-xs font-bold text-amber-700">Warm Golden Glow</div>
                  <div className="text-[11px] text-slate-500">Ideal for festive portraits and wedding card photos.</div>
                </button>
              </div>
            )}

            {tab === 'add' && (
              <div className="space-y-3">
                <div className="text-sm font-bold">Frames &amp; Corners</div>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    ['none', 'No Frame'],
                    ['white', 'White Border'],
                    ['gold', 'Gold Foil'],
                    ['black', 'Classic Black'],
                  ] as const).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setFrameStyle(val)}
                      className={`py-2.5 text-xs font-bold rounded-xl border cursor-pointer ${
                        frameStyle === val ? 'bg-violet-700 text-white border-violet-700' : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <label className="block text-xs pt-2">
                  Corner Roundness ({radius}px)
                  <input type="range" min={0} max={48} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full accent-violet-700 mt-1" />
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Center Canvas Preview */}
        <div className="lg:col-span-8 bg-[#efedf5] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex items-center justify-center min-h-[560px]">
          {!src ? (
            <label className="flex flex-col items-center justify-center gap-3 p-12 border-2 border-dashed border-violet-300 dark:border-violet-800 bg-white dark:bg-slate-900 rounded-3xl cursor-pointer hover:border-violet-600 shadow-sm max-w-md w-full text-center">
              <div className="w-14 h-14 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center">
                <Upload className="w-7 h-7" />
              </div>
              <div className="text-lg font-black text-slate-900 dark:text-white">Open a photo to edit</div>
              <p className="text-xs text-slate-500">JPG, PNG, WebP · Edited 100% privately in your browser</p>
              <span className="mt-1 px-5 py-2.5 bg-violet-700 text-white text-xs font-bold rounded-xl">Choose Photo</span>
              <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && void handleUpload(e.target.files[0])} className="hidden" />
            </label>
          ) : (
            <div className={`relative transition-all ${frameClass}`}>
              <div
                className="relative overflow-hidden shadow-2xl bg-white"
                style={{
                  borderRadius: `${radius}px`,
                  aspectRatio: cropAspect === 'orig' ? undefined : cropAspect.replace('/', ' / '),
                }}
              >
                <img
                  src={src}
                  alt="Preview"
                  className="max-h-[520px] max-w-full object-cover block"
                  style={{ filter: filterCss }}
                />
                {stampText.trim() && (
                  <div
                    className="absolute left-1/2 -translate-x-1/2 font-bold whitespace-nowrap pointer-events-none drop-shadow-md"
                    style={{ top: `${stampY}%`, transform: 'translate(-50%, -50%)', color: stampColor, fontSize: `${stampSize}px` }}
                  >
                    {stampText}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
