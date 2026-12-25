import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Download,
  Printer,
  Plus,
  Trash2,
  Maximize2,
  Check,
  Copy,
  X,
  Upload,
  Image as ImageIcon,
  PenTool,
  Share2,
  QrCode,
  Palette,
} from 'lucide-react';
import { downloadDataUrl, readFileAsDataUrl } from './ToolShell';
import { SITE_CONFIG } from '../../config/siteConfig';
import type { SaveableToolProps } from './CardResumeTools';

const INPUT_CLASS =
  'w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600';
const LABEL_CLASS = 'block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1';
const PANEL_CLASS = 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5';

// 1. UPI Payment QR Standee Studio (Quick Bill + Live Tally + Themes)
const UPI_THEMES = [
  { id: 'purple', name: 'Purple', bg: '#6d4ce6', bgEnd: '#4f35c2', text: '#6d4ce6' },
  { id: 'orange', name: 'Orange', bg: '#ea580c', bgEnd: '#c2410c', text: '#c2410c' },
  { id: 'green', name: 'Green', bg: '#15803d', bgEnd: '#166534', text: '#15803d' },
  { id: 'blue', name: 'Blue', bg: '#1d4ed8', bgEnd: '#1e3a8a', text: '#1d4ed8' },
  { id: 'navy', name: 'Navy', bg: '#0f172a', bgEnd: '#1e293b', text: '#0f172a' },
];

const QUICK_RATES = [
  { label: 'Xerox', price: 2 },
  { label: 'Print B/W', price: 5 },
  { label: 'Colour print', price: 10 },
  { label: 'Lamination', price: 20 },
  { label: 'Online form', price: 50 },
  { label: 'Photo sheet', price: 60 },
];

interface PaymentEntry {
  id: string;
  amount: number;
  note: string;
  time: string;
}

export function UpiQrTool({ defaultShopName, onExport }: { defaultShopName?: string; onExport?: (s: string) => void }) {
  const [upiId, setUpiId] = useState(() => {
    try {
      return localStorage.getItem('justmitra-upi-id') || '';
    } catch {
      return '';
    }
  });
  const [shopName, setShopName] = useState(defaultShopName || 'Your shop name');
  const [amount, setAmount] = useState<number>(0);
  const [lockAmount, setLockAmount] = useState(true);
  const [note, setNote] = useState('');
  const [themeId, setThemeId] = useState('purple');
  const [lang, setLang] = useState<'en' | 'hi' | 'both'>('en');
  const [printSize, setPrintSize] = useState<'slip' | 'a5' | 'a4'>('a5');
  const [qrUrl, setQrUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [todayLog, setTodayLog] = useState<PaymentEntry[]>(() => {
    try {
      const raw = localStorage.getItem(`justmitra-upi-log-${new Date().toISOString().slice(0, 10)}`);
      return raw ? (JSON.parse(raw) as PaymentEntry[]) : [];
    } catch {
      return [];
    }
  });

  const theme = UPI_THEMES.find((t) => t.id === themeId) || UPI_THEMES[0];
  const validUpi = upiId.trim().includes('@');
  const todayTotal = todayLog.reduce((sum, p) => sum + p.amount, 0);

  useEffect(() => {
    try {
      if (upiId.trim()) localStorage.setItem('justmitra-upi-id', upiId.trim());
    } catch {
      // ignore storage errors
    }
  }, [upiId]);

  useEffect(() => {
    try {
      localStorage.setItem(`justmitra-upi-log-${new Date().toISOString().slice(0, 10)}`, JSON.stringify(todayLog));
    } catch {
      // ignore storage errors
    }
  }, [todayLog]);

  const upiUri = useMemo(() => {
    if (!validUpi) return '';
    const params = new URLSearchParams({ pa: upiId.trim(), pn: shopName.trim() || 'Shop', cu: 'INR' });
    if (lockAmount && amount > 0) params.set('am', amount.toFixed(2));
    if (note.trim()) params.set('tn', note.trim());
    return `upi://pay?${params.toString()}`;
  }, [upiId, shopName, amount, lockAmount, note, validUpi]);

  useEffect(() => {
    if (!upiUri) {
      setQrUrl('');
      return;
    }
    QRCode.toDataURL(upiUri, { width: 380, margin: 2, color: { dark: '#0f172a', light: '#ffffff' } })
      .then(setQrUrl)
      .catch(() => setQrUrl(''));
  }, [upiUri]);

  const markPaid = () => {
    const paidAmt = amount > 0 ? amount : 0;
    if (paidAmt <= 0) return;
    setTodayLog((prev) => [
      { id: String(Date.now()), amount: paidAmt, note: note.trim() || 'Counter payment', time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) },
      ...prev,
    ]);
    onExport?.(`Recorded UPI payment ₹${paidAmt}`);
    setAmount(0);
    setNote('');
  };

  const copyLink = () => {
    if (!upiUri) return;
    navigator.clipboard.writeText(upiUri);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const copyText = {
    sub: lang === 'hi' ? 'किसी भी UPI ऐप से स्कैन करके भुगतान करें' : lang === 'both' ? 'Scan & pay · किसी भी UPI ऐप से भुगतान करें' : 'Scan & pay with any UPI app',
    scan: lang === 'hi' ? 'भुगतान के लिए स्कैन करें' : 'Scan to pay',
    hint: lockAmount && amount > 0 ? (lang === 'hi' ? `तय राशि: ₹${amount}` : `Fixed amount: ₹${amount}`) : lang === 'hi' ? 'अपने UPI ऐप में राशि दर्ज करें' : 'Enter the amount in your UPI app',
  };

  const StandeeCard = (
    <div
      className={`mx-auto rounded-3xl overflow-hidden shadow-xl text-center text-white transition-all ${
        printSize === 'slip' ? 'max-w-[290px]' : printSize === 'a4' ? 'max-w-[460px]' : 'max-w-[390px]'
      } w-full`}
      style={{ background: `linear-gradient(180deg, ${theme.bg} 0%, ${theme.bgEnd} 100%)` }}
    >
      <div className="px-6 pt-6 pb-5">
        <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{shopName || 'Your shop name'}</h3>
        <p className="text-xs sm:text-sm opacity-90 mt-1">{copyText.sub}</p>
      </div>

      <div className="mx-4 mb-4 bg-white rounded-2xl p-5 text-slate-900 space-y-3 shadow-inner">
        <div>
          <div className="text-xl font-bold tracking-tight">{copyText.scan}</div>
          <div className="text-xs text-slate-500 mt-0.5">{copyText.hint}</div>
        </div>

        <div className="aspect-square max-w-[240px] mx-auto rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center p-2">
          {qrUrl ? (
            <img src={qrUrl} alt="UPI Payment QR" className="w-full h-full object-contain rounded-lg bg-white" />
          ) : (
            <div className="text-xs font-medium text-slate-400 px-4">
              Add your UPI ID on the right to generate your scannable QR
            </div>
          )}
        </div>

        {lockAmount && amount > 0 && (
          <div className="text-2xl font-extrabold font-mono tabular-nums" style={{ color: theme.text }}>
            ₹{amount.toFixed(2)}
          </div>
        )}

        <div className="text-xs font-mono font-semibold text-slate-700">{upiId.trim() || 'yourname@bank'}</div>

        {/* UPI Apps Row */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2 border-t border-slate-100">
          {[
            ['GPay', '#1d4ed8'],
            ['PhonePe', '#5b21b6'],
            ['Paytm', '#0284c7'],
            ['BHIM', '#ea580c'],
          ].map(([app, clr]) => (
            <span
              key={app}
              className="px-2.5 py-1 text-[10px] font-bold rounded border border-slate-200 bg-slate-50"
              style={{ color: clr }}
            >
              {app}
            </span>
          ))}
        </div>
        <div className="text-[10px] text-slate-400">or any bank UPI app</div>
      </div>
    </div>
  );

  return (
    <>
      {fullscreen && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-4">
          <button
            type="button"
            onClick={() => setFullscreen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white text-slate-900 cursor-pointer"
            aria-label="Close customer screen"
          >
            <X className="w-5 h-5" />
          </button>
          {StandeeCard}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Center Branded Standee Preview */}
        <div className="lg:col-span-8 print-area bg-slate-100/80 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-10 flex flex-col items-center justify-center gap-5 min-h-[600px]">
          {StandeeCard}

          <div className="no-print flex flex-wrap items-center justify-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 shadow-sm">
            <button
              type="button"
              onClick={() => setFullscreen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" /> Full screen
            </button>
            <button
              type="button"
              disabled={amount <= 0}
              onClick={markPaid}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg disabled:opacity-40 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" /> Paid
            </button>
            <button
              type="button"
              disabled={!upiUri}
              onClick={copyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy pay link'}
            </button>
          </div>
        </div>

        {/* Right Controls Panel (Exact JustMitra flow) */}
        <div className={`lg:col-span-4 no-print space-y-4 ${PANEL_CLASS}`}>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <span>Your UPI</span>
              <span className="font-normal normal-case text-slate-400">Saved on this device</span>
            </div>
            <div>
              <label className={LABEL_CLASS}>UPI ID</label>
              <input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="yourname@okaxis" className={`${INPUT_CLASS} font-mono`} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Name</label>
              <input value={shopName} onChange={(e) => setShopName(e.target.value)} placeholder="Shop name on the QR" className={INPUT_CLASS} />
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Amount</div>
            <input
              type="number"
              min="0"
              value={amount || ''}
              onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
              placeholder="₹ 0"
              className={`${INPUT_CLASS} text-lg font-bold font-mono tabular-nums`}
            />
            <div className="flex flex-wrap gap-1.5">
              {[10, 20, 50, 100, 200, 500].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmount(val)}
                  className="px-2.5 py-1 text-xs font-mono font-medium border border-slate-200 dark:border-slate-700 rounded-md hover:border-purple-600 cursor-pointer"
                >
                  ₹{val}
                </button>
              ))}
            </div>
            <label className="flex items-center justify-between pt-1 cursor-pointer">
              <div>
                <div className="text-xs font-medium text-slate-800 dark:text-slate-200">Lock amount</div>
                <div className="text-[10px] text-slate-400">Customer cannot edit amount in UPI app</div>
              </div>
              <input type="checkbox" checked={lockAmount} onChange={(e) => setLockAmount(e.target.checked)} className="w-4 h-4 accent-purple-600" />
            </label>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note e.g. Print 10 pages" className={INPUT_CLASS} />
          </div>

          {/* Quick Bill Chips */}
          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Quick Bill · Tap to add</div>
            <div className="grid grid-cols-3 gap-1.5">
              {QUICK_RATES.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setAmount((a) => a + item.price);
                    setNote((prev) => (prev ? `${prev}, ${item.label}` : item.label));
                  }}
                  className="text-left p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-purple-600 hover:bg-purple-50/40 dark:hover:bg-purple-950/30 cursor-pointer"
                >
                  <div className="text-[11px] font-semibold leading-tight">{item.label}</div>
                  <div className="text-[10px] font-mono text-slate-500">₹{item.price}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Today's Payments Tally */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Today&apos;s Payments</span>
              <span className="text-sm font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">₹{todayTotal}</span>
            </div>
            {todayLog.length === 0 ? (
              <p className="text-[11px] text-slate-400">Press ✓ Paid after customer pays — today&apos;s total shows here.</p>
            ) : (
              <div className="max-h-24 overflow-y-auto space-y-1 text-[11px]">
                {todayLog.slice(0, 5).map((e) => (
                  <div key={e.id} className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span className="truncate">{e.note} · {e.time}</span>
                    <span className="font-mono font-semibold text-emerald-700">₹{e.amount}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Look / Theme / Size */}
          <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600">Colour</span>
              <div className="flex gap-1.5">
                {UPI_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeId(t.id)}
                    aria-label={t.name}
                    className={`w-6 h-6 rounded-full cursor-pointer border-2 ${themeId === t.id ? 'border-slate-900 dark:border-white scale-110' : 'border-transparent'}`}
                    style={{ backgroundColor: t.bg }}
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600">Text</span>
              <div className="flex gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                {(['en', 'hi', 'both'] as const).map((l) => (
                  <button key={l} type="button" onClick={() => setLang(l)} className={`px-2.5 py-1 text-[11px] font-medium rounded-md cursor-pointer ${lang === l ? 'bg-white dark:bg-slate-900 shadow-sm' : ''}`}>
                    {l === 'en' ? 'English' : l === 'hi' ? 'हिंदी' : 'Both'}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600">Print</span>
              <div className="flex gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                {([['slip', 'Slip 8 cm'], ['a5', 'A5 stand'], ['a4', 'A4 poster']] as const).map(([s, label]) => (
                  <button key={s} type="button" onClick={() => setPrintSize(s)} className={`px-2 py-1 text-[11px] font-medium rounded-md cursor-pointer ${printSize === s ? 'bg-white dark:bg-slate-900 shadow-sm' : ''}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={() => setFullscreen(true)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-lg cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" /> Show to customer
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!qrUrl}
                onClick={() => {
                  downloadDataUrl(qrUrl, `toolmitra-upi-${upiId || 'qr'}.png`);
                  onExport?.(`Downloaded UPI QR PNG`);
                }}
                className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5" /> PNG
              </button>
              <button
                type="button"
                onClick={() => {
                  window.print();
                  onExport?.(`Printed UPI counter standee`);
                }}
                className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Print
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// 2. GST Bill & Invoice Maker (2-Pane Studio matching screenshot: Form Left + Live Preview Right)
type BillDocType = 'bill' | 'gst' | 'receipt' | 'quotation';
type BillPayStatus = 'paid' | 'unpaid' | 'partial';
type BillPaperSize = 'a4' | 'half-a4' | 'a5' | '80mm' | '58mm';
type BillLookStyle = 'billbook' | 'classic' | 'clean' | 'colour';

interface InvoiceItem {
  desc: string;
  qty: number;
  rate: number;
  gstPct: number;
}

interface SavedBillRecord {
  id: string;
  savedAt: string;
  docType: BillDocType;
  invoiceNo: string;
  invoiceDate: string;
  buyerName: string;
  buyerPhone: string;
  buyerAddr: string;
  sellerName: string;
  grandTotal: number;
  payStatus: BillPayStatus;
  paidAmount: number;
  paymentMode: string;
  discountVal: number;
  discountType: 'rs' | 'pct';
  roundOff: boolean;
  items: InvoiceItem[];
}

const BILL_STORAGE_KEY = 'toolmitra_saved_bills_v1';

const BILL_DOC_META: Record<BillDocType, { tab: string; badge: string }> = {
  bill: { tab: 'Bill', badge: 'CASH MEMO' },
  gst: { tab: 'GST bill', badge: 'TAX INVOICE' },
  receipt: { tab: 'Receipt', badge: 'PAYMENT RECEIPT' },
  quotation: { tab: 'Quotation', badge: 'QUOTATION' },
};

const BILL_SWATCHES = [
  { id: 'purple', hex: '#6d28d9', label: 'Purple' },
  { id: 'blue', hex: '#1d4ed8', label: 'Royal Blue' },
  { id: 'teal', hex: '#0f766e', label: 'Teal' },
  { id: 'crimson', hex: '#b91c1c', label: 'Crimson' },
  { id: 'amber', hex: '#9a3412', label: 'Rust Brown' },
  { id: 'slate', hex: '#1e293b', label: 'Charcoal' },
];

const BILL_PAPER_SIZES: Array<{ id: BillPaperSize; label: string; maxW: string; padClass: string; isThermal?: boolean }> = [
  { id: 'a4', label: 'A4', maxW: '700px', padClass: 'p-6 sm:p-8' },
  { id: 'half-a4', label: 'Half A4', maxW: '620px', padClass: 'p-5' },
  { id: 'a5', label: 'A5', maxW: '480px', padClass: 'p-4' },
  { id: '80mm', label: '80 mm', maxW: '320px', padClass: 'p-3', isThermal: true },
  { id: '58mm', label: '58 mm', maxW: '250px', padClass: 'p-2.5', isThermal: true },
];

interface BillTemplatePreset {
  id: string;
  name: string;
  look: BillLookStyle;
  primary: string;
  badgeAccent: string;
  paperSize?: BillPaperSize;
  tag: string;
}

const BILL_TEMPLATES: BillTemplatePreset[] = [
  { id: 'royal-blue-book', name: 'Royal Blue Book', look: 'billbook', primary: '#1d4ed8', badgeAccent: '#1d4ed8', tag: 'Ruled' },
  { id: 'purple-cash-memo', name: 'Purple Memo', look: 'billbook', primary: '#6d28d9', badgeAccent: '#6d28d9', tag: 'Popular' },
  { id: 'gst-blue-classic', name: 'GST Classic', look: 'classic', primary: '#1e40af', badgeAccent: '#1e40af', tag: 'GST' },
  { id: 'royal-violet-banner', name: 'Violet Banner', look: 'colour', primary: '#5b21b6', badgeAccent: '#fde047', tag: 'Modern' },
  { id: 'emerald-retail', name: 'Emerald Retail', look: 'colour', primary: '#065f46', badgeAccent: '#fde047', tag: 'Shop' },
  { id: 'executive-dark', name: 'Executive Dark', look: 'colour', primary: '#0f172a', badgeAccent: '#facc15', tag: 'Pro' },
  { id: 'wholesale-saffron', name: 'Wholesale Brown', look: 'billbook', primary: '#9a3412', badgeAccent: '#9a3412', tag: 'Vyapar' },
  { id: 'teal-clean', name: 'Teal Clean', look: 'clean', primary: '#0f766e', badgeAccent: '#0f766e', tag: 'Minimal' },
  { id: 'crimson-boutique', name: 'Crimson Studio', look: 'classic', primary: '#b91c1c', badgeAccent: '#b91c1c', tag: 'Bold' },
  { id: 'thermal-slip', name: 'Thermal 80mm', look: 'clean', primary: '#0f172a', badgeAccent: '#0f172a', paperSize: '80mm', tag: 'POS' },
];

const numberToWordsInr = (num: number): string => {
  const n = Math.round(Math.max(0, num));
  if (n === 0) return 'Zero Rupees Only';
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const two = (v: number): string => (v < 20 ? ones[v] : `${tens[Math.floor(v / 10)]}${v % 10 ? ` ${ones[v % 10]}` : ''}`);
  const three = (v: number): string => `${v >= 100 ? `${ones[Math.floor(v / 100)]} Hundred${v % 100 ? ' ' : ''}` : ''}${v % 100 ? two(v % 100) : ''}`;
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;
  const parts: string[] = [];
  if (crore) parts.push(`${two(crore)} Crore`);
  if (lakh) parts.push(`${two(lakh)} Lakh`);
  if (thousand) parts.push(`${two(thousand)} Thousand`);
  if (rest) parts.push(three(rest));
  return `${parts.join(' ')} Rupees Only`;
};

const formatDisplayDate = (iso: string) => {
  if (!iso || !iso.includes('-')) return iso;
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};

export function BillMakerTool({
  initialData,
  defaultShop,
  defaultAddress,
  defaultGstin,
  onChangeData,
  onExport,
}: SaveableToolProps & { defaultShop?: string; defaultAddress?: string; defaultGstin?: string }) {
  const [docType, setDocType] = useState<BillDocType>((initialData?.docType as BillDocType) || 'bill');
  const [paperSize, setPaperSize] = useState<BillPaperSize>('a4');
  const [lookStyle, setLookStyle] = useState<BillLookStyle>('billbook');
  const [primary, setPrimary] = useState('#1d4ed8');
  const [badgeAccent, setBadgeAccent] = useState('#fde047');
  const [selectedTemplateId, setSelectedTemplateId] = useState('royal-blue-book');
  const [showAllTemplates, setShowAllTemplates] = useState(false);
  const [fullPage, setFullPage] = useState(false);
  const [editingShop, setEditingShop] = useState(false);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const applyBillTemplate = (tpl: BillTemplatePreset) => {
    setSelectedTemplateId(tpl.id);
    setLookStyle(tpl.look);
    setPrimary(tpl.primary);
    setBadgeAccent(tpl.badgeAccent);
    if (tpl.paperSize) {
      setPaperSize(tpl.paperSize);
    } else if (paperSize === '80mm' || paperSize === '58mm') {
      setPaperSize('a4');
    }
  };

  // Shop details
  const [sellerName, setSellerName] = useState(String(initialData?.sellerName || defaultShop || 'Ashok Digital Service'));
  const [sellerAddr, setSellerAddr] = useState(String(initialData?.sellerAddr || defaultAddress || 'Main Market Road, Near Bus Stand'));
  const [sellerPhone, setSellerPhone] = useState(String(initialData?.sellerPhone || SITE_CONFIG.supportPhone));
  const [sellerEmail, setSellerEmail] = useState(String(initialData?.sellerEmail || SITE_CONFIG.supportEmail));
  const [sellerGst, setSellerGst] = useState(String(initialData?.sellerGst || defaultGstin || ''));
  const [upiId, setUpiId] = useState('');
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [signatureSrc, setSignatureSrc] = useState<string | null>(null);
  const [signatoryLabel, setSignatoryLabel] = useState('Authorized Signatory');
  const [terms, setTerms] = useState('Thank you for your business! E. & O.E.');

  // Customer & bill meta
  const [invoiceNo, setInvoiceNo] = useState(String(initialData?.invoiceNo || '1'));
  const [invoiceDate, setInvoiceDate] = useState(String(initialData?.invoiceDate || new Date().toISOString().slice(0, 10)));
  const [buyerName, setBuyerName] = useState(String(initialData?.buyerName || ''));
  const [buyerPhone, setBuyerPhone] = useState(String(initialData?.buyerPhone || ''));
  const [buyerAddr, setBuyerAddr] = useState(String(initialData?.buyerAddr || ''));

  // Payment & toggles
  const [payStatus, setPayStatus] = useState<BillPayStatus>('paid');
  const [paidBy, setPaidBy] = useState('Cash');
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [discountVal, setDiscountVal] = useState<number>(0);
  const [discountType, setDiscountType] = useState<'rs' | 'pct'>('rs');
  const [roundOff, setRoundOff] = useState(true);
  const [showQr, setShowQr] = useState(false);
  const [showWords, setShowWords] = useState(true);
  const [qrUrl, setQrUrl] = useState('');

  // Saved bills history in localStorage
  const [savedBills, setSavedBills] = useState<SavedBillRecord[]>(() => {
    try {
      const raw = localStorage.getItem(BILL_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedBillRecord[]) : [];
    } catch {
      return [];
    }
  });

  const [items, setItems] = useState<InvoiceItem[]>(
    Array.isArray(initialData?.items) && initialData.items.length > 0
      ? (initialData.items as InvoiceItem[])
      : [{ desc: '', qty: 1, rate: 0, gstPct: 18 }]
  );

  const enableGst = docType === 'gst';
  const paperMeta = BILL_PAPER_SIZES.find((p) => p.id === paperSize) || BILL_PAPER_SIZES[0];
  const isThermal = Boolean(paperMeta.isThermal);

  const validItems = items.filter((it) => it.desc.trim() !== '' || it.rate > 0);
  const subtotal = items.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0);
  const discountAmt =
    discountType === 'pct'
      ? (subtotal * Math.max(0, Math.min(100, discountVal || 0))) / 100
      : Math.min(subtotal, Math.max(0, discountVal || 0));
  const taxable = Math.max(0, subtotal - discountAmt);
  const discountRatio = subtotal > 0 ? discountAmt / subtotal : 0;
  const totalTax = enableGst
    ? items.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.rate) || 0) * (1 - discountRatio) * ((it.gstPct || 0) / 100), 0)
    : 0;
  const rawTotal = taxable + totalTax;
  const grandTotal = roundOff ? Math.round(rawTotal) : rawTotal;
  const roundDiff = grandTotal - rawTotal;
  const balanceDue = payStatus === 'paid' ? 0 : payStatus === 'unpaid' ? grandTotal : Math.max(0, grandTotal - (paidAmount || 0));

  useEffect(() => {
    if (!showQr) return;
    const payload = upiId.trim()
      ? `upi://pay?pa=${encodeURIComponent(upiId.trim())}&pn=${encodeURIComponent(sellerName)}&am=${grandTotal.toFixed(2)}&cu=INR`
      : `Bill #${invoiceNo} | ${sellerName} | Rs.${grandTotal.toFixed(2)}`;
    let active = true;
    void QRCode.toDataURL(payload, { width: 120, margin: 1 }).then((u) => {
      if (active) setQrUrl(u);
    });
    return () => {
      active = false;
    };
  }, [showQr, upiId, sellerName, grandTotal, invoiceNo]);

  useEffect(() => {
    onChangeData?.(
      { docType, sellerName, sellerAddr, sellerGst, invoiceNo, invoiceDate, buyerName, buyerPhone, items },
      `${BILL_DOC_META[docType].tab} #${invoiceNo}${buyerName ? ` — ${buyerName}` : ''}`
    );
  }, [docType, sellerName, sellerAddr, sellerGst, invoiceNo, invoiceDate, buyerName, buyerPhone, items, onChangeData]);

  const handleUpload = async (kind: 'logo' | 'signature', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    if (kind === 'logo') setLogoSrc(url);
    else setSignatureSrc(url);
    e.target.value = '';
  };

  const updateItem = (idx: number, patch: Partial<InvoiceItem>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const startNewBill = () => {
    const nextNum = String((Number.parseInt(invoiceNo, 10) || savedBills.length) + 1);
    setInvoiceNo(nextNum);
    setInvoiceDate(new Date().toISOString().slice(0, 10));
    setBuyerName('');
    setBuyerPhone('');
    setBuyerAddr('');
    setDiscountVal(0);
    setPaidAmount(0);
    setPayStatus('paid');
    setItems([{ desc: '', qty: 1, rate: 0, gstPct: 18 }]);
    setSavedNotice('New bill ready');
    setTimeout(() => setSavedNotice(null), 1800);
  };

  const saveCurrentBill = () => {
    const record: SavedBillRecord = {
      id: `bill-${Date.now()}`,
      savedAt: new Date().toISOString(),
      docType,
      invoiceNo,
      invoiceDate,
      buyerName: buyerName.trim() || 'Walk-in Customer',
      buyerPhone,
      buyerAddr,
      sellerName,
      grandTotal,
      payStatus,
      paidAmount,
      paymentMode: paidBy,
      discountVal,
      discountType,
      roundOff,
      items,
    };
    const next = [record, ...savedBills].slice(0, 40);
    setSavedBills(next);
    try {
      localStorage.setItem(BILL_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota
    }
    setSavedNotice('Saved ✓');
    setTimeout(() => setSavedNotice(null), 2000);
    onExport?.(`Saved ${BILL_DOC_META[docType].tab} #${invoiceNo} (₹${grandTotal.toFixed(2)})`);
  };

  const loadSavedBill = (rec: SavedBillRecord) => {
    setDocType(rec.docType);
    setInvoiceNo(rec.invoiceNo);
    setInvoiceDate(rec.invoiceDate);
    setBuyerName(rec.buyerName === 'Walk-in Customer' ? '' : rec.buyerName);
    setBuyerPhone(rec.buyerPhone || '');
    setBuyerAddr(rec.buyerAddr || '');
    setPayStatus(rec.payStatus);
    setPaidAmount(rec.paidAmount || 0);
    setPaidBy(rec.paymentMode || 'Cash');
    setDiscountVal(rec.discountVal || 0);
    setDiscountType(rec.discountType || 'rs');
    setRoundOff(rec.roundOff);
    setItems(rec.items.length ? rec.items : [{ desc: '', qty: 1, rate: 0, gstPct: 18 }]);
    setShowSavedDrawer(false);
  };

  const deleteSavedBill = (id: string) => {
    const next = savedBills.filter((b) => b.id !== id);
    setSavedBills(next);
    try {
      localStorage.setItem(BILL_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const billBadge = BILL_DOC_META[docType].badge;
  const waMessage = `*${sellerName}*\n${billBadge} #${invoiceNo} (${formatDisplayDate(invoiceDate)})\nBill to: ${buyerName || 'Customer'}\n\n${validItems
    .map((it, i) => `${i + 1}. ${it.desc || 'Item'} x${it.qty} = ₹${(it.qty * it.rate).toFixed(2)}`)
    .join('\n')}\n\n*Total: ₹${grandTotal.toFixed(2)}*\nStatus: ${payStatus === 'paid' ? `Paid (${paidBy})` : payStatus === 'unpaid' ? 'Not paid' : `Part paid (Balance ₹${balanceDue.toFixed(2)})`}\n📞 ${sellerPhone}`;

  const blankRowsCount = paperSize === 'a4' ? Math.max(0, 12 - items.length) : paperSize === 'half-a4' ? Math.max(0, 7 - items.length) : paperSize === 'a5' ? Math.max(0, 6 - items.length) : 0;

  // Color helpers for header styles
  const isFilledHeader = lookStyle === 'colour' || lookStyle === 'classic';

  return (
    <div className="space-y-3">
      {/* Top Bar matching screenshot (+ New bill, Saved bills) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-3.5 py-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-extrabold text-slate-800 dark:text-white">Bill &amp; Invoice Studio</span>
          <span className="hidden sm:inline text-emerald-700 dark:text-emerald-400 font-semibold">· Nothing is uploaded · 100% Free</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={startNewBill}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> New bill
          </button>
          <button
            type="button"
            onClick={() => setShowSavedDrawer((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-purple-700" /> Saved bills ({savedBills.length})
          </button>
          <button
            type="button"
            onClick={() => setFullPage((v) => !v)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 rounded-xl cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" /> {fullPage ? 'Show form' : 'Full page'}
          </button>
        </div>
      </div>

      {/* Saved Bills Quick Drawer */}
      {showSavedDrawer && (
        <div className="no-print bg-white dark:bg-slate-900 border border-purple-200 dark:border-slate-700 rounded-2xl p-4 space-y-2.5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-800 dark:text-white">Saved Bills on this device ({savedBills.length})</span>
            <button type="button" onClick={() => setShowSavedDrawer(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
          </div>
          {savedBills.length === 0 ? (
            <p className="text-xs text-slate-400 py-2">No bills saved yet. Click &quot;Save&quot; at the bottom of the bill form to store bills locally.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto">
              {savedBills.map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
                  <button type="button" onClick={() => loadSavedBill(b)} className="text-left min-w-0 flex-1 cursor-pointer">
                    <div className="text-xs font-bold truncate">#{b.invoiceNo} · {b.buyerName}</div>
                    <div className="text-[10px] text-slate-500">{BILL_DOC_META[b.docType].tab} · {formatDisplayDate(b.invoiceDate)} · <b className="text-emerald-700">₹{b.grandTotal.toFixed(2)}</b></div>
                  </button>
                  <button type="button" onClick={() => deleteSavedBill(b.id)} className="p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer" aria-label="Delete bill">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MAIN 2-COLUMN SPLIT: Left = Bill Editor Form (matching screenshot), Right = Live Bill Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT COLUMN: Complete Bill Form (hidden in Full Page mode) */}
        {!fullPage && (
          <div className="lg:col-span-5 xl:col-span-4 no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col overflow-hidden lg:sticky lg:top-20 lg:max-h-[calc(100vh-100px)]">
            <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
              {/* 1. Document Type Tabs: Bill | GST bill | Receipt | Quotation */}
              <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                {(['bill', 'gst', 'receipt', 'quotation'] as BillDocType[]).map((dt) => {
                  const active = docType === dt;
                  return (
                    <button
                      key={dt}
                      type="button"
                      onClick={() => setDocType(dt)}
                      className={`py-1.5 text-[11px] font-bold rounded-lg cursor-pointer transition-all ${
                        active
                          ? 'bg-purple-700 text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                      }`}
                    >
                      {BILL_DOC_META[dt].tab}
                    </button>
                  );
                })}
              </div>

              {/* 2. Your shop card with inline Change panel */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-2.5 bg-slate-50/50 dark:bg-slate-950/40">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold text-slate-500">Your shop</div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">{sellerName || 'Your shop name'}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingShop((v) => !v)}
                    className="text-xs font-bold text-purple-700 dark:text-purple-400 hover:underline shrink-0 cursor-pointer"
                  >
                    {editingShop ? 'Done' : 'Change'}
                  </button>
                </div>

                {editingShop && (
                  <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                    <input value={sellerName} onChange={(e) => setSellerName(e.target.value)} placeholder="Shop / Business Name" className={INPUT_CLASS} />
                    <input value={sellerAddr} onChange={(e) => setSellerAddr(e.target.value)} placeholder="Shop Address" className={INPUT_CLASS} />
                    <div className="grid grid-cols-2 gap-2">
                      <input value={sellerPhone} onChange={(e) => setSellerPhone(e.target.value)} placeholder="Mobile / Phone" className={`${INPUT_CLASS} font-mono`} />
                      <input value={sellerGst} onChange={(e) => setSellerGst(e.target.value)} placeholder="GSTIN (Optional)" className={`${INPUT_CLASS} font-mono`} />
                    </div>
                    <input value={sellerEmail} onChange={(e) => setSellerEmail(e.target.value)} placeholder="Email (Optional)" className={INPUT_CLASS} />
                    <input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="UPI ID for QR (e.g. shop@upi)" className={`${INPUT_CLASS} font-mono`} />
                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex items-center justify-center gap-1.5 py-2 rounded-lg border border-dashed border-purple-300 text-[11px] font-bold text-purple-700 cursor-pointer hover:bg-purple-50">
                        <ImageIcon className="w-3.5 h-3.5" /> {logoSrc ? 'Logo ✓' : 'Upload Logo'}
                        <input type="file" accept="image/*" onChange={(e) => void handleUpload('logo', e)} className="hidden" />
                      </label>
                      <label className="flex items-center justify-center gap-1.5 py-2 rounded-lg border border-dashed border-amber-400 text-[11px] font-bold text-amber-800 cursor-pointer hover:bg-amber-50">
                        <PenTool className="w-3.5 h-3.5" /> {signatureSrc ? 'Sign ✓' : 'Upload Sign'}
                        <input type="file" accept="image/*" onChange={(e) => void handleUpload('signature', e)} className="hidden" />
                      </label>
                    </div>
                    <input value={signatoryLabel} onChange={(e) => setSignatoryLabel(e.target.value)} placeholder="Authorized Signatory" className={INPUT_CLASS} />
                    <input value={terms} onChange={(e) => setTerms(e.target.value)} placeholder="Terms / Footer Note" className={INPUT_CLASS} />
                  </div>
                )}
              </div>

              {/* 3. Customer section */}
              <div className="space-y-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">Customer</label>
                  <input value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder="Name" className={INPUT_CLASS} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={LABEL_CLASS}>Mobile</label>
                    <input value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} placeholder="Optional" className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Address</label>
                    <input value={buyerAddr} onChange={(e) => setBuyerAddr(e.target.value)} placeholder="Optional" className={INPUT_CLASS} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={LABEL_CLASS}>Bill no.</label>
                    <input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Date</label>
                    <input type="date" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} className={`${INPUT_CLASS} font-mono text-xs`} />
                  </div>
                </div>
              </div>

              {/* 4. Items section */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">Items</div>
                <div className="space-y-2">
                  {items.map((it, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="grid grid-cols-12 gap-1.5 items-center">
                        <input
                          value={it.desc}
                          onChange={(e) => updateItem(idx, { desc: e.target.value })}
                          placeholder="Item or work"
                          className={`${INPUT_CLASS} px-2.5 py-1.5 text-xs ${enableGst ? 'col-span-5' : 'col-span-6'}`}
                        />
                        <input
                          type="number"
                          min="0"
                          value={it.qty || ''}
                          onChange={(e) => updateItem(idx, { qty: Number(e.target.value) })}
                          placeholder="Qty"
                          className={`${INPUT_CLASS} px-2 py-1.5 text-xs text-center font-mono col-span-2`}
                        />
                        <input
                          type="number"
                          min="0"
                          value={it.rate || ''}
                          onChange={(e) => updateItem(idx, { rate: Number(e.target.value) })}
                          placeholder="Rate"
                          className={`${INPUT_CLASS} px-2 py-1.5 text-xs text-right font-mono ${enableGst ? 'col-span-2' : 'col-span-3'}`}
                        />
                        {enableGst && (
                          <select
                            value={it.gstPct}
                            onChange={(e) => updateItem(idx, { gstPct: Number(e.target.value) })}
                            className="col-span-2 px-1 py-1.5 text-[11px] font-mono bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg"
                          >
                            {[0, 5, 12, 18, 28].map((g) => <option key={g} value={g}>{g}%</option>)}
                          </select>
                        )}
                        <button
                          type="button"
                          onClick={() => setItems((p) => (p.length > 1 ? p.filter((_, i) => i !== idx) : [{ desc: '', qty: 1, rate: 0, gstPct: 18 }]))}
                          className="col-span-1 flex justify-center text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setItems((p) => [...p, { desc: '', qty: 1, rate: 0, gstPct: 18 }])}
                  className="inline-flex items-center gap-1 text-xs font-bold text-purple-700 dark:text-purple-400 hover:underline pt-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add item
                </button>
              </div>

              {/* 5. Payment section */}
              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">Payment</div>

                {/* Paid / Not paid / Part paid */}
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                  {([
                    ['paid', 'Paid'],
                    ['unpaid', 'Not paid'],
                    ['partial', 'Part paid'],
                  ] as const).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setPayStatus(val)}
                      className={`py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-all ${
                        payStatus === val
                          ? 'bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {payStatus === 'partial' && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={LABEL_CLASS}>Paid amount (₹)</label>
                      <input type="number" min="0" value={paidAmount || ''} onChange={(e) => setPaidAmount(Number(e.target.value))} placeholder="0" className={`${INPUT_CLASS} font-mono`} />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Balance due</label>
                      <div className="px-3 py-2 text-sm font-mono font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/30 rounded-lg border border-rose-200 dark:border-rose-900">
                        ₹{balanceDue.toFixed(2)}
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={LABEL_CLASS}>Paid by</label>
                    <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)} className={INPUT_CLASS}>
                      {['Cash', 'UPI / PhonePe', 'Card', 'Bank Transfer', 'Cheque'].map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Discount</label>
                    <div className="flex gap-1">
                      <input
                        type="number"
                        min="0"
                        value={discountVal || ''}
                        onChange={(e) => setDiscountVal(Number(e.target.value))}
                        placeholder="0"
                        className={`${INPUT_CLASS} font-mono`}
                      />
                      <button
                        type="button"
                        onClick={() => setDiscountType((t) => (t === 'rs' ? 'pct' : 'rs'))}
                        className="px-2.5 rounded-lg border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 text-xs font-extrabold cursor-pointer shrink-0"
                        title="Switch between ₹ and %"
                      >
                        {discountType === 'rs' ? '₹' : '%'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Round off toggle switch */}
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={roundOff}
                    onClick={() => setRoundOff((r) => !r)}
                    className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer ${
                      roundOff ? 'bg-purple-700' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span className={`block w-4.5 h-4.5 rounded-full bg-white shadow transition-transform ${roundOff ? 'translate-x-4.5' : ''}`} />
                  </button>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Round off to full rupees</span>
                </label>
              </div>

              {/* 6. Look section (Visual Templates, Size pills, Style pills, Color dots, Extras) */}
              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-100">Bill Templates</div>
                  <button
                    type="button"
                    onClick={() => setShowAllTemplates((v) => !v)}
                    className="text-[11px] font-bold text-purple-700 dark:text-purple-300 hover:underline cursor-pointer"
                  >
                    {showAllTemplates ? 'Show less' : `View all (${BILL_TEMPLATES.length})`}
                  </button>
                </div>

                {/* Clickable mini-preview template cards */}
                <div className="grid grid-cols-2 gap-2">
                  {(showAllTemplates ? BILL_TEMPLATES : BILL_TEMPLATES.slice(0, 6)).map((tpl) => {
                    const active = selectedTemplateId === tpl.id;
                    const isBanner = tpl.look === 'colour';
                    const isClassic = tpl.look === 'classic';
                    const isThermalTpl = tpl.paperSize === '80mm';
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => applyBillTemplate(tpl)}
                        className={`text-left p-1.5 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? 'border-purple-600 ring-2 ring-purple-600/25 bg-purple-50/40 dark:bg-purple-950/30'
                            : 'border-slate-200 dark:border-slate-700 hover:border-purple-400 bg-white dark:bg-slate-950'
                        }`}
                      >
                        {/* Mini Invoice Preview */}
                        <div
                          className={`rounded-md bg-white overflow-hidden h-16 flex flex-col justify-between ${
                            isThermalTpl ? 'mx-auto w-[62%] border border-dashed border-slate-400' : 'w-full'
                          }`}
                          style={{
                            border: isThermalTpl
                              ? undefined
                              : tpl.look === 'clean'
                              ? '1px solid #e2e8f0'
                              : `1.5px solid ${tpl.primary}`,
                          }}
                        >
                          {/* Mini Header */}
                          <div
                            className="px-1.5 py-1 flex items-center justify-between gap-1"
                            style={{
                              backgroundColor: isBanner ? tpl.primary : isClassic ? '#f1f5f9' : '#ffffff',
                              borderBottom: `1px solid ${tpl.look === 'clean' ? tpl.primary : `${tpl.primary}88`}`,
                            }}
                          >
                            <div className="flex flex-col gap-0.5 flex-1">
                              <span
                                className="h-1.5 w-10 rounded-full block"
                                style={{ backgroundColor: isBanner ? '#ffffff' : tpl.primary }}
                              />
                              <span
                                className="h-0.5 w-6 rounded-full block opacity-60"
                                style={{ backgroundColor: isBanner ? '#ffffff' : '#64748b' }}
                              />
                            </div>
                            <span
                              className="h-2.5 px-1 rounded text-[6px] font-black leading-none flex items-center"
                              style={{
                                backgroundColor: isBanner ? tpl.badgeAccent : `${tpl.primary}18`,
                                color: isBanner ? '#0f172a' : tpl.primary,
                              }}
                            >
                              {isThermalTpl ? 'POS' : 'BILL'}
                            </span>
                          </div>
                          {/* Mini Body Ruled Lines */}
                          <div className="px-1.5 py-1 space-y-1 flex-1">
                            <div className="flex gap-1">
                              <span className="h-1 flex-1 rounded bg-slate-200" />
                              <span className="h-1 w-4 rounded" style={{ backgroundColor: `${tpl.primary}55` }} />
                            </div>
                            <div className="flex gap-1">
                              <span className="h-1 flex-1 rounded bg-slate-100" />
                              <span className="h-1 w-3 rounded bg-slate-200" />
                            </div>
                            {tpl.look === 'billbook' && (
                              <div className="h-2 border-t flex" style={{ borderColor: `${tpl.primary}55` }}>
                                <span className="w-1/2 border-r h-full" style={{ borderColor: `${tpl.primary}44` }} />
                                <span className="w-1/4 border-r h-full" style={{ borderColor: `${tpl.primary}44` }} />
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="mt-1.5 px-0.5 flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold text-slate-800 dark:text-slate-100 truncate">
                            {tpl.name}
                          </span>
                          <span
                            className="text-[9px] font-semibold px-1 py-0.5 rounded shrink-0"
                            style={{
                              backgroundColor: `${tpl.primary}15`,
                              color: tpl.primary,
                            }}
                          >
                            {tpl.tag}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="text-xs font-bold text-slate-800 dark:text-slate-100 pt-1">Look</div>

                {/* Paper Sizes: A4 | Half A4 | A5 | 80 mm | 58 mm */}
                <div className="grid grid-cols-5 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                  {BILL_PAPER_SIZES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPaperSize(p.id)}
                      className={`py-1.5 text-[10px] font-bold rounded-lg cursor-pointer transition-all ${
                        paperSize === p.id
                          ? 'bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                {/* Look Styles: Bill book | Classic | Clean | Colour */}
                <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                  {([
                    ['billbook', 'Bill book'],
                    ['classic', 'Classic'],
                    ['clean', 'Clean'],
                    ['colour', 'Colour'],
                  ] as const).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setLookStyle(val)}
                      className={`py-1.5 text-[11px] font-bold rounded-lg cursor-pointer transition-all ${
                        lookStyle === val
                          ? 'bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Color Dots */}
                <div className="flex items-center gap-2">
                  {BILL_SWATCHES.map((sw) => (
                    <button
                      key={sw.id}
                      type="button"
                      aria-label={sw.label}
                      onClick={() => setPrimary(sw.hex)}
                      className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${
                        primary === sw.hex ? 'ring-2 ring-offset-2 ring-purple-700 scale-105' : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: sw.hex }}
                    />
                  ))}
                  <input
                    type="color"
                    value={primary}
                    onChange={(e) => setPrimary(e.target.value)}
                    className="w-7 h-7 rounded-full border border-slate-300 cursor-pointer"
                    title="Custom color"
                  />
                </div>

                {/* Extra quick toggles */}
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={showQr} onChange={(e) => setShowQr(e.target.checked)} className="accent-purple-700" />
                    <QrCode className="w-3.5 h-3.5 text-purple-700" /> UPI QR
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={showWords} onChange={(e) => setShowWords(e.target.checked)} className="accent-purple-700" />
                    Amount in words
                  </label>
                </div>
              </div>
            </div>

            {/* 7. Sticky Bottom Total + Orange Print + PDF / Send / Save Footer */}
            <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2.5 shrink-0">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold text-slate-500">Total</span>
                <span className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white">
                  ₹{grandTotal.toFixed(2)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  window.print();
                  onExport?.(`Printed ${billBadge} #${invoiceNo} (₹${grandTotal.toFixed(2)})`);
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-extrabold text-white bg-orange-500 hover:bg-orange-600 rounded-xl shadow-sm cursor-pointer transition-colors"
              >
                <Printer className="w-4 h-4" /> Print
              </button>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    window.print();
                    onExport?.(`Saved PDF ${billBadge} #${invoiceNo}`);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> PDF
                </button>
                <a
                  href={`https://wa.me/${buyerPhone ? `91${buyerPhone.replace(/\D/g, '').slice(-10)}` : ''}?text=${encodeURIComponent(waMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-xl"
                >
                  <Share2 className="w-3.5 h-3.5" /> Send
                </a>
                <button
                  type="button"
                  onClick={saveCurrentBill}
                  className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-bold text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-xl cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" /> {savedNotice === 'Saved ✓' ? 'Saved' : 'Save'}
                </button>
              </div>
              {savedNotice && (
                <div className="text-center text-[11px] font-bold text-emerald-600">{savedNotice}</div>
              )}
            </div>
          </div>
        )}

        {/* RIGHT COLUMN: Live Bill Preview on subtle dotted studio backdrop matching screenshot */}
        <div
          className={`${fullPage ? 'lg:col-span-12' : 'lg:col-span-7 xl:col-span-8'} print-area rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-8 min-h-[680px] flex flex-col items-center justify-start overflow-x-auto`}
          style={{
            backgroundColor: '#f5f3fa',
            backgroundImage: 'radial-gradient(rgba(109, 40, 217, 0.16) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        >
          <div className="no-print w-full flex items-center justify-between text-[11px] text-slate-500 mb-3">
            <span>Live preview · <b>{paperMeta.label}</b> · <b>{lookStyle === 'billbook' ? 'Bill book' : lookStyle.charAt(0).toUpperCase() + lookStyle.slice(1)}</b></span>
            <button type="button" onClick={() => setFullPage((v) => !v)} className="font-semibold text-purple-700 hover:underline cursor-pointer">
              {fullPage ? 'Exit full page' : 'Full page'}
            </button>
          </div>

          {/* Printable Paper Sheet */}
          <div
            className={`w-full bg-white text-slate-900 shadow-xl ${isThermal ? 'font-mono text-xs' : 'rounded-sm'} ${paperMeta.padClass} transition-all`}
            style={{ maxWidth: paperMeta.maxW }}
          >
            {/* THERMAL RECEIPT LAYOUT (80 mm / 58 mm) */}
            {isThermal ? (
              <div className="space-y-2.5 text-center">
                {logoSrc && <img src={logoSrc} alt="Logo" className="h-10 mx-auto object-contain" />}
                <div>
                  <div className="font-black text-base uppercase leading-tight" style={{ color: primary }}>{sellerName}</div>
                  {sellerAddr && <div className="text-[10px] text-slate-600 mt-0.5">{sellerAddr}</div>}
                  <div className="text-[10px] text-slate-700">Ph: {sellerPhone}</div>
                  {sellerGst && <div className="text-[10px]">GSTIN: {sellerGst}</div>}
                </div>
                <div className="border-t border-b border-dashed border-slate-400 py-1 font-bold text-[11px]">
                  {billBadge}
                </div>
                <div className="flex justify-between text-[10px] text-left">
                  <div>
                    <div>Bill: <b>#{invoiceNo}</b></div>
                    <div>To: {buyerName || 'Customer'}</div>
                  </div>
                  <div className="text-right">
                    <div>{formatDisplayDate(invoiceDate)}</div>
                    <div>{payStatus === 'paid' ? `PAID (${paidBy})` : payStatus === 'unpaid' ? 'DUE' : 'PART PAID'}</div>
                  </div>
                </div>
                <div className="border-t border-dashed border-slate-400 pt-1.5 space-y-1 text-left">
                  {validItems.length === 0 ? (
                    <div className="text-slate-400 text-center py-2">Add items on the left</div>
                  ) : (
                    validItems.map((it, i) => (
                      <div key={i} className="flex justify-between gap-2 text-[11px]">
                        <span className="truncate">{it.desc || 'Item'} ×{it.qty}</span>
                        <span className="font-bold shrink-0">₹{(it.qty * it.rate).toFixed(2)}</span>
                      </div>
                    ))
                  )}
                </div>
                <div className="border-t border-dashed border-slate-400 pt-1.5 space-y-0.5 text-[11px]">
                  {discountAmt > 0 && <div className="flex justify-between"><span>Discount</span><span>-₹{discountAmt.toFixed(2)}</span></div>}
                  {enableGst && <div className="flex justify-between"><span>GST</span><span>₹{totalTax.toFixed(2)}</span></div>}
                  {roundOff && Math.abs(roundDiff) > 0.001 && <div className="flex justify-between text-[10px]"><span>Round off</span><span>{roundDiff > 0 ? '+' : ''}₹{roundDiff.toFixed(2)}</span></div>}
                  <div className="flex justify-between font-black text-sm border-t border-slate-900 pt-1 mt-1" style={{ color: primary }}>
                    <span>TOTAL</span>
                    <span>₹{grandTotal.toFixed(2)}</span>
                  </div>
                </div>
                {showQr && qrUrl && <img src={qrUrl} alt="QR" className="w-24 h-24 mx-auto mt-2" />}
                {signatureSrc && <img src={signatureSrc} alt="Sign" className="h-8 mx-auto object-contain mt-1" />}
                <div className="text-[10px] text-slate-500 pt-1 border-t border-dashed border-slate-300">{terms}</div>
              </div>
            ) : (
              /* STANDARD A4 / HALF A4 / A5 LAYOUTS */
              <div
                className="overflow-hidden"
                style={{
                  border: lookStyle === 'billbook' || lookStyle === 'classic' ? `2px solid ${primary}` : lookStyle === 'colour' ? `1.5px solid ${primary}` : '1px solid #e2e8f0',
                }}
              >
                {/* Header */}
                {lookStyle === 'billbook' ? (
                  <div className="text-center px-5 pt-4 pb-3 border-b-2" style={{ borderColor: primary }}>
                    <span
                      className="inline-block px-3 py-0.5 rounded-md border text-[11px] font-extrabold uppercase tracking-wider mb-1.5"
                      style={{ borderColor: primary, color: primary }}
                    >
                      {billBadge}
                    </span>
                    <div className="flex items-center justify-center gap-3">
                      {logoSrc && <img src={logoSrc} alt="Logo" className="h-11 w-11 object-contain" />}
                      <h2 className="text-2xl sm:text-3xl font-black tracking-tight" style={{ color: primary }}>
                        {sellerName}
                      </h2>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      {sellerAddr}{sellerPhone ? ` · Ph: ${sellerPhone}` : ''}{sellerGst ? ` · GSTIN: ${sellerGst}` : ''}
                    </p>
                  </div>
                ) : (
                  <div
                    className="px-6 py-5 flex flex-wrap items-center justify-between gap-4"
                    style={{
                      backgroundColor: lookStyle === 'colour' ? primary : lookStyle === 'classic' ? '#f8fafc' : '#ffffff',
                      color: lookStyle === 'colour' ? '#ffffff' : '#0f172a',
                      borderBottom: lookStyle === 'clean' ? `2px solid ${primary}` : `2.5px solid ${primary}`,
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {logoSrc && <img src={logoSrc} alt="Logo" className="w-14 h-14 rounded-lg bg-white p-1 object-contain shrink-0" />}
                      <div className="min-w-0">
                        <h2 className="text-2xl font-black leading-tight" style={{ color: isFilledHeader && lookStyle === 'colour' ? '#ffffff' : primary }}>
                          {sellerName}
                        </h2>
                        <p className="text-xs opacity-85 mt-0.5">{sellerAddr}</p>
                        <p className="text-[11px] font-mono opacity-80">
                          {sellerPhone}{sellerEmail ? ` · ${sellerEmail}` : ''}{sellerGst ? ` · GSTIN: ${sellerGst}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className="inline-block px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider"
                        style={{
                          backgroundColor: lookStyle === 'colour' ? badgeAccent : `${primary}15`,
                          color: lookStyle === 'colour' ? '#0f172a' : primary,
                        }}
                      >
                        {billBadge}
                      </span>
                      <div className="text-xs font-mono font-bold mt-1">No. {invoiceNo}</div>
                      <div className="text-[11px] font-mono opacity-80">{formatDisplayDate(invoiceDate)}</div>
                    </div>
                  </div>
                )}

                {/* Bill To / Bill No. strip (Bill book style matches screenshot!) */}
                <div className="flex justify-between items-start gap-4 px-5 py-3 text-xs border-b" style={{ borderColor: lookStyle === 'clean' ? '#e2e8f0' : primary }}>
                  <div className="space-y-0.5">
                    <div className="text-[11px] font-semibold text-slate-500">Bill to</div>
                    {buyerName ? (
                      <div className="text-sm font-bold text-slate-900">{buyerName}</div>
                    ) : (
                      <div className="text-slate-400 tracking-widest">........................................</div>
                    )}
                    {buyerPhone && <div className="font-mono text-[11px] text-slate-600">{buyerPhone}</div>}
                    {buyerAddr && <div className="text-[11px] text-slate-600">{buyerAddr}</div>}
                  </div>
                  <div className="text-right space-y-1 shrink-0">
                    <div className="flex justify-end gap-4"><span className="text-slate-500">Bill no.</span><b className="font-mono min-w-[54px]">{invoiceNo}</b></div>
                    <div className="flex justify-end gap-4"><span className="text-slate-500">Date</span><b className="font-mono min-w-[54px]">{formatDisplayDate(invoiceDate)}</b></div>
                  </div>
                </div>

                {/* Items Table with tall vertical ruled columns for Bill book */}
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr
                      className="text-left font-bold"
                      style={{
                        color: lookStyle === 'colour' ? '#ffffff' : primary,
                        backgroundColor: lookStyle === 'colour' ? primary : lookStyle === 'classic' ? `${primary}10` : 'transparent',
                        borderBottom: `1.5px solid ${primary}`,
                      }}
                    >
                      <th className="py-2 px-3 w-10" style={{ borderRight: lookStyle === 'billbook' ? `1px solid ${primary}` : undefined }}>No.</th>
                      <th className="py-2 px-3" style={{ borderRight: lookStyle === 'billbook' ? `1px solid ${primary}` : undefined }}>Item</th>
                      <th className="py-2 px-3 text-right w-16" style={{ borderRight: lookStyle === 'billbook' ? `1px solid ${primary}` : undefined }}>Qty</th>
                      <th className="py-2 px-3 text-right w-24" style={{ borderRight: lookStyle === 'billbook' ? `1px solid ${primary}` : undefined }}>Rate</th>
                      {enableGst && <th className="py-2 px-2 text-right w-16" style={{ borderRight: lookStyle === 'billbook' ? `1px solid ${primary}` : undefined }}>GST</th>}
                      <th className="py-2 px-3 text-right w-28">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((it, idx) => {
                      const amt = (Number(it.qty) || 0) * (Number(it.rate) || 0);
                      const hasData = it.desc.trim() !== '' || it.rate > 0;
                      return (
                        <tr
                          key={idx}
                          className={lookStyle !== 'billbook' ? 'border-b border-slate-200' : ''}
                        >
                          <td className="py-2 px-3 text-slate-500 font-mono" style={{ borderRight: lookStyle === 'billbook' ? `1px solid ${primary}` : undefined }}>
                            {hasData ? idx + 1 : ''}
                          </td>
                          <td className="py-2 px-3 font-medium" style={{ borderRight: lookStyle === 'billbook' ? `1px solid ${primary}` : undefined }}>
                            {it.desc}
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums" style={{ borderRight: lookStyle === 'billbook' ? `1px solid ${primary}` : undefined }}>
                            {hasData ? it.qty : ''}
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums" style={{ borderRight: lookStyle === 'billbook' ? `1px solid ${primary}` : undefined }}>
                            {hasData ? `₹${it.rate.toFixed(2)}` : ''}
                          </td>
                          {enableGst && (
                            <td className="py-2 px-2 text-right font-mono tabular-nums" style={{ borderRight: lookStyle === 'billbook' ? `1px solid ${primary}` : undefined }}>
                              {hasData ? `${it.gstPct}%` : ''}
                            </td>
                          )}
                          <td className="py-2 px-3 text-right font-mono font-bold tabular-nums">
                            {hasData ? `₹${amt.toFixed(2)}` : ''}
                          </td>
                        </tr>
                      );
                    })}

                    {/* Blank Bill Book ruled vertical rows */}
                    {lookStyle === 'billbook' &&
                      Array.from({ length: blankRowsCount }).map((_, idx) => (
                        <tr key={`blank-${idx}`}>
                          <td className="h-7 px-3" style={{ borderRight: `1px solid ${primary}` }} />
                          <td className="h-7 px-3" style={{ borderRight: `1px solid ${primary}` }} />
                          <td className="h-7 px-3" style={{ borderRight: `1px solid ${primary}` }} />
                          <td className="h-7 px-3" style={{ borderRight: `1px solid ${primary}` }} />
                          {enableGst && <td className="h-7 px-2" style={{ borderRight: `1px solid ${primary}` }} />}
                          <td className="h-7 px-3" />
                        </tr>
                      ))}
                  </tbody>
                </table>

                {/* Totals + Payment Badge + Words + QR + Signature */}
                <div className="border-t-2 px-5 py-4 flex flex-wrap justify-between items-start gap-4" style={{ borderColor: primary }}>
                  <div className="space-y-2 max-w-xs text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="px-2 py-0.5 rounded font-bold text-[10px] uppercase"
                        style={{
                          backgroundColor: payStatus === 'paid' ? '#dcfce7' : payStatus === 'unpaid' ? '#fee2e2' : '#fef3c7',
                          color: payStatus === 'paid' ? '#166534' : payStatus === 'unpaid' ? '#991b1b' : '#92400e',
                        }}
                      >
                        {payStatus === 'paid' ? `PAID · ${paidBy}` : payStatus === 'unpaid' ? 'NOT PAID' : `PART PAID · Due ₹${balanceDue.toFixed(2)}`}
                      </span>
                    </div>
                    {showWords && (
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400">Amount in words:</span>
                        <div className="font-semibold text-slate-800">{numberToWordsInr(grandTotal)}</div>
                      </div>
                    )}
                    {showQr && qrUrl && (
                      <div className="inline-flex items-center gap-2.5 p-2 rounded-lg border border-slate-200 bg-slate-50">
                        <img src={qrUrl} alt="Pay QR" className="w-14 h-14 bg-white p-0.5 rounded" />
                        <div className="text-[10px]">
                          <div className="font-bold" style={{ color: primary }}>Scan &amp; Pay</div>
                          <div className="font-mono text-slate-600">{upiId || sellerPhone}</div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="w-60 space-y-1 text-xs">
                    <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span className="font-mono tabular-nums">₹{subtotal.toFixed(2)}</span></div>
                    {discountAmt > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>Discount {discountType === 'pct' ? `(${discountVal}%)` : ''}</span>
                        <span className="font-mono tabular-nums">−₹{discountAmt.toFixed(2)}</span>
                      </div>
                    )}
                    {enableGst && (
                      <>
                        <div className="flex justify-between"><span className="text-slate-500">CGST</span><span className="font-mono tabular-nums">₹{(totalTax / 2).toFixed(2)}</span></div>
                        <div className="flex justify-between"><span className="text-slate-500">SGST</span><span className="font-mono tabular-nums">₹{(totalTax / 2).toFixed(2)}</span></div>
                      </>
                    )}
                    {roundOff && Math.abs(roundDiff) > 0.001 && (
                      <div className="flex justify-between text-slate-500">
                        <span>Round off</span>
                        <span className="font-mono tabular-nums">{roundDiff > 0 ? '+' : ''}₹{roundDiff.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between pt-2 mt-1 border-t-2 font-black text-base" style={{ borderColor: primary, color: primary }}>
                      <span>Total</span>
                      <span className="font-mono tabular-nums">₹{grandTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-4 pt-2 flex flex-wrap justify-between items-end gap-4 border-t border-slate-200">
                  <p className="text-[10px] text-slate-500 max-w-sm">{terms}</p>
                  <div className="text-center w-44">
                    {signatureSrc ? (
                      <img src={signatureSrc} alt="Signature" className="h-10 mx-auto object-contain mb-1 mix-blend-multiply" />
                    ) : (
                      <div className="h-8" />
                    )}
                    <div className="border-t border-slate-400 pt-1 text-[11px] font-bold" style={{ color: primary }}>
                      For {sellerName}
                    </div>
                    <div className="text-[9px] text-slate-500">{signatoryLabel}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// 3. Letterhead & Rate-List Poster Maker
export function PosterLetterheadTool({ initialData, defaultShop, onChangeData, onExport }: SaveableToolProps & { defaultShop?: string }) {
  const [mode, setMode] = useState<'poster' | 'letterhead'>((initialData?.mode as 'poster' | 'letterhead') || 'poster');
  const [shopName, setShopName] = useState(String(initialData?.shopName || defaultShop || 'ToolMitra Digital & Print Hub'));
  const [tagline, setTagline] = useState(String(initialData?.tagline || 'Online Forms · Passport Photo · PVC Card · Lamination · Printing'));
  const [phone, setPhone] = useState(String(initialData?.phone || '+91 98765 43210'));
  const [address, setAddress] = useState(String(initialData?.address || 'Near Bus Stand, Main Road'));
  const [accent, setAccent] = useState(String(initialData?.accent || '#1d4ed8'));
  const [rateList, setRateList] = useState(
    String(initialData?.rateList || 'Passport Photo (8 Copies) — ₹50\nAadhaar / PAN Color Print — ₹30\nPVC Smart Card Print — ₹70\nOnline Exam Form Filling — ₹60\nResume / Biodata Typing — ₹40')
  );

  useEffect(() => {
    onChangeData?.({ mode, shopName, tagline, phone, address, accent, rateList }, `${mode === 'poster' ? 'Poster' : 'Letterhead'} — ${shopName}`);
  }, [mode, shopName, tagline, phone, address, accent, rateList, onChangeData]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className={`lg:col-span-4 space-y-3 no-print ${PANEL_CLASS}`}>
        <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button type="button" onClick={() => setMode('poster')} className={`flex-1 py-1.5 text-xs font-medium rounded-md cursor-pointer ${mode === 'poster' ? 'bg-white dark:bg-slate-900 shadow-sm' : ''}`}>Rate List Poster</button>
          <button type="button" onClick={() => setMode('letterhead')} className={`flex-1 py-1.5 text-xs font-medium rounded-md cursor-pointer ${mode === 'letterhead' ? 'bg-white dark:bg-slate-900 shadow-sm' : ''}`}>Letterhead</button>
        </div>
        <div><label className={LABEL_CLASS}>Shop / Organization Name</label><input value={shopName} onChange={(e) => setShopName(e.target.value)} className={INPUT_CLASS} /></div>
        <div><label className={LABEL_CLASS}>Tagline</label><input value={tagline} onChange={(e) => setTagline(e.target.value)} className={INPUT_CLASS} /></div>
        <div><label className={LABEL_CLASS}>Phone / WhatsApp</label><input value={phone} onChange={(e) => setPhone(e.target.value)} className={INPUT_CLASS} /></div>
        <div><label className={LABEL_CLASS}>Address</label><input value={address} onChange={(e) => setAddress(e.target.value)} className={INPUT_CLASS} /></div>
        <div>
          <label className={LABEL_CLASS}>Brand Accent Color</label>
          <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-10 h-9 rounded cursor-pointer" />
        </div>
        {mode === 'poster' && (
          <div><label className={LABEL_CLASS}>Services & Rates (one per line)</label><textarea rows={5} value={rateList} onChange={(e) => setRateList(e.target.value)} className={INPUT_CLASS} /></div>
        )}
        <button type="button" onClick={() => { window.print(); onExport?.(`Printed ${mode} for ${shopName}`); }} className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer">
          <Printer className="w-4 h-4" />
          Print A4 {mode === 'poster' ? 'Poster' : 'Letterhead'}
        </button>
      </div>

      <div className="lg:col-span-8 print-area">
        <div className="bg-white text-slate-900 border border-slate-200 rounded-xl overflow-hidden shadow-sm min-h-[640px] flex flex-col justify-between">
          <div>
            <div className="px-8 py-7 text-white text-center" style={{ backgroundColor: accent }}>
              <h2 className="text-3xl font-bold">{shopName}</h2>
              <p className="text-sm opacity-90 mt-1">{tagline}</p>
            </div>
            {mode === 'poster' ? (
              <div className="p-8 space-y-4">
                <h3 className="text-center text-lg font-bold tracking-wide uppercase text-slate-700 border-b border-slate-200 pb-3">Service Rate List</h3>
                <ul className="divide-y divide-slate-200 text-lg font-medium">
                  {rateList.split('\n').filter(Boolean).map((line, i) => (
                    <li key={i} className="py-3 flex justify-between">{line}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="p-10 min-h-[400px] text-sm text-slate-400">
                <div className="flex justify-between pb-6 border-b border-slate-200 text-slate-600">
                  <span>Ref. No: __________</span>
                  <span>Date: ___ / ___ / 202_</span>
                </div>
              </div>
            )}
          </div>
          <div className="px-8 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap justify-between text-xs font-medium text-slate-700">
            <span>{address}</span>
            <span className="font-mono">Call / WhatsApp: {phone}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// 4. Bulk ID Card Generator (CSV to Printable CR80 Sheet)
export function BulkIdTool({ onExport }: { onExport?: (s: string) => void }) {
  const [orgName, setOrgName] = useState('Sunrise Public School');
  const [color, setColor] = useState('#1d4ed8');
  const [csv, setCsv] = useState(
    'Aarav Sharma,Class 10-A,STU-101,9876543210\nPriya Singh,Class 10-A,STU-102,9876543211\nRohan Patel,Class 10-B,STU-103,9876543212\nNeha Verma,Class 10-B,STU-104,9876543213'
  );

  const cards = csv
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, role, idNo, phone] = line.split(',').map((s) => s.trim());
      return { name: name || 'Name', role: role || 'Member', idNo: idNo || 'ID-01', phone: phone || '' };
    });

  return (
    <div className="space-y-6">
      <div className={`no-print space-y-4 ${PANEL_CLASS}`}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2"><label className={LABEL_CLASS}>School / Company / Event Name</label><input value={orgName} onChange={(e) => setOrgName(e.target.value)} className={INPUT_CLASS} /></div>
          <div><label className={LABEL_CLASS}>Header Color</label><input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-12 h-9 rounded cursor-pointer" /></div>
        </div>
        <div>
          <label className={LABEL_CLASS}>Paste CSV Rows (Name, Role/Class, ID Number, Phone)</label>
          <textarea rows={4} value={csv} onChange={(e) => setCsv(e.target.value)} className={`${INPUT_CLASS} font-mono text-xs`} />
        </div>
        <button type="button" onClick={() => { window.print(); onExport?.(`Printed ${cards.length} bulk ID cards`); }} className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer">
          <Printer className="w-4 h-4" />
          Print {cards.length} ID Cards (A4)
        </button>
      </div>

      <div className="print-area grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((c, idx) => (
          <div key={idx} className="bg-white text-slate-900 border-2 border-dashed border-slate-400 rounded-xl overflow-hidden shadow-sm">
            <div className="px-4 py-3 text-white text-center font-bold text-sm" style={{ backgroundColor: color }}>
              {orgName}
            </div>
            <div className="p-4 flex items-center gap-4">
              <div className="w-16 h-20 rounded bg-slate-100 border border-slate-300 flex items-center justify-center text-[10px] text-slate-400 shrink-0">
                PHOTO
              </div>
              <div className="text-xs space-y-1 min-w-0">
                <div className="font-bold text-sm truncate">{c.name}</div>
                <div className="text-slate-600">{c.role}</div>
                <div className="font-mono font-semibold text-slate-800">ID: {c.idNo}</div>
                {c.phone && <div className="font-mono text-slate-500">Ph: {c.phone}</div>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 5. Age Calculator (Exam Cut-Off)
export function AgeCalculatorTool() {
  const [dob, setDob] = useState('2000-06-15');
  const [asOf, setAsOf] = useState(new Date().toISOString().slice(0, 10));
  const [minAge, setMinAge] = useState(18);
  const [maxAge, setMaxAge] = useState(28);

  const result = useMemo(() => {
    const start = new Date(dob);
    const end = new Date(asOf);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return null;

    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
      months -= 1;
      days += new Date(end.getFullYear(), end.getMonth(), 0).getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const totalDays = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return {
      years,
      months,
      days,
      totalDays,
      totalWeeks: Math.floor(totalDays / 7),
      totalHours: totalDays * 24,
      eligible: years >= minAge && (years < maxAge || (years === maxAge && months === 0 && days === 0)),
    };
  }, [dob, asOf, minAge, maxAge]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className={`lg:col-span-5 space-y-4 ${PANEL_CLASS}`}>
        <div><label className={LABEL_CLASS}>Date of Birth</label><input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className={`${INPUT_CLASS} font-mono`} /></div>
        <div><label className={LABEL_CLASS}>Age As On (Exam Cut-Off Date)</label><input type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} className={`${INPUT_CLASS} font-mono`} /></div>
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div><label className={LABEL_CLASS}>Exam Min Age</label><input type="number" value={minAge} onChange={(e) => setMinAge(Number(e.target.value))} className={`${INPUT_CLASS} font-mono tabular-nums`} /></div>
          <div><label className={LABEL_CLASS}>Exam Max Age</label><input type="number" value={maxAge} onChange={(e) => setMaxAge(Number(e.target.value))} className={`${INPUT_CLASS} font-mono tabular-nums`} /></div>
        </div>
      </div>

      <div className={`lg:col-span-7 space-y-6 ${PANEL_CLASS}`}>
        {result ? (
          <>
            <div className="grid grid-cols-3 gap-4 text-center pb-6 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-4xl font-bold font-mono tabular-nums text-blue-700 dark:text-blue-400">{result.years}</div>
                <div className="text-xs text-slate-500 mt-1">Years</div>
              </div>
              <div>
                <div className="text-4xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">{result.months}</div>
                <div className="text-xs text-slate-500 mt-1">Months</div>
              </div>
              <div>
                <div className="text-4xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">{result.days}</div>
                <div className="text-xs text-slate-500 mt-1">Days</div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div><div className="text-xs text-slate-500">Total Days</div><div className="font-mono tabular-nums font-semibold">{result.totalDays.toLocaleString('en-IN')}</div></div>
              <div><div className="text-xs text-slate-500">Total Weeks</div><div className="font-mono tabular-nums font-semibold">{result.totalWeeks.toLocaleString('en-IN')}</div></div>
              <div><div className="text-xs text-slate-500">Total Hours</div><div className="font-mono tabular-nums font-semibold">{result.totalHours.toLocaleString('en-IN')}</div></div>
            </div>
            <div className={`p-4 rounded-lg text-sm font-medium ${result.eligible ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300' : 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-300'}`}>
              Exam Age Check ({minAge}–{maxAge} yrs): {result.eligible ? 'Eligible as of selected cut-off date' : 'Outside selected age limit'}
            </div>
          </>
        ) : (
          <p className="text-sm text-red-600">Cut-off date must be on or after Date of Birth.</p>
        )}
      </div>
    </div>
  );
}

// 6. OMR Sheet Maker
export function OmrMakerTool({ onExport }: { onExport?: (s: string) => void }) {
  const [title, setTitle] = useState('Coaching Practice Test — OMR Sheet');
  const [questions, setQuestions] = useState<20 | 50 | 100>(50);
  const [options, setOptions] = useState<4 | 5>(4);
  const optLabels = options === 4 ? ['A', 'B', 'C', 'D'] : ['A', 'B', 'C', 'D', 'E'];

  const perCol = questions <= 20 ? 20 : 25;
  const cols = Math.ceil(questions / perCol);

  return (
    <div className="space-y-5">
      <div className={`no-print grid grid-cols-1 sm:grid-cols-4 gap-4 items-end ${PANEL_CLASS}`}>
        <div className="sm:col-span-2"><label className={LABEL_CLASS}>Exam Title</label><input value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT_CLASS} /></div>
        <div>
          <label className={LABEL_CLASS}>Questions</label>
          <select value={questions} onChange={(e) => setQuestions(Number(e.target.value) as 20 | 50 | 100)} className={INPUT_CLASS}>
            <option value={20}>20 Questions</option>
            <option value={50}>50 Questions</option>
            <option value={100}>100 Questions</option>
          </select>
        </div>
        <div className="flex gap-2">
          <select value={options} onChange={(e) => setOptions(Number(e.target.value) as 4 | 5)} className={`${INPUT_CLASS} w-20`}>
            <option value={4}>A–D</option>
            <option value={5}>A–E</option>
          </select>
          <button type="button" onClick={() => { window.print(); onExport?.(`Printed ${questions}-question OMR sheet`); }} className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer">
            <Printer className="w-4 h-4" />
            Print
          </button>
        </div>
      </div>

      <div className="print-area bg-white text-slate-900 border-2 border-slate-900 rounded-lg p-6 space-y-5 relative">
        <div className="flex justify-between items-center border-b-2 border-slate-900 pb-3">
          <div className="w-4 h-4 bg-slate-900" aria-hidden="true" />
          <div className="text-center">
            <h2 className="text-lg font-bold">{title}</h2>
            <p className="text-xs text-slate-600">Darken bubbles completely using black/blue ballpoint pen</p>
          </div>
          <div className="w-4 h-4 bg-slate-900" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs pb-3 border-b border-slate-300">
          <div className="border-b border-slate-400 pb-1">Student Name:</div>
          <div className="border-b border-slate-400 pb-1">Roll No:</div>
          <div className="border-b border-slate-400 pb-1">Date:</div>
        </div>

        <div className={`grid gap-6 ${cols === 1 ? 'grid-cols-1 max-w-xs' : cols === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'}`}>
          {Array.from({ length: cols }).map((_, colIdx) => (
            <div key={colIdx} className="space-y-2 border-r last:border-r-0 border-slate-200 pr-3">
              {Array.from({ length: perCol }).map((__, rIdx) => {
                const qNum = colIdx * perCol + rIdx + 1;
                if (qNum > questions) return null;
                return (
                  <div key={qNum} className="flex items-center gap-2 text-xs font-mono tabular-nums">
                    <span className="w-6 text-right font-semibold">{qNum}.</span>
                    <div className="flex items-center gap-2">
                      {optLabels.map((l) => (
                        <span key={l} className="w-5 h-5 rounded-full border border-slate-700 inline-flex items-center justify-center text-[10px]">
                          {l}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="flex justify-between pt-2">
          <div className="w-4 h-4 bg-slate-900" aria-hidden="true" />
          <span className="text-[11px] text-slate-500">Generated locally with ToolMitra</span>
          <div className="w-4 h-4 bg-slate-900" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
