import React, { useEffect, useRef, useState } from 'react';
import { Printer, Copy, Check, Download, Upload, Mic, MicOff, ClipboardPaste, Trash2, FileText, Image as ImageIcon, PenTool, Share2 } from 'lucide-react';
import { downloadBlob, readFileAsDataUrl } from './ToolShell';
import { VectorCardStudio, type CardStudioMode } from './VectorCardStudio';
import { VectorBiodataStudio } from './VectorBiodataStudio';

export interface SaveableToolProps {
  initialData?: Record<string, unknown>;
  onChangeData?: (data: Record<string, unknown>, title: string) => void;
  onExport?: (summary: string) => void;
}

const INPUT_CLASS =
  'w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600';
const LABEL_CLASS = 'block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1';
const PANEL_CLASS = 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5';

// 1. Resume & CV Maker
export function ResumeMakerTool({ initialData, onChangeData, onExport }: SaveableToolProps) {
  const [template, setTemplate] = useState<'modern' | 'classic' | 'minimal'>(
    (initialData?.template as 'modern' | 'classic' | 'minimal') || 'modern'
  );
  const [fullName, setFullName] = useState(String(initialData?.fullName || 'Rohan Sharma'));
  const [title, setTitle] = useState(String(initialData?.title || 'Computer Operator & Office Assistant'));
  const [phone, setPhone] = useState(String(initialData?.phone || '+91 98765 43210'));
  const [email, setEmail] = useState(String(initialData?.email || 'rohan.sharma@example.com'));
  const [address, setAddress] = useState(String(initialData?.address || 'Jaipur, Rajasthan'));
  const [summary, setSummary] = useState(
    String(
      initialData?.summary ||
        'Dedicated and detail-oriented operator with 3+ years of experience handling online citizen forms, GST billing, MS Office, and Hindi/English typing.'
    )
  );
  const [education, setEducation] = useState(
    String(
      initialData?.education ||
        'B.A. — University of Rajasthan (2021)\nRS-CIT Computer Diploma — VMOU (2020)\nSenior Secondary (12th) — RBSE (2018)'
    )
  );
  const [experience, setExperience] = useState(
    String(
      initialData?.experience ||
        'Senior Operator, Shree Digital Center (2022–Present)\nManaged daily e-Mitra applications, PAN/Aadhaar printing, and customer records.\n\nData Entry Assistant, Metro Print House (2021–2022)\nHandled invoicing, scanning, and bulk Excel reporting.'
    )
  );
  const [skills, setSkills] = useState(
    String(initialData?.skills || 'Hindi & English Typing, MS Excel, GST Billing, Photoshop, Tally Prime, Internet Applications')
  );
  const [photo, setPhoto] = useState<string | null>(null);

  useEffect(() => {
    onChangeData?.(
      { template, fullName, title, phone, email, address, summary, education, experience, skills },
      `Resume — ${fullName}`
    );
  }, [template, fullName, title, phone, email, address, summary, education, experience, skills, onChangeData]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className={`lg:col-span-5 space-y-3 no-print ${PANEL_CLASS}`}>
        <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {(['modern', 'classic', 'minimal'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTemplate(t)}
              className={`flex-1 py-1.5 text-xs font-medium capitalize rounded-md cursor-pointer ${
                template === t ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={LABEL_CLASS}>Full Name</label>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Job Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Address / City</label>
          <input value={address} onChange={(e) => setAddress(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label className={LABEL_CLASS}>Passport Photo (Optional)</label>
          <label className="inline-flex items-center gap-2 px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
            <Upload className="w-3.5 h-3.5" />
            <span>{photo ? 'Change Photo' : 'Upload Photo'}</span>
            <input type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setPhoto(await readFileAsDataUrl(e.target.files[0]))} className="hidden" />
          </label>
        </div>
        <div>
          <label className={LABEL_CLASS}>Career Objective / Summary</label>
          <textarea rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label className={LABEL_CLASS}>Education (one per line)</label>
          <textarea rows={3} value={education} onChange={(e) => setEducation(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label className={LABEL_CLASS}>Work Experience</label>
          <textarea rows={4} value={experience} onChange={(e) => setExperience(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label className={LABEL_CLASS}>Skills (comma separated)</label>
          <input value={skills} onChange={(e) => setSkills(e.target.value)} className={INPUT_CLASS} />
        </div>

        <button
          type="button"
          onClick={() => {
            window.print();
            onExport?.(`Printed resume for ${fullName}`);
          }}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          Print / Save as PDF
        </button>
      </div>

      <div className="lg:col-span-7 print-area">
        <div
          className={`bg-white text-slate-900 border border-slate-200 shadow-sm rounded-lg p-8 min-h-[700px] space-y-6 ${
            template === 'classic' ? 'font-serif' : ''
          }`}
        >
          <div
            className={`flex items-start justify-between gap-4 pb-5 ${
              template === 'modern'
                ? 'border-b-2 border-blue-700'
                : template === 'classic'
                ? 'border-b border-slate-800'
                : 'border-b border-slate-200'
            }`}
          >
            <div className="space-y-1">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">{fullName}</h2>
              <p className={`text-sm font-medium ${template === 'modern' ? 'text-blue-700' : 'text-slate-600'}`}>{title}</p>
              <div className="text-xs text-slate-600 flex flex-wrap gap-x-3 gap-y-1 pt-1">
                <span>{phone}</span>
                <span>·</span>
                <span>{email}</span>
                <span>·</span>
                <span>{address}</span>
              </div>
            </div>
            {photo && (
              <img src={photo} alt={fullName} className="w-24 h-28 object-cover rounded border border-slate-300 shrink-0" />
            )}
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500 mb-2">Profile Summary</h3>
            <p className="text-sm leading-relaxed text-slate-800">{summary}</p>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500 mb-2">Work Experience</h3>
            <p className="text-sm leading-relaxed text-slate-800 whitespace-pre-line">{experience}</p>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500 mb-2">Education</h3>
            <p className="text-sm leading-relaxed text-slate-800 whitespace-pre-line">{education}</p>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500 mb-2">Key Skills</h3>
            <p className="text-sm text-slate-800">
              {skills
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
                .join('  ·  ')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// 2. Marriage Biodata Maker (Ornate Vector Studio)
export function BiodataMakerTool(props: SaveableToolProps) {
  return <VectorBiodataStudio {...props} />;
}

// 3. Shok Sandesh, Wedding & Birthday Vector Card Studio
export function CardMakerTool(props: SaveableToolProps & { initialMode?: CardStudioMode }) {
  const mode: CardStudioMode =
    props.initialMode || (props.initialData?.mode as CardStudioMode) || (props.initialData?.cardType as CardStudioMode) || 'wedding';
  return <VectorCardStudio mode={mode} initialData={props.initialData} onChangeData={props.onChangeData} onExport={props.onExport} />;
}

// 4. Formal Application Letter Maker
export function ApplicationMakerTool({ initialData, onChangeData, onExport }: SaveableToolProps) {
  const templates: Record<string, { label: string; body: string }> = {
    'bank-atm': {
      label: 'Bank ATM Card Application (English)',
      body: `To,\nThe Branch Manager,\n[Bank Name & Branch]\n\nDate: ${new Date().toLocaleDateString('en-IN')}\n\nSubject: Application for issuance of new ATM / Debit Card.\n\nRespected Sir/Madam,\n\nI hold a savings account with your branch (Account No: ____________). I kindly request you to issue a new ATM/Debit card linked to my account as I need it for daily transactions.\n\nMy registered mobile number is ____________.\n\nThank you.\n\nYours faithfully,\n[Your Full Name]\n[Phone Number]`,
    },
    'school-leave': {
      label: 'School Leave Application (Hindi)',
      body: `सेवा में,\nश्रीमान प्रधानाचार्य महोदय,\n[विद्यालय का नाम एवं शहर]\n\nदिनांक: ${new Date().toLocaleDateString('hi-IN')}\n\nविषय: दो दिन के अवकाश हेतु प्रार्थना पत्र।\n\nमहोदय,\nसविनय निवेदन है कि मैं आपके विद्यालय की कक्षा _____ का छात्र/छात्रा हूँ। आवश्यक कार्य के कारण मैं दिनांक _____ से _____ तक विद्यालय में उपस्थित नहीं हो सकूँगा/सकूँगी।\n\nअतः आपसे विनम्र निवेदन है कि मुझे दो दिन का अवकाश प्रदान करने की कृपा करें।\n\nआपका आज्ञाकारी शिष्य/शिष्या,\n[नाम]\n[कक्षा / रोल नंबर]`,
    },
    'police-lost': {
      label: 'Lost Document Report (English)',
      body: `To,\nThe Station House Officer (SHO),\n[Police Station Name & City]\n\nDate: ${new Date().toLocaleDateString('en-IN')}\n\nSubject: Missing document report.\n\nRespected Sir/Madam,\n\nI wish to inform you that I lost my [Aadhaar/PAN/DL/Marksheet] bearing number ____________ near ____________ on [Date]. Despite best efforts, I could not find it.\n\nI request you to kindly register my complaint and issue an acknowledgement copy.\n\nSincerely,\n[Your Name]\n[Address & Mobile]`,
    },
    'bank-kyc': {
      label: 'Bank KYC Update / Mobile Link (Hindi)',
      body: `सेवा में,\nश्रीमान शाखा प्रबंधक महोदय,\n[बैंक का नाम एवं शाखा]\n\nदिनांक: ${new Date().toLocaleDateString('hi-IN')}\n\nविषय: खाते में मोबाइल नंबर लिंक एवं KYC अपडेट करने हेतु।\n\nमहोदय,\nसविनय निवेदन है कि मेरा आपकी शाखा में बचत खाता है (खाता संख्या: ____________)। मैं अपने खाते में मोबाइल नंबर ____________ लिंक एवं KYC अपडेट करवाना चाहता/चाहती हूँ।\n\nआवश्यक दस्तावेज़ (आधार एवं पैन कार्ड की छायाप्रति) संलग्न हैं।\n\nधन्यवाद,\nभवदीय,\n[आपका नाम व हस्ताक्षर]`,
    },
    'electricity-meter': {
      label: 'Electricity Meter / Bill Correction (Hindi)',
      body: `सेवा में,\nश्रीमान सहायक अभियंता महोदय,\n[विद्युत वितरण निगम एवं क्षेत्र]\n\nदिनांक: ${new Date().toLocaleDateString('hi-IN')}\n\nविषय: विद्युत बिल सुधार / मीटर जाँच हेतु प्रार्थना पत्र।\n\nमहोदय,\nमेरा विद्युत कनेक्शन खाता संख्या ____________ मेरे नाम पर दर्ज है। इस माह का बिजली बिल सामान्य से अधिक प्राप्त हुआ है। कृपया मीटर की जाँच कर संशोधित बिल जारी करने की कृपा करें।\n\nप्रार्थी,\n[नाम, पता व मोबाइल नंबर]`,
    },
    'school-tc': {
      label: 'Transfer Certificate (TC) Request (English)',
      body: `To,\nThe Principal,\n[School Name & City]\n\nDate: ${new Date().toLocaleDateString('en-IN')}\n\nSubject: Application for issuance of Transfer Certificate (TC).\n\nRespected Sir/Madam,\n\nI am a student of Class ______ (Roll No. ______) in your school. Due to [family relocation / further studies], I kindly request you to issue my Transfer Certificate and Character Certificate at the earliest.\n\nYours obediently,\n[Student Name]\n[Parent Mobile Number]`,
    },
    'ration-add': {
      label: 'Ration Card Name Add / Update (Hindi)',
      body: `सेवा में,\nश्रीमान जिला पूर्ति अधिकारी महोदय,\n[तहसील एवं जिला]\n\nदिनांक: ${new Date().toLocaleDateString('hi-IN')}\n\nविषय: राशन कार्ड में नया नाम जोड़ने / सुधार हेतु आवेदन।\n\nमहोदय,\nमेरा राशन कार्ड संख्या ____________ है। मैं अपने परिवार के सदस्य [नाम व संबंध] का नाम राशन कार्ड में जोड़ना चाहता/चाहती हूँ। आधार कार्ड की प्रति संलग्न है।\n\nप्रार्थी,\n[मुखिया का नाम, पता व मोबाइल]`,
    },
    'job-application': {
      label: 'Simple Job Application Letter (English)',
      body: `To,\nThe HR Manager / Director,\n[Company / Organization Name]\n\nDate: ${new Date().toLocaleDateString('en-IN')}\n\nSubject: Application for the post of [Position Name].\n\nRespected Sir/Madam,\n\nWith reference to your vacancy, I wish to apply for the position of [Position Name]. I have completed [Qualification] and possess hands-on skills in [Skills]. My resume is attached for your kind consideration.\n\nThank you.\n\nYours sincerely,\n[Your Name]\n[Phone & Email]`,
    },
  };

  const [selected, setSelected] = useState('bank-atm');
  const [content, setContent] = useState(String(initialData?.content || templates['bank-atm'].body));
  const [copied, setCopied] = useState(false);
  const [showHeader, setShowHeader] = useState(false);
  const [headerTitle, setHeaderTitle] = useState('Ashok Digital Service');
  const [headerSub, setHeaderSub] = useState('Official Correspondence & Application');
  const [primary, setPrimary] = useState('#5b21b6');
  const [textColor, setTextColor] = useState('#111827');
  const [fontSize, setFontSize] = useState(15);
  const [fontFamily, setFontFamily] = useState("'Noto Sans Devanagari', 'DM Sans', sans-serif");
  const [borderStyle, setBorderStyle] = useState<'none' | 'thin' | 'double'>('none');
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [signatureSrc, setSignatureSrc] = useState<string | null>(null);

  useEffect(() => {
    onChangeData?.({ content }, `Application Letter`);
  }, [content, onChangeData]);

  const handleUpload = async (kind: 'logo' | 'signature', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    if (kind === 'logo') {
      setLogoSrc(url);
      setShowHeader(true);
    } else {
      setSignatureSrc(url);
    }
  };

  return (
    <div className="space-y-4">
      <div className={`no-print space-y-3 ${PANEL_CLASS}`}>
        <div className="flex flex-wrap gap-3 items-end justify-between">
          <div className="w-full sm:w-80">
            <label className={LABEL_CLASS}>Choose Ready Template ({Object.keys(templates).length})</label>
            <select
              value={selected}
              onChange={(e) => {
                setSelected(e.target.value);
                setContent(templates[e.target.value].body);
              }}
              className={INPUT_CLASS}
            >
              {Object.entries(templates).map(([id, t]) => (
                <option key={id} value={id}>{t.label}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(content)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
            >
              <Share2 className="w-3.5 h-3.5" /> WhatsApp
            </a>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(content);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={() => {
                window.print();
                onExport?.('Printed formal application letter');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#7c3aed] to-[#4f46e5] rounded-lg cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print Letter
            </button>
          </div>
        </div>

        {/* Advanced Styling, Logo & Signature Bar */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-3 text-xs">
          <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-violet-50 dark:bg-violet-950/50 border border-violet-200 dark:border-violet-800 text-[11px] font-bold text-violet-700 dark:text-violet-300 cursor-pointer">
            <ImageIcon className="w-3.5 h-3.5" /> {logoSrc ? 'Logo ✓' : 'Add Logo'}
            <input type="file" accept="image/*" onChange={(e) => void handleUpload('logo', e)} className="hidden" />
          </label>
          <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] font-bold text-amber-800 dark:text-amber-300 cursor-pointer">
            <PenTool className="w-3.5 h-3.5" /> {signatureSrc ? 'Sign ✓' : 'Add Signature'}
            <input type="file" accept="image/*" onChange={(e) => void handleUpload('signature', e)} className="hidden" />
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
            <input type="checkbox" checked={showHeader} onChange={(e) => setShowHeader(e.target.checked)} className="accent-violet-700" />
            Letterhead Header
          </label>
          <label className="inline-flex items-center gap-1">
            <span>Theme</span>
            <input type="color" value={primary} onChange={(e) => setPrimary(e.target.value)} className="w-6 h-6 rounded cursor-pointer" />
          </label>
          <label className="inline-flex items-center gap-1">
            <span>Text</span>
            <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-6 h-6 rounded cursor-pointer" />
          </label>
          <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} className="px-2 py-1 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950">
            <option value="'Noto Sans Devanagari', 'DM Sans', sans-serif">Clean Hindi/Eng</option>
            <option value="Georgia, 'Times New Roman', serif">Classic Serif</option>
            <option value="'Plus Jakarta Sans', sans-serif">Modern Sans</option>
          </select>
          <select value={borderStyle} onChange={(e) => setBorderStyle(e.target.value as typeof borderStyle)} className="px-2 py-1 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950">
            <option value="none">No Border</option>
            <option value="thin">Thin Border</option>
            <option value="double">Double Border</option>
          </select>
          <div className="inline-flex items-center gap-1.5">
            <span className="text-slate-500">Size</span>
            <input type="range" min={12} max={20} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-20 accent-violet-600" />
            <span className="font-mono text-[11px]">{fontSize}px</span>
          </div>
        </div>

        {showHeader && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input value={headerTitle} onChange={(e) => setHeaderTitle(e.target.value)} placeholder="Header Organization / Shop Name" className={INPUT_CLASS} />
            <input value={headerSub} onChange={(e) => setHeaderSub(e.target.value)} placeholder="Header Subtitle / Address / Phone" className={INPUT_CLASS} />
          </div>
        )}
      </div>

      <div
        className="print-area bg-white rounded-2xl p-8 shadow-md max-w-3xl mx-auto space-y-5"
        style={{
          fontFamily,
          border: borderStyle === 'double' ? `6px double ${primary}` : borderStyle === 'thin' ? `2px solid ${primary}` : '1px solid #e2e8f0',
        }}
      >
        {showHeader && (
          <div className="flex items-center gap-4 pb-4 border-b-2" style={{ borderColor: primary }}>
            {logoSrc && <img src={logoSrc} alt="Logo" className="w-14 h-14 object-contain rounded-xl shrink-0" />}
            <div>
              <h2 className="text-xl font-black" style={{ color: primary }}>{headerTitle}</h2>
              <p className="text-xs text-slate-600">{headerSub}</p>
            </div>
          </div>
        )}

        <textarea
          rows={16}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={{ fontSize, color: textColor, fontFamily }}
          className="w-full leading-relaxed bg-transparent focus:outline-none resize-y"
        />

        {signatureSrc && (
          <div className="flex justify-end pt-2">
            <div className="text-center">
              <img src={signatureSrc} alt="Signature" className="h-12 mx-auto object-contain mix-blend-multiply" />
              <div className="border-t border-slate-400 pt-1 text-xs font-bold" style={{ color: primary }}>
                Signature
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// 5. Hinglish to Hindi Phonetic Typing Tool
const PHONETIC_MAP: Record<string, string> = {
  namaste: 'नमस्ते',
  bharat: 'भारत',
  rajasthan: 'राजस्थान',
  shri: 'श्री',
  shree: 'श्री',
  seva: 'सेवा',
  sewa: 'सेवा',
  mein: 'में',
  main: 'मैं',
  aapka: 'आपका',
  apka: 'आपका',
  humara: 'हमारा',
  hamara: 'हमारा',
  kendra: 'केंद्र',
  digital: 'डिजिटल',
  patra: 'पत्र',
  praman: 'प्रमाण',
  prarthana: 'प्रार्थना',
  shok: 'शोक',
  sandesh: 'संदेश',
  vivah: 'विवाह',
  shadi: 'शादी',
  nimantran: 'निमंत्रण',
  dinank: 'दिनांक',
  samay: 'समय',
  sthan: 'स्थान',
  dhanyawad: 'धन्यवाद',
  dhanyavad: 'धन्यवाद',
  kripaya: 'कृपया',
  kripya: 'कृपया',
  niwas: 'निवास',
  pita: 'पिता',
  mata: 'माता',
  bhai: 'भाई',
  behan: 'बहन',
  parivar: 'परिवार',
  naam: 'नाम',
  gram: 'ग्राम',
  jila: 'जिला',
  pincode: 'पिनकोड',
  mobile: 'मोबाइल',
  mahoday: 'महोदय',
  vishay: 'विषय',
  avakash: 'अवकाश',
  vidyalaya: 'विद्यालय',
  bank: 'बैंक',
  khata: 'खाता',
  aadhaar: 'आधार',
  aadhar: 'आधार',
  card: 'कार्ड',
  hai: 'है',
  hain: 'हैं',
  aur: 'और',
  ya: 'या',
  ka: 'का',
  ki: 'की',
  ke: 'के',
  ko: 'को',
  se: 'से',
  par: 'पर',
  ne: 'ने',
  nahi: 'नहीं',
  haan: 'हाँ',
  bhi: 'भी',
  yeh: 'यह',
  woh: 'वह',
  mera: 'मेरा',
  meri: 'मेरी',
  mere: 'मेरे',
  tera: 'तेरा',
  hum: 'हम',
  tum: 'तुम',
  aap: 'आप',
  kal: 'कल',
  aaj: 'आज',
  milenge: 'मिलेंगे',
  shrimati: 'श्रीमती',
  shriman: 'श्रीमान',
  kumari: 'कुमारी',
  ramesh: 'रमेश',
  suresh: 'सुरेश',
  rajesh: 'राजेश',
  swagat: 'स्वागत',
  karya: 'कार्य',
  sarkar: 'सरकार',
  yojana: 'योजना',
  nagar: 'नगर',
  gaon: 'गाँव',
  rajya: 'राज्य',
  desh: 'देश',
  bhasha: 'भाषा',
  hindi: 'हिंदी',
  shanti: 'शांति',
  prem: 'प्रेम',
  sukh: 'सुख',
  dukh: 'दुख',
  smriti: 'स्मृति',
  shraddhanjali: 'श्रद्धांजलि',
  shubh: 'शुभ',
  badhai: 'बधाई',
  janmdin: 'जन्मदिन',
  mangal: 'मंगल',
  kalyani: 'कल्याणी',
  mahila: 'महिला',
  purush: 'पुरुष',
  balak: 'बालक',
  kanya: 'कन्या',
  putra: 'पुत्र',
  putri: 'पुत्री',
  sadar: 'सादर',
  pranam: 'प्रणाम',
  charan: 'चरण',
  sparsh: 'स्पर्श',
  bhavadiya: 'भवदीय',
  nivedak: 'निवेदक',
  prati: 'प्रति',
  sabhi: 'सभी',
  bina: 'बिना',
  liye: 'लिए',
  diya: 'दिया',
  liya: 'लिया',
  kya: 'क्या',
  kyun: 'क्यों',
  kaise: 'कैसे',
  kahan: 'कहाँ',
  kab: 'कब',
  bahut: 'बहुत',
  achha: 'अच्छा',
  theek: 'ठीक',
  satya: 'सत्य',
  jay: 'जय',
  jai: 'जय',
  vande: 'वंदे',
  mataram: 'मातरम्',
  ram: 'राम',
  ji: 'जी',
};

const EXAMPLE_PAIRS: Array<[string, string]> = [
  ['mera naam', 'मेरा नाम'],
  ['namaste', 'नमस्ते'],
  ['prarthana patra', 'प्रार्थना पत्र'],
  ['shrimati', 'श्रीमती'],
  ['vidyalaya', 'विद्यालय'],
  ['dhanyavad', 'धन्यवाद'],
  ['aapka', 'आपका'],
  ['kal milenge', 'कल मिलेंगे'],
];

const QUICK_PHRASES: Array<{ label: string; hinglish: string; hindi: string }> = [
  { label: 'Application Greeting', hinglish: 'seva mein shriman mahoday ji', hindi: 'सेवा में श्रीमान महोदय जी,' },
  { label: 'Leave Subject', hinglish: 'vishay avakash hetu prarthana patra', hindi: 'विषय: अवकाश हेतु प्रार्थना पत्र।' },
  { label: 'Closing Signature', hinglish: 'dhanyavad aapka bhavadiya', hindi: 'धन्यवाद, आपका भवदीय।' },
  { label: 'Shop Welcome', hinglish: 'namaste aapka digital seva kendra mein swagat hai', hindi: 'नमस्ते, आपका डिजिटल सेवा केंद्र में स्वागत है।' },
  { label: 'Shok Sandesh', hinglish: 'sadar pranam vinamra shraddhanjali', hindi: 'सादर प्रणाम एवं विनम्र श्रद्धांजलि।' },
  { label: 'Wedding Blessing', hinglish: 'shubh vivah nimantran parivar sahit', hindi: 'शुभ विवाह निमंत्रण — परिवार सहित सादर आमंत्रित हैं।' },
];

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export function HindiTypingTool({ onExport }: { onExport?: (summary: string) => void }) {
  const [mode, setMode] = useState<'typing' | 'phrases' | 'preview'>('typing');
  const [input, setInput] = useState('');
  const [fontSize, setFontSize] = useState(17);
  const [copied, setCopied] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [showMatras, setShowMatras] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore stop errors
      }
    };
  }, []);

  const transliterate = (text: string) =>
    text
      .split(/(\s+)/)
      .map((tok) => {
        if (/^\s+$/.test(tok)) return tok;
        // Convert trailing ASCII period to Devanagari danda
        const trailingPunct = tok.endsWith('.') ? '।' : '';
        const core = trailingPunct ? tok.slice(0, -1) : tok;
        const lower = core.toLowerCase().replace(/[^a-z]/g, '');
        if (lower && PHONETIC_MAP[lower]) {
          return core.replace(/[a-zA-Z]+/, PHONETIC_MAP[lower]) + trailingPunct;
        }
        return core + trailingPunct;
      })
      .join('');

  const output = transliterate(input);
  const quickChars = ['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ए', 'ऐ', 'ओ', 'औ', 'क', 'ख', 'ग', 'घ', 'च', 'छ', 'ज', 'झ', 'ट', 'ठ', 'ड', 'ढ', 'त', 'थ', 'द', 'ध', 'न', 'प', 'फ', 'ब', 'भ', 'म', 'य', 'र', 'ल', 'व', 'श', 'ष', 'स', 'ह', 'ा', 'ि', 'ी', 'ु', 'ू', 'े', 'ै', 'ो', 'ौ', 'ं', '्', '।'];

  const toggleVoice = () => {
    setVoiceNotice(null);
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recognition) {
      setVoiceNotice('Voice typing works in Chrome or Edge browser.');
      return;
    }

    try {
      const rec = new Recognition();
      rec.lang = 'hi-IN';
      rec.continuous = true;
      rec.interimResults = false;
      rec.onresult = (event) => {
        let spoken = '';
        for (let i = 0; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            spoken += (spoken ? ' ' : '') + event.results[i][0].transcript;
          }
        }
        if (spoken) {
          setInput((prev) => (prev ? `${prev.trim()} ${spoken}` : spoken));
        }
      };
      rec.onerror = () => {
        setListening(false);
        setVoiceNotice('Microphone permission blocked or unavailable.');
      };
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
      setVoiceNotice('Unable to start microphone right now.');
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setInput((p) => (p ? `${p} ${text}` : text));
    } catch {
      setVoiceNotice('Press Ctrl + V inside the text box to paste.');
    }
  };

  const handleCopy = () => {
    const content = output || ' ';
    navigator.clipboard.writeText(content.trim()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
    onExport?.('Copied Hindi Unicode text');
  };

  const handleDownloadTxt = () => {
    downloadBlob(new Blob([output], { type: 'text/plain;charset=utf-8' }), 'toolmitra-hindi.txt');
    onExport?.('Downloaded Hindi .txt file');
  };

  const handleDownloadDoc = () => {
    const escaped = output
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br/>');
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>Hindi Document</title><style>body{font-family:"Nirmala UI","Noto Sans Devanagari","Mangal",sans-serif;font-size:${fontSize}px;line-height:1.7;padding:24px;color:#111;}</style></head><body>${escaped}</body></html>`;
    downloadBlob(new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' }), 'toolmitra-hindi.doc');
    onExport?.('Downloaded Hindi Word (.doc) file');
  };

  return (
    <div className="space-y-4">
      {/* Mode Pills Bar matching Screenshot 6 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
          {([
            ['typing', 'Hindi typing'],
            ['phrases', 'Quick Phrases'],
            ['preview', 'Unicode Preview'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                mode === id
                  ? 'bg-purple-700 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowMatras((v) => !v)}
          className="text-xs font-semibold text-purple-700 dark:text-purple-400 hover:underline cursor-pointer"
        >
          {showMatras ? 'Hide Devanagari keyboard' : 'Show Devanagari characters & matras'}
        </button>
      </div>

      {voiceNotice && (
        <div className="px-3.5 py-2 text-xs font-medium rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800">
          {voiceNotice}
        </div>
      )}

      {mode === 'typing' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Left Hinglish Editor Pane */}
            <div className="bg-white dark:bg-slate-900 border-2 border-purple-600/80 dark:border-purple-500 rounded-2xl overflow-hidden flex flex-col min-h-[340px]">
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Hinglish</span>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleVoice}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      listening
                        ? 'bg-red-600 border-red-600 text-white animate-pulse'
                        : 'bg-purple-50 dark:bg-purple-950/50 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-100'
                    }`}
                  >
                    {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    {listening ? 'Stop' : 'Speak'}
                  </button>

                  {['।', '₹', 'ॐ'].map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => setInput((p) => p + sym)}
                      className="w-7 h-7 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-purple-400 rounded-md cursor-pointer"
                      title={`Insert ${sym}`}
                    >
                      {sym}
                    </button>
                  ))}

                  <div className="inline-flex items-center border border-slate-200 dark:border-slate-700 rounded-md overflow-hidden bg-white dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() => setFontSize((s) => Math.max(13, s - 2))}
                      className="px-2 py-1 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                      title="Decrease font size"
                    >
                      A-
                    </button>
                    <button
                      type="button"
                      onClick={() => setFontSize((s) => Math.min(30, s + 2))}
                      className="px-2 py-1 text-[11px] font-semibold border-l border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                      title="Increase font size"
                    >
                      A+
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handlePaste}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md cursor-pointer"
                  >
                    <ClipboardPaste className="w-3.5 h-3.5" />
                    Paste
                  </button>
                  <button
                    type="button"
                    onClick={() => setInput('')}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 rounded-md cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear
                  </button>
                </div>
              </div>

              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="mera naam ramesh hai"
                style={{ fontSize }}
                className="flex-1 w-full p-4 leading-relaxed bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none resize-none"
              />
            </div>

            {/* Right Hindi Unicode Output Pane */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col min-h-[340px]">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Hindi</span>
                <span className="text-[11px] text-slate-500">Unicode Devanagari</span>
              </div>

              {!input.trim() ? (
                <div className="p-4 flex-1">
                  <div className="text-xs text-slate-500 mb-3">Type as you speak. Some examples (click to insert):</div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {EXAMPLE_PAIRS.map(([hinglish, hindi]) => (
                      <button
                        key={hinglish}
                        type="button"
                        onClick={() => setInput((p) => (p.trim() ? `${p.trim()} ${hinglish}` : hinglish))}
                        className="w-full flex items-center justify-between py-2 px-1.5 hover:bg-purple-50 dark:hover:bg-purple-950/30 rounded-lg text-left transition-colors cursor-pointer"
                      >
                        <span className="text-xs sm:text-sm font-medium text-purple-700 dark:text-purple-400">{hinglish}</span>
                        <span className="text-xs text-slate-400 mx-2">→</span>
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex-1 max-w-[45%]">{hindi}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div
                  style={{ fontSize: fontSize + 1 }}
                  className="p-4 flex-1 leading-relaxed text-slate-900 dark:text-slate-100 whitespace-pre-wrap break-words"
                >
                  {output}
                </div>
              )}
            </div>
          </div>

          <div className="text-xs text-slate-500">
            Type Hinglish on the left. A full stop gives “।”. Click Speak to dictate in Hindi (Chrome/Edge).
          </div>
        </>
      )}

      {mode === 'phrases' && (
        <div className={`${PANEL_CLASS} space-y-3`}>
          <div className="text-xs font-semibold text-slate-500">Click any phrase to insert into your Hindi editor</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {QUICK_PHRASES.map((phrase) => (
              <button
                key={phrase.label}
                type="button"
                onClick={() => {
                  setInput((p) => (p.trim() ? `${p.trim()}\n${phrase.hinglish}` : phrase.hinglish));
                  setMode('typing');
                }}
                className="p-3.5 text-left rounded-xl border border-slate-200 dark:border-slate-700 hover:border-purple-400 hover:bg-purple-50/40 dark:hover:bg-purple-950/20 transition-colors cursor-pointer"
              >
                <div className="text-[11px] font-bold text-purple-700 dark:text-purple-400">{phrase.label}</div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1">{phrase.hindi}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{phrase.hinglish}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {mode === 'preview' && (
        <div className="print-area bg-white text-slate-900 border border-slate-200 rounded-2xl p-8 min-h-[260px] shadow-xs">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-3">
            Unicode Print Preview
          </div>
          <div style={{ fontSize: fontSize + 2 }} className="leading-relaxed whitespace-pre-wrap">
            {output.trim() || 'नमस्ते, यहाँ आपका टाइप किया हुआ हिंदी टेक्स्ट दिखाई देगा।'}
          </div>
        </div>
      )}

      {showMatras && (
        <div className={PANEL_CLASS}>
          <div className="text-xs font-medium text-slate-500 mb-2">Quick Hindi Characters & Matras (click to append)</div>
          <div className="flex flex-wrap gap-1.5">
            {quickChars.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setInput((p) => p + ch)}
                className="w-9 h-9 text-sm font-medium bg-slate-100 dark:bg-slate-800 hover:bg-purple-100 dark:hover:bg-purple-900 rounded-lg cursor-pointer"
              >
                {ch}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Export & Copy Bar matching Screenshot 6 */}
      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
        <button
          type="button"
          onClick={handleDownloadTxt}
          disabled={!output.trim()}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 disabled:opacity-50 rounded-xl cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Text file
        </button>

        <button
          type="button"
          onClick={handleDownloadDoc}
          disabled={!output.trim()}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-50 rounded-xl cursor-pointer shadow-xs"
        >
          <FileText className="w-4 h-4" />
          Word file
        </button>

        <button
          type="button"
          onClick={handleCopy}
          disabled={!output.trim()}
          className="inline-flex items-center gap-2 px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-purple-700 hover:bg-purple-800 disabled:opacity-50 rounded-xl cursor-pointer shadow-xs"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </div>
  );
}
