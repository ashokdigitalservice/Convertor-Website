import React, { useRef, useState } from 'react';
import { PDFDocument, rgb, degrees, StandardFonts } from 'pdf-lib';
import { Download, Upload, Trash2, ArrowUp, ArrowDown, PenLine, FileText, Image as ImageIcon } from 'lucide-react';
import { downloadBlob, readFileAsDataUrl } from './ToolShell';

interface ToolCallbackProps {
  onExport?: (summary: string) => void;
}

const INPUT_CLASS =
  'w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600';
const LABEL_CLASS = 'block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1';
const PANEL_CLASS = 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5';

// 1. Image to PDF Converter
export function ImageToPdfTool({ onExport }: ToolCallbackProps) {
  const [images, setImages] = useState<Array<{ id: string; name: string; dataUrl: string; type: string }>>([]);
  const [pageSize, setPageSize] = useState<'a4' | 'letter'>('a4');
  const [margin, setMargin] = useState(24);
  const [busy, setBusy] = useState(false);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const added = await Promise.all(
      files.map(async (f) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name: f.name,
        dataUrl: await readFileAsDataUrl(f),
        type: f.type,
      }))
    );
    setImages((prev) => [...prev, ...added]);
    e.target.value = '';
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const generatePdf = async () => {
    if (images.length === 0) return;
    setBusy(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const [pw, ph] = pageSize === 'a4' ? [595.28, 841.89] : [612, 792];

      for (const item of images) {
        const res = await fetch(item.dataUrl);
        const bytes = await res.arrayBuffer();
        const embedded =
          item.type === 'image/png' ? await pdfDoc.embedPng(bytes) : await pdfDoc.embedJpg(bytes);

        const page = pdfDoc.addPage([pw, ph]);
        const maxW = pw - margin * 2;
        const maxH = ph - margin * 2;
        const ratio = Math.min(maxW / embedded.width, maxH / embedded.height);
        const dw = embedded.width * ratio;
        const dh = embedded.height * ratio;
        page.drawImage(embedded, {
          x: (pw - dw) / 2,
          y: (ph - dh) / 2,
          width: dw,
          height: dh,
        });
      }

      const outBytes = await pdfDoc.save();
      downloadBlob(new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' }), 'toolmitra-images.pdf');
      onExport?.(`Converted ${images.length} images into ${pageSize.toUpperCase()} PDF`);
    } catch (err) {
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className={`lg:col-span-4 space-y-4 ${PANEL_CLASS}`}>
        <label className="flex flex-col items-center justify-center gap-2 px-4 py-8 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer hover:border-blue-600 text-sm text-slate-600 dark:text-slate-300">
          <Upload className="w-5 h-5" />
          <span>Select JPG or PNG Images</span>
          <input type="file" accept="image/jpeg,image/png" multiple onChange={handleFiles} className="hidden" />
        </label>

        <div>
          <label className={LABEL_CLASS}>Page Size</label>
          <select value={pageSize} onChange={(e) => setPageSize(e.target.value as 'a4' | 'letter')} className={INPUT_CLASS}>
            <option value="a4">A4 (210 × 297 mm)</option>
            <option value="letter">US Letter (8.5 × 11 in)</option>
          </select>
        </div>

        <div>
          <label className={LABEL_CLASS}>Page Margin ({margin} pt)</label>
          <input type="range" min="0" max="60" value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="w-full accent-blue-700" />
        </div>

        <button
          type="button"
          disabled={images.length === 0 || busy}
          onClick={generatePdf}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg cursor-pointer"
        >
          <Download className="w-4 h-4" />
          {busy ? 'Creating PDF...' : `Download PDF (${images.length} pages)`}
        </button>
      </div>

      <div className={`lg:col-span-8 ${PANEL_CLASS}`}>
        {images.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-slate-400 gap-2">
            <FileText className="w-8 h-8 opacity-50" />
            <p className="text-sm">Uploaded images will appear here. Reorder before downloading.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {images.map((item, idx) => (
              <div key={item.id} className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-slate-50 dark:bg-slate-950">
                <img src={item.dataUrl} alt={item.name} className="w-full h-36 object-cover" />
                <div className="p-2 flex items-center justify-between gap-1 text-xs">
                  <span className="truncate font-mono">#{idx + 1}</span>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => move(idx, -1)} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded cursor-pointer" aria-label="Move up"><ArrowUp className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => move(idx, 1)} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded cursor-pointer" aria-label="Move down"><ArrowDown className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => setImages((p) => p.filter((x) => x.id !== item.id))} className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-950 rounded cursor-pointer" aria-label="Remove"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// 2. PDF Merge, Split & Rotate Toolkit
export function PdfToolkitTool({ onExport }: ToolCallbackProps) {
  const [tab, setTab] = useState<'merge' | 'split' | 'rotate'>('merge');
  const [mergeFiles, setMergeFiles] = useState<File[]>([]);
  const [singleFile, setSingleFile] = useState<File | null>(null);
  const [singlePageCount, setSinglePageCount] = useState(0);
  const [pageRange, setPageRange] = useState('1-2');
  const [rotateDeg, setRotateDeg] = useState<90 | 180 | 270>(90);
  const [status, setStatus] = useState('');

  const handleSingleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSingleFile(file);
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer());
      setSinglePageCount(doc.getPageCount());
      setPageRange(`1-${Math.min(2, doc.getPageCount())}`);
      setStatus(`Loaded ${file.name} (${doc.getPageCount()} pages, ${(file.size / 1024).toFixed(1)} KB)`);
    } catch {
      setStatus('Could not read PDF (check if password-protected).');
    }
  };

  const runMerge = async () => {
    if (mergeFiles.length < 2) return;
    const out = await PDFDocument.create();
    for (const f of mergeFiles) {
      const doc = await PDFDocument.load(await f.arrayBuffer());
      const copied = await out.copyPages(doc, doc.getPageIndices());
      copied.forEach((p) => out.addPage(p));
    }
    const bytes = await out.save();
    downloadBlob(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }), 'toolmitra-merged.pdf');
    setStatus(`Merged ${mergeFiles.length} PDFs (${out.getPageCount()} pages, ${(bytes.length / 1024).toFixed(1)} KB)`);
    onExport?.(`Merged ${mergeFiles.length} PDF files`);
  };

  const parseRanges = (str: string, max: number): number[] => {
    const set = new Set<number>();
    str.split(',').forEach((part) => {
      const trimmed = part.trim();
      if (trimmed.includes('-')) {
        const [a, b] = trimmed.split('-').map(Number);
        for (let i = Math.max(1, a); i <= Math.min(max, b); i++) set.add(i - 1);
      } else {
        const n = Number(trimmed);
        if (n >= 1 && n <= max) set.add(n - 1);
      }
    });
    return Array.from(set).sort((a, b) => a - b);
  };

  const runSplit = async () => {
    if (!singleFile) return;
    const src = await PDFDocument.load(await singleFile.arrayBuffer());
    const indices = parseRanges(pageRange, src.getPageCount());
    if (indices.length === 0) {
      setStatus('Enter valid page numbers (e.g., 1-2, 4).');
      return;
    }
    const out = await PDFDocument.create();
    const copied = await out.copyPages(src, indices);
    copied.forEach((p) => out.addPage(p));
    const bytes = await out.save();
    downloadBlob(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }), 'toolmitra-extracted.pdf');
    setStatus(`Extracted ${indices.length} pages (${(bytes.length / 1024).toFixed(1)} KB)`);
    onExport?.(`Extracted pages ${pageRange} from PDF`);
  };

  const runRotate = async () => {
    if (!singleFile) return;
    const doc = await PDFDocument.load(await singleFile.arrayBuffer());
    doc.getPages().forEach((page) => {
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + rotateDeg) % 360));
    });
    doc.setTitle('Optimized via ToolMitra');
    const bytes = await doc.save({ useObjectStreams: true });
    downloadBlob(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }), 'toolmitra-rotated.pdf');
    setStatus(`Rotated all ${doc.getPageCount()} pages by ${rotateDeg}° (${(bytes.length / 1024).toFixed(1)} KB)`);
    onExport?.(`Rotated PDF by ${rotateDeg}°`);
  };

  return (
    <div className={`space-y-5 ${PANEL_CLASS}`}>
      <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg max-w-md">
        {([
          ['merge', 'Merge PDFs'],
          ['split', 'Split / Extract'],
          ['rotate', 'Rotate & Optimize'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => { setTab(id); setStatus(''); }}
            className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              tab === id ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'merge' && (
        <div className="space-y-4 max-w-xl">
          <label className="flex items-center justify-center gap-2 px-4 py-8 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer hover:border-blue-600 text-sm">
            <Upload className="w-4 h-4" />
            <span>Add PDF Files to Merge</span>
            <input type="file" accept="application/pdf" multiple onChange={(e) => { setMergeFiles((p) => [...p, ...Array.from(e.target.files || [])]); e.target.value = ''; }} className="hidden" />
          </label>
          {mergeFiles.length > 0 && (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
              {mergeFiles.map((f, i) => (
                <li key={`${f.name}-${i}`} className="flex items-center justify-between px-3 py-2 text-sm">
                  <span className="truncate">{i + 1}. {f.name}</span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-xs text-slate-500">{(f.size / 1024).toFixed(1)} KB</span>
                    <button type="button" onClick={() => setMergeFiles((p) => p.filter((_, idx) => idx !== i))} className="text-red-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <button type="button" disabled={mergeFiles.length < 2} onClick={runMerge} className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg cursor-pointer">
            <Download className="w-4 h-4" />
            Merge & Download PDF
          </button>
        </div>
      )}

      {(tab === 'split' || tab === 'rotate') && (
        <div className="space-y-4 max-w-xl">
          <label className="flex items-center justify-center gap-2 px-4 py-8 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer hover:border-blue-600 text-sm">
            <Upload className="w-4 h-4" />
            <span>{singleFile ? `${singleFile.name} (${singlePageCount} pages)` : 'Choose a PDF File'}</span>
            <input type="file" accept="application/pdf" onChange={handleSingleFile} className="hidden" />
          </label>
          {tab === 'split' ? (
            <div>
              <label className={LABEL_CLASS}>Pages to Extract (e.g., 1-2, 5)</label>
              <input type="text" value={pageRange} onChange={(e) => setPageRange(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
            </div>
          ) : (
            <div>
              <label className={LABEL_CLASS}>Rotation Angle</label>
              <select value={rotateDeg} onChange={(e) => setRotateDeg(Number(e.target.value) as 90 | 180 | 270)} className={INPUT_CLASS}>
                <option value={90}>90° Clockwise</option>
                <option value={180}>180° Flip</option>
                <option value={270}>90° Counter-Clockwise</option>
              </select>
            </div>
          )}
          <button
            type="button"
            disabled={!singleFile}
            onClick={tab === 'split' ? runSplit : runRotate}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {tab === 'split' ? 'Extract & Download PDF' : 'Rotate & Download PDF'}
          </button>
        </div>
      )}

      {status && <p className="text-sm text-emerald-700 dark:text-emerald-400 font-medium">{status}</p>}
    </div>
  );
}

// 3. PDF Sign & Watermark
export function PdfSignTool({ onExport }: ToolCallbackProps) {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [watermark, setWatermark] = useState('VERIFIED COPY');
  const [wmColor, setWmColor] = useState('#3b5998');
  const [wmOpacity, setWmOpacity] = useState(16);
  const [applyAll, setApplyAll] = useState(true);
  const [sigMode, setSigMode] = useState<'draw' | 'upload' | 'type'>('draw');
  const [typedSig, setTypedSig] = useState('');
  const [sigColor, setSigColor] = useState('#0f172a');
  const [sigUpload, setSigUpload] = useState<string | null>(null);
  const [logoUpload, setLogoUpload] = useState<string | null>(null);
  const [sigPosition, setSigPosition] = useState<'bottom-right' | 'bottom-left' | 'bottom-center'>('bottom-right');
  const [sigWidth, setSigWidth] = useState(150);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const padRef = useRef<HTMLCanvasElement | null>(null);

  const hexToRgbPdf = (hex: string) => {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.slice(0, 2) || '00', 16) / 255;
    const g = parseInt(clean.slice(2, 4) || '00', 16) / 255;
    const b = parseInt(clean.slice(4, 6) || '00', 16) / 255;
    return rgb(r, g, b);
  };

  const getPos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const ctx = padRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.strokeStyle = sigColor;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasSignature(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const ctx = padRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const clearPad = () => {
    const c = padRef.current;
    if (!c) return;
    c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
    setHasSignature(false);
  };

  const handleImageFile = async (kind: 'sig' | 'logo', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    if (kind === 'sig') setSigUpload(url);
    else setLogoUpload(url);
  };

  const embedAnyImage = async (pdfDoc: PDFDocument, dataUrl: string) => {
    const bytes = await (await fetch(dataUrl)).arrayBuffer();
    if (dataUrl.startsWith('data:image/jpeg') || dataUrl.startsWith('data:image/jpg')) {
      return pdfDoc.embedJpg(bytes);
    }
    return pdfDoc.embedPng(bytes);
  };

  const applyAndDownload = async () => {
    if (!pdfFile) return;
    const pdfDoc = await PDFDocument.load(await pdfFile.arrayBuffer());
    const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const pages = pdfDoc.getPages();
    const targetPages = applyAll ? pages : [pages[pages.length - 1]];

    let sigImage: Awaited<ReturnType<typeof pdfDoc.embedPng>> | null = null;
    if (sigMode === 'draw' && hasSignature && padRef.current) {
      sigImage = await embedAnyImage(pdfDoc, padRef.current.toDataURL('image/png'));
    } else if (sigMode === 'upload' && sigUpload) {
      sigImage = await embedAnyImage(pdfDoc, sigUpload);
    } else if (sigMode === 'type' && typedSig.trim()) {
      const c = document.createElement('canvas');
      c.width = 480;
      c.height = 140;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.font = 'italic 64px Georgia, serif';
        ctx.fillStyle = sigColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(typedSig.trim(), 240, 72);
        sigImage = await embedAnyImage(pdfDoc, c.toDataURL('image/png'));
      }
    }

    const logoImage = logoUpload ? await embedAnyImage(pdfDoc, logoUpload) : null;

    for (const p of targetPages) {
      const { width, height } = p.getSize();
      if (watermark.trim()) {
        p.drawText(watermark.trim().slice(0, 48), {
          x: width * 0.16,
          y: height * 0.45,
          size: 38,
          font,
          color: hexToRgbPdf(wmColor),
          opacity: Math.max(0.05, Math.min(0.8, wmOpacity / 100)),
          rotate: degrees(32),
        });
      }
      if (logoImage) {
        p.drawImage(logoImage, { x: 32, y: height - 88, width: 58, height: 58 });
      }
      if (sigImage) {
        const sigH = Math.round(sigWidth * 0.4);
        const x =
          sigPosition === 'bottom-left'
            ? 36
            : sigPosition === 'bottom-center'
            ? (width - sigWidth) / 2
            : width - sigWidth - 36;
        p.drawImage(sigImage, { x, y: 36, width: sigWidth, height: sigH });
      }
    }

    const out = await pdfDoc.save();
    downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), 'toolmitra-signed.pdf');
    onExport?.('Signed and watermarked PDF document');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className={`lg:col-span-5 space-y-4 ${PANEL_CLASS}`}>
        <label className="flex items-center justify-center gap-2 px-4 py-6 border-2 border-dashed border-violet-300 dark:border-slate-700 rounded-xl cursor-pointer hover:border-violet-600 text-sm font-medium bg-violet-50/30 dark:bg-slate-950">
          <Upload className="w-4 h-4 text-violet-700" />
          <span className="truncate">{pdfFile ? pdfFile.name : 'Upload PDF to Sign / Watermark'}</span>
          <input type="file" accept="application/pdf" onChange={(e) => setPdfFile(e.target.files?.[0] || null)} className="hidden" />
        </label>

        {/* Logo / Stamp Upload */}
        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold inline-flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-violet-600" /> Logo / Stamp (Optional)
            </span>
            {logoUpload && (
              <button type="button" onClick={() => setLogoUpload(null)} className="text-rose-500 text-xs cursor-pointer">Remove</button>
            )}
          </div>
          <label className="flex items-center justify-center gap-2 py-2 border border-dashed border-violet-300 rounded-lg text-xs font-semibold text-violet-700 cursor-pointer hover:bg-violet-50">
            <Upload className="w-3.5 h-3.5" /> {logoUpload ? 'Change Logo / Stamp' : 'Upload Logo / Stamp (PNG/JPG)'}
            <input type="file" accept="image/png,image/jpeg" onChange={(e) => void handleImageFile('logo', e)} className="hidden" />
          </label>
        </div>

        {/* Watermark Settings */}
        <div className="space-y-2">
          <label className={LABEL_CLASS}>Diagonal Watermark Text (Optional)</label>
          <div className="flex gap-2">
            <input type="text" value={watermark} onChange={(e) => setWatermark(e.target.value)} className={INPUT_CLASS} />
            <input type="color" value={wmColor} onChange={(e) => setWmColor(e.target.value)} className="w-10 h-10 rounded cursor-pointer shrink-0" title="Watermark Color" />
          </div>
          <div>
            <div className="flex justify-between text-[11px] text-slate-500"><span>Opacity</span><span className="font-mono">{wmOpacity}%</span></div>
            <input type="range" min={5} max={50} value={wmOpacity} onChange={(e) => setWmOpacity(Number(e.target.value))} className="w-full accent-violet-600" />
          </div>
        </div>

        {/* Placement & Size */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={LABEL_CLASS}>Signature Position</label>
            <select value={sigPosition} onChange={(e) => setSigPosition(e.target.value as typeof sigPosition)} className={INPUT_CLASS}>
              <option value="bottom-right">Bottom Right</option>
              <option value="bottom-center">Bottom Center</option>
              <option value="bottom-left">Bottom Left</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Sign Size ({sigWidth}px)</label>
            <input type="range" min={80} max={240} value={sigWidth} onChange={(e) => setSigWidth(Number(e.target.value))} className="w-full accent-violet-600 mt-2" />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
          <input type="checkbox" checked={applyAll} onChange={(e) => setApplyAll(e.target.checked)} className="accent-violet-700" />
          Apply to all pages (otherwise last page only)
        </label>

        <button
          type="button"
          disabled={!pdfFile}
          onClick={applyAndDownload}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-[#7c3aed] to-[#4f46e5] disabled:opacity-50 rounded-xl cursor-pointer shadow-xs"
        >
          <Download className="w-4 h-4" />
          Download Signed PDF
        </button>
      </div>

      {/* Right Signature Studio Panel: Draw / Upload / Type */}
      <div className={`lg:col-span-7 space-y-4 ${PANEL_CLASS}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            {([
              ['draw', 'Draw'],
              ['upload', 'Upload Image'],
              ['type', 'Type Name'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSigMode(id)}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${sigMode === id ? 'bg-white dark:bg-slate-900 text-violet-700 shadow-xs' : 'text-slate-600 dark:text-slate-400'}`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-500">Ink:</span>
            {['#0f172a', '#1d4ed8', '#6d28d9', '#dc2626'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSigColor(c)}
                className={`w-5 h-5 rounded-full border-2 cursor-pointer ${sigColor === c ? 'border-amber-400 scale-110' : 'border-white shadow-xs'}`}
                style={{ backgroundColor: c }}
              />
            ))}
            <input type="color" value={sigColor} onChange={(e) => setSigColor(e.target.value)} className="w-6 h-6 rounded cursor-pointer" />
          </div>
        </div>

        {sigMode === 'draw' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <PenLine className="w-4 h-4 text-violet-700" /> Draw your signature below
              </span>
              <button type="button" onClick={clearPad} className="text-xs text-rose-600 hover:underline cursor-pointer">Clear Pad</button>
            </div>
            <canvas
              ref={padRef}
              width={520}
              height={200}
              onMouseDown={startDraw}
              onMouseMove={draw}
              onMouseUp={() => setIsDrawing(false)}
              onMouseLeave={() => setIsDrawing(false)}
              className="w-full h-[200px] bg-white border-2 border-dashed border-slate-300 rounded-xl cursor-crosshair"
            />
          </div>
        )}

        {sigMode === 'upload' && (
          <div className="space-y-3">
            <label className="flex flex-col items-center justify-center gap-2 h-[180px] border-2 border-dashed border-violet-300 rounded-xl cursor-pointer hover:bg-violet-50/40 bg-white">
              {sigUpload ? (
                <img src={sigUpload} alt="Uploaded signature" className="max-h-32 object-contain" />
              ) : (
                <>
                  <Upload className="w-7 h-7 text-violet-600" />
                  <span className="text-xs font-bold text-slate-700">Click to upload signature image (PNG / JPG)</span>
                  <span className="text-[11px] text-slate-400">Transparent PNG works best</span>
                </>
              )}
              <input type="file" accept="image/png,image/jpeg" onChange={(e) => void handleImageFile('sig', e)} className="hidden" />
            </label>
            {sigUpload && (
              <button type="button" onClick={() => setSigUpload(null)} className="text-xs text-rose-600 hover:underline cursor-pointer">
                Remove uploaded signature
              </button>
            )}
          </div>
        )}

        {sigMode === 'type' && (
          <div className="space-y-3">
            <input
              type="text"
              value={typedSig}
              onChange={(e) => setTypedSig(e.target.value)}
              placeholder="Type your name for stylish signature..."
              className={INPUT_CLASS}
            />
            <div className="h-[140px] bg-white border-2 border-dashed border-slate-300 rounded-xl flex items-center justify-center px-4">
              <span className="text-4xl italic font-serif" style={{ color: sigColor }}>
                {typedSig || 'Your Signature'}
              </span>
            </div>
          </div>
        )}

        <p className="text-xs text-slate-500">
          Your signature, logo stamp, and watermark are stamped onto the PDF 100% locally in your browser.
        </p>
      </div>
    </div>
  );
}
