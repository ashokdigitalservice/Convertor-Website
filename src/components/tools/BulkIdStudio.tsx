import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Upload,
  Plus,
  Trash2,
  Printer,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Users,
  Palette,
  FileText,
  Eye,
  Copy,
  Grid3x3,
  RotateCcw,
} from 'lucide-react';
import { readFileAsDataUrl } from './ToolShell';

type AudienceId = 'school' | 'staff' | 'college' | 'company' | 'trust' | 'event';
type WizardStep = 'picker' | 'details' | 'people' | 'design' | 'print';
type Orientation = 'vertical' | 'horizontal';
type SheetPreset = 'grid-3x9' | 'pvc-3x3' | 'pvc-2x5' | 'pvc-single' | 'custom';

interface TemplateDef {
  id: string;
  name: string;
  primary: string;
  accent: string;
  secondary?: string;
  style: 'wave' | 'arch' | 'diagonal' | 'split' | 'band' | 'minimal' | 'gold' | 'event' | 'side-strip';
  defaultOrientation?: Orientation;
}

interface PersonRecord {
  id: string;
  name: string;
  badge: string; // Class / Post / Course / Role
  rollOrId: string;
  fatherOrSub: string;
  mother: string;
  dob: string;
  bloodGroup: string;
  phone: string;
  address: string;
  photo: string | null;
}

interface OrgDetails {
  orgName: string;
  motto: string;
  address: string;
  phone: string;
  session: string;
  signLabel: string;
  note1: string;
  note2: string;
  logo: string | null;
  signature: string | null;
}

const TEMPLATES: TemplateDef[] = [
  { id: 'classic-wave', name: 'Classic Wave Blue', primary: '#1e3a8a', accent: '#f59e0b', style: 'wave' },
  { id: 'royal-maroon', name: 'Royal Maroon Arch', primary: '#7f1d1d', accent: '#eab308', style: 'arch' },
  { id: 'emerald-scholar', name: 'Emerald Scholar', primary: '#065f46', accent: '#34d399', style: 'wave' },
  { id: 'corporate-slate', name: 'Corporate Slate', primary: '#0f172a', accent: '#3b82f6', style: 'split' },
  { id: 'saffron-heritage', name: 'Saffron Heritage', primary: '#c2410c', accent: '#fbbf24', style: 'arch' },
  { id: 'indigo-diagonal', name: 'Indigo Diagonal', primary: '#312e81', accent: '#ec4899', style: 'diagonal' },
  { id: 'teal-minimal', name: 'Teal Minimal', primary: '#0f766e', accent: '#2dd4bf', style: 'minimal' },
  { id: 'gold-executive', name: 'Gold Executive', primary: '#172554', accent: '#d97706', style: 'gold' },
  { id: 'event-bold', name: 'Event Pass Bold', primary: '#4c1d95', accent: '#ef4444', style: 'event' },
  { id: 'crimson-trust', name: 'Trust / NGO Band', primary: '#9a3412', accent: '#fb923c', style: 'band' },
  { id: 'violet-modern', name: 'Violet Modern', primary: '#6d28d9', accent: '#a855f7', style: 'wave' },
  { id: 'side-strip-pvc', name: 'PVC Side Strip', primary: '#1d4ed8', accent: '#0ea5e9', style: 'side-strip', defaultOrientation: 'horizontal' },
];

const AUDIENCES: Array<{
  id: AudienceId;
  title: string;
  desc: string;
  defaultTemplate: string;
  orgPlaceholder: string;
  badgeLabel: string;
  idLabel: string;
  fatherLabel: string;
  signLabel: string;
  sampleOrg: OrgDetails;
  samplePeople: PersonRecord[];
}> = [
  {
    id: 'school',
    title: 'School students',
    desc: 'Class, roll no., father, bus',
    defaultTemplate: 'classic-wave',
    orgPlaceholder: 'Your School Name',
    badgeLabel: 'Class',
    idLabel: 'Roll No.',
    fatherLabel: 'Father',
    signLabel: 'Principal',
    sampleOrg: {
      orgName: 'Sunrise Public School',
      motto: 'Affiliated · Knowledge is Power',
      address: '24, Shanti Nagar, Near Water Tank, Your City 000000',
      phone: '98765 43210',
      session: '2026-27',
      signLabel: 'Principal',
      note1: 'This card is the property of the school.',
      note2: 'If found, please return it to the school.',
      logo: null,
      signature: null,
    },
    samplePeople: [
      { id: 'p1', name: 'Aarav Sharma', badge: 'Class 8 - A', rollOrId: '1024', fatherOrSub: 'Rakesh Sharma', mother: 'Sunita Sharma', dob: '14-08-2012', bloodGroup: 'B+', phone: '98765 43210', address: '24, Shanti Nagar, Near Water Tank, Your City', photo: null },
      { id: 'p2', name: 'Priya Verma', badge: 'Class 8 - A', rollOrId: '1025', fatherOrSub: 'Manoj Verma', mother: 'Kavita Verma', dob: '03-11-2012', bloodGroup: 'O+', phone: '98765 43211', address: '12, Gandhi Colony, Your City', photo: null },
      { id: 'p3', name: 'Rohan Patel', badge: 'Class 8 - B', rollOrId: '1026', fatherOrSub: 'Suresh Patel', mother: 'Meena Patel', dob: '21-04-2012', bloodGroup: 'A+', phone: '98765 43212', address: '8, Station Road, Your City', photo: null },
    ],
  },
  {
    id: 'staff',
    title: 'Teachers & staff',
    desc: 'Post, subject, staff ID',
    defaultTemplate: 'emerald-scholar',
    orgPlaceholder: 'School / Institute Name',
    badgeLabel: 'Post',
    idLabel: 'Staff ID',
    fatherLabel: 'Subject',
    signLabel: 'Principal',
    sampleOrg: {
      orgName: 'Example Public School',
      motto: 'Faculty Identity Card',
      address: 'Main Campus, Civil Lines, Your City',
      phone: '98765 00000',
      session: '2026-27',
      signLabel: 'Director',
      note1: 'Official staff card — carry while on duty.',
      note2: 'If found, return to school office.',
      logo: null,
      signature: null,
    },
    samplePeople: [
      { id: 's1', name: 'Anita Sharma', badge: 'Senior Teacher', rollOrId: 'STF-201', fatherOrSub: 'Science', mother: '—', dob: '15-05-1989', bloodGroup: 'B+', phone: '98765 42210', address: 'Civil Lines, Your City', photo: null },
      { id: 's2', name: 'Vikram Singh', badge: 'TGT Maths', rollOrId: 'STF-202', fatherOrSub: 'Mathematics', mother: '—', dob: '08-09-1991', bloodGroup: 'A+', phone: '98765 42215', address: 'Sector 4, Your City', photo: null },
    ],
  },
  {
    id: 'college',
    title: 'College & coaching',
    desc: 'Course, enrolment no.',
    defaultTemplate: 'royal-maroon',
    orgPlaceholder: 'College / Coaching Name',
    badgeLabel: 'Course',
    idLabel: 'Enrol No.',
    fatherLabel: 'Department',
    signLabel: 'Director',
    sampleOrg: {
      orgName: 'Example Degree College',
      motto: 'Student Identity Card',
      address: 'University Road, Your City',
      phone: '98765 11111',
      session: '2026-27',
      signLabel: 'Director',
      note1: 'Mandatory for exams and library entry.',
      note2: 'If found, return to administration.',
      logo: null,
      signature: null,
    },
    samplePeople: [
      { id: 'c1', name: 'Karan Mehta', badge: 'B.Sc. 2nd Year', rollOrId: 'CLG-1024', fatherOrSub: 'Science', mother: 'Rekha Mehta', dob: '14-08-2005', bloodGroup: 'O+', phone: '98765 42210', address: 'University Road, Your City', photo: null },
      { id: 'c2', name: 'Neha Verma', badge: 'B.A. 3rd Year', rollOrId: 'CLG-1025', fatherOrSub: 'Arts', mother: 'Suman Verma', dob: '19-02-2004', bloodGroup: 'B+', phone: '98765 42219', address: 'Model Town, Your City', photo: null },
    ],
  },
  {
    id: 'company',
    title: 'Company & office',
    desc: 'Post, department, employee ID',
    defaultTemplate: 'corporate-slate',
    orgPlaceholder: 'Company Name',
    badgeLabel: 'Designation',
    idLabel: 'Emp ID',
    fatherLabel: 'Department',
    signLabel: 'Authorized Signatory',
    sampleOrg: {
      orgName: 'Metro Traders Pvt. Ltd.',
      motto: 'Employee Identity Card',
      address: 'Plot 12, Industrial Area, Your City',
      phone: '98765 22222',
      session: 'Valid 2026-28',
      signLabel: 'HR Manager',
      note1: 'Property of Metro Traders Pvt. Ltd.',
      note2: 'Report loss immediately to HR desk.',
      logo: null,
      signature: null,
    },
    samplePeople: [
      { id: 'e1', name: 'Amit Joshi', badge: 'Branch Manager', rollOrId: 'EMP-1024', fatherOrSub: 'Operations', mother: '—', dob: '10-03-1993', bloodGroup: 'B+', phone: '98765 42210', address: 'Sector 2, Your City', photo: null },
    ],
  },
  {
    id: 'trust',
    title: 'Trust, NGO & club',
    desc: 'Member no., post, validity',
    defaultTemplate: 'crimson-trust',
    orgPlaceholder: 'Trust / NGO Name',
    badgeLabel: 'Post',
    idLabel: 'Member No.',
    fatherLabel: 'Zone / Area',
    signLabel: 'President',
    sampleOrg: {
      orgName: 'Jan Seva Trust',
      motto: 'Regd. Social Welfare Society',
      address: 'Main Market Road, Your City',
      phone: '98765 33333',
      session: 'Valid 2026-27',
      signLabel: 'President',
      note1: 'Issued for official volunteer duties.',
      note2: 'If found, please call trust helpline.',
      logo: null,
      signature: null,
    },
    samplePeople: [
      { id: 't1', name: 'Deepak Gupta', badge: 'District Secretary', rollOrId: 'JST-408', fatherOrSub: 'East Zone', mother: '—', dob: '22-07-1988', bloodGroup: 'O+', phone: '98765 42210', address: 'Subhash Nagar, Your City', photo: null },
    ],
  },
  {
    id: 'event',
    title: 'Event & volunteers',
    desc: 'Big name, role, entry pass',
    defaultTemplate: 'event-bold',
    orgPlaceholder: 'Event Name',
    badgeLabel: 'Role',
    idLabel: 'Pass No.',
    fatherLabel: 'Zone',
    signLabel: 'Organizer',
    sampleOrg: {
      orgName: 'Youth Cultural Festival',
      motto: 'Official Entry Pass · 2026',
      address: 'Town Hall Ground, Your City',
      phone: '98765 44444',
      session: 'Dec 2026',
      signLabel: 'Organizer',
      note1: 'Non-transferable event pass.',
      note2: 'Keep visible during entry & backstage.',
      logo: null,
      signature: null,
    },
    samplePeople: [
      { id: 'v1', name: 'Saurabh Kumar', badge: 'COORDINATOR', rollOrId: 'PASS-01', fatherOrSub: 'Main Stage', mother: '—', dob: '—', bloodGroup: 'A+', phone: '98765 42210', address: 'Town Hall Desk', photo: null },
    ],
  },
];

const ACCENT_SWATCHES = ['#1e3a8a', '#6d28d9', '#7f1d1d', '#065f46', '#c2410c', '#0f172a', '#0f766e', '#be123c', '#1d4ed8', '#d97706'];

function useQrDataUrl(value: string) {
  const [url, setUrl] = useState<string>('');
  useEffect(() => {
    let active = true;
    void QRCode.toDataURL(value || 'ID-CARD', { width: 128, margin: 1, errorCorrectionLevel: 'M' })
      .then((res) => {
        if (active) setUrl(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [value]);
  return url;
}

function IdCardFrontFace({
  org,
  person,
  template,
  orientation,
  labels,
  compact,
}: {
  org: OrgDetails;
  person: PersonRecord;
  template: TemplateDef;
  orientation: Orientation;
  labels: { badge: string; id: string; father: string };
  compact?: boolean;
}) {
  const isHoriz = orientation === 'horizontal';
  const baseText = compact ? 'text-[6px] leading-[1.2]' : 'text-[10.5px] leading-snug';

  if (isHoriz) {
    return (
      <div
        className="relative bg-white text-slate-900 overflow-hidden flex flex-col justify-between w-full h-full select-none"
        style={{
          border: template.style === 'gold' ? `2px solid ${template.accent}` : `1px solid #cbd5e1`,
        }}
      >
        {/* Top / Side header */}
        <div
          className={`flex items-center gap-1.5 px-2.5 ${compact ? 'py-1' : 'py-2'} text-white`}
          style={{
            background: template.style === 'diagonal'
              ? `linear-gradient(125deg, ${template.primary} 65%, ${template.accent} 100%)`
              : template.primary,
            borderBottom: `2.5px solid ${template.accent}`,
          }}
        >
          {org.logo ? (
            <img src={org.logo} alt="" className={`${compact ? 'w-4 h-4' : 'w-7 h-7'} rounded-full object-cover bg-white shrink-0`} />
          ) : (
            <div className={`${compact ? 'w-4 h-4 text-[4px]' : 'w-7 h-7 text-[6px]'} rounded-full border border-dashed border-white/70 flex items-center justify-center shrink-0 font-bold`}>
              LOGO
            </div>
          )}
          <div className="min-w-0 flex-1 text-center">
            <div className={`${compact ? 'text-[7px]' : 'text-[12px]'} font-extrabold truncate leading-tight`}>{org.orgName || 'Organization Name'}</div>
            {!compact && <div className="text-[7px] opacity-85 truncate">{org.motto}</div>}
          </div>
        </div>

        {/* Body */}
        <div className={`flex items-center gap-2 ${compact ? 'px-2 py-1' : 'px-3 py-2'} flex-1 min-h-0`}>
          <div
            className={`${compact ? 'w-8 h-9' : 'w-16 h-20'} rounded-md overflow-hidden bg-slate-200 border shrink-0 flex items-center justify-center`}
            style={{ borderColor: template.accent }}
          >
            {person.photo ? (
              <img src={person.photo} alt={person.name} className="w-full h-full object-cover" />
            ) : (
              <span className={`${compact ? 'text-[5px]' : 'text-[8px]'} text-slate-500 font-semibold`}>PHOTO</span>
            )}
          </div>
          <div className={`min-w-0 flex-1 ${baseText}`}>
            <div className={`${compact ? 'text-[7.5px]' : 'text-[13px]'} font-extrabold text-slate-900 truncate`}>{person.name}</div>
            <div
              className={`inline-block rounded-full font-bold truncate max-w-full ${compact ? 'px-1 py-0 text-[5px] my-0.5' : 'px-2 py-0.5 text-[8.5px] my-0.5'}`}
              style={{ backgroundColor: `${template.primary}18`, color: template.primary }}
            >
              {person.badge}
            </div>
            <div className="grid grid-cols-[auto_1fr] gap-x-1 text-slate-700">
              <span className="text-slate-500">{labels.id}:</span><span className="font-semibold truncate">{person.rollOrId}</span>
              <span className="text-slate-500">{labels.father}:</span><span className="font-semibold truncate">{person.fatherOrSub}</span>
              {!compact && <><span className="text-slate-500">Phone:</span><span className="font-semibold truncate">{person.phone}</span></>}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className={`flex items-center justify-between px-2.5 ${compact ? 'py-0.5 text-[4.5px]' : 'py-1 text-[7.5px]'} text-slate-600 border-t border-slate-100`}
        >
          <span className="font-bold" style={{ color: template.primary }}>{org.session}</span>
          <span>{org.signLabel}</span>
        </div>
      </div>
    );
  }

  // Vertical PVC Card (CR80 Portrait 54 × 85.6 mm) — matches Screenshot 2 closely!
  return (
    <div
      className="relative bg-white text-slate-900 overflow-hidden flex flex-col justify-between w-full h-full select-none"
      style={{
        border: template.style === 'gold' ? `2.5px solid ${template.accent}` : undefined,
      }}
    >
      {/* Top Vector Header Variations */}
      <div className="relative shrink-0">
        {template.style === 'wave' && (
          <svg viewBox="0 0 220 112" className="w-full block" preserveAspectRatio="none">
            <path d="M0,0 H220 V84 Q110,118 0,84 Z" fill={template.primary} />
            <path d="M0,84 Q110,118 220,84 V91 Q110,125 0,91 Z" fill={template.accent} />
          </svg>
        )}
        {template.style === 'arch' && (
          <svg viewBox="0 0 220 112" className="w-full block" preserveAspectRatio="none">
            <rect width="220" height="82" fill={template.primary} />
            <ellipse cx="110" cy="82" rx="115" ry="26" fill={template.primary} />
            <path d="M0,84 Q110,112 220,84" fill="none" stroke={template.accent} strokeWidth="5" />
          </svg>
        )}
        {template.style === 'diagonal' && (
          <svg viewBox="0 0 220 112" className="w-full block" preserveAspectRatio="none">
            <polygon points="0,0 220,0 220,76 0,104" fill={template.primary} />
            <polygon points="0,102 220,74 220,81 0,109" fill={template.accent} />
          </svg>
        )}
        {(template.style === 'split' || template.style === 'band' || template.style === 'gold' || template.style === 'minimal' || template.style === 'event' || template.style === 'side-strip') && (
          <div
            className="w-full"
            style={{
              height: compact ? 36 : 92,
              background: template.style === 'minimal' ? '#f8fafc' : template.primary,
              borderBottom: `4px solid ${template.accent}`,
            }}
          />
        )}

        {/* Header Content Overlay */}
        <div
          className={`absolute inset-x-0 top-0 flex flex-col items-center justify-center text-center px-2 ${compact ? 'pt-1' : 'pt-2.5'}`}
          style={{ color: template.style === 'minimal' ? template.primary : '#ffffff' }}
        >
          {org.logo ? (
            <img
              src={org.logo}
              alt="Logo"
              className={`${compact ? 'w-4 h-4 mb-0.5' : 'w-9 h-9 mb-1'} rounded-full object-cover bg-white border border-white/60`}
            />
          ) : (
            <div
              className={`${compact ? 'w-4 h-4 text-[3.5px] mb-0.5' : 'w-9 h-9 text-[7px] mb-1'} rounded-full border border-dashed flex items-center justify-center font-bold`}
              style={{ borderColor: template.style === 'minimal' ? template.primary : 'rgba(255,255,255,0.7)' }}
            >
              LOGO
            </div>
          )}
          <div className={`${compact ? 'text-[6px]' : 'text-[13px]'} font-extrabold leading-tight line-clamp-1`}>
            {org.orgName || 'Your School Name'}
          </div>
          {!compact && (
            <div className="text-[7.5px] opacity-85 line-clamp-1 mt-0.5">{org.motto}</div>
          )}
        </div>
      </div>

      {/* Circular Photo Avatar */}
      <div className={`flex flex-col items-center ${compact ? '-mt-3 px-1.5' : '-mt-7 px-3'} relative z-10 flex-1 min-h-0`}>
        <div
          className={`${compact ? 'w-8 h-8 border' : 'w-20 h-20 border-[3px]'} rounded-full bg-slate-200 overflow-hidden flex items-center justify-center shrink-0 shadow-xs`}
          style={{ borderColor: '#ffffff' }}
        >
          {person.photo ? (
            <img src={person.photo} alt={person.name} className="w-full h-full object-cover" />
          ) : (
            <svg viewBox="0 0 64 64" className="w-full h-full bg-slate-200 text-slate-400">
              <circle cx="32" cy="24" r="11" fill="currentColor" />
              <path d="M12,58 C12,42 52,42 52,58 Z" fill="currentColor" />
            </svg>
          )}
        </div>

        <div className={`${compact ? 'text-[6.5px] mt-0.5' : 'text-[14px] mt-1.5'} font-extrabold text-slate-900 text-center leading-tight line-clamp-1`}>
          {person.name}
        </div>
        <div
          className={`rounded-full font-bold text-center truncate max-w-full ${compact ? 'px-1.5 py-0 text-[4.5px] my-0.5' : 'px-2.5 py-0.5 text-[9.5px] mt-1 mb-2'}`}
          style={{
            backgroundColor: template.style === 'event' ? template.accent : `${template.primary}15`,
            color: template.style === 'event' ? '#ffffff' : template.primary,
          }}
        >
          {person.badge}
        </div>

        <div className={`w-full grid grid-cols-[auto_1fr] ${compact ? 'gap-x-1 gap-y-0 text-[4.5px]' : 'gap-x-2 gap-y-1 text-[9.5px]'} text-slate-700`}>
          <span className="text-slate-500">{labels.id}</span>
          <span className="font-bold text-slate-900 truncate">: {person.rollOrId}</span>
          <span className="text-slate-500">{labels.father}</span>
          <span className="font-bold text-slate-900 truncate">: {person.fatherOrSub}</span>
          {!compact && (
            <>
              <span className="text-slate-500">D.O.B.</span>
              <span className="font-bold text-slate-900 truncate">: {person.dob}</span>
              <span className="text-slate-500">Phone</span>
              <span className="font-bold text-slate-900 truncate">: {person.phone}</span>
            </>
          )}
        </div>
      </div>

      {/* Bottom Footer / Signature / Event Banner */}
      {template.style === 'event' ? (
        <div
          className={`text-center text-white font-extrabold uppercase tracking-wider shrink-0 ${compact ? 'py-0.5 text-[5px]' : 'py-1.5 text-[10px]'}`}
          style={{ backgroundColor: template.accent }}
        >
          {person.badge}
        </div>
      ) : (
        <div
          className={`flex items-end justify-between ${compact ? 'px-1.5 py-0.5 text-[4px]' : 'px-3 pb-2 pt-1 text-[8px]'} shrink-0`}
          style={{ borderBottom: `${compact ? 2 : 5}px solid ${template.primary}` }}
        >
          <div>
            <div className="text-slate-400">Session</div>
            <div className="font-extrabold" style={{ color: template.primary }}>{org.session}</div>
          </div>
          <div className="text-center">
            {org.signature && !compact && (
              <img src={org.signature} alt="Signature" className="h-5 mx-auto object-contain mb-0.5" />
            )}
            <div className="border-t border-slate-300 px-2 pt-0.5 text-slate-500">{org.signLabel}</div>
          </div>
        </div>
      )}
    </div>
  );
}

function IdCardBackFace({
  org,
  person,
  template,
  orientation,
  compact,
}: {
  org: OrgDetails;
  person: PersonRecord;
  template: TemplateDef;
  orientation: Orientation;
  compact?: boolean;
}) {
  const qrValue = `${org.orgName} | ${person.name} | ID: ${person.rollOrId} | ${person.phone}`;
  const qrUrl = useQrDataUrl(qrValue);
  const isHoriz = orientation === 'horizontal';

  return (
    <div className="relative bg-white text-slate-900 overflow-hidden flex flex-col justify-between w-full h-full select-none">
      <div
        className={`text-white text-center font-extrabold truncate shrink-0 ${compact ? 'px-1.5 py-0.5 text-[6px]' : 'px-3 py-2 text-[11.5px]'}`}
        style={{ backgroundColor: template.primary, borderBottom: `2.5px solid ${template.accent}` }}
      >
        {org.orgName || 'Your School Name'}
      </div>

      <div className={`flex-1 flex ${isHoriz ? 'flex-row items-center gap-2' : 'flex-col justify-between'} ${compact ? 'p-1.5 text-[4.5px]' : 'p-3.5 text-[9.5px]'} min-h-0`}>
        <div className={`grid grid-cols-[auto_1fr] ${compact ? 'gap-x-1 gap-y-0.5' : 'gap-x-2 gap-y-1.5'} text-slate-700`}>
          <span className="text-slate-500">ID No.</span><span className="font-bold text-slate-900 truncate">: {person.rollOrId}</span>
          {person.mother && person.mother !== '—' && (
            <><span className="text-slate-500">Mother</span><span className="font-bold text-slate-900 truncate">: {person.mother}</span></>
          )}
          <span className="text-slate-500">Blood</span><span className="font-bold text-slate-900">: {person.bloodGroup}</span>
          <span className="text-slate-500">Address</span><span className="font-semibold text-slate-800 line-clamp-2">: {person.address || org.address}</span>
        </div>

        {!compact && !isHoriz && (
          <ul className="list-disc pl-3.5 space-y-0.5 text-[8.5px] text-slate-600 my-1">
            <li>{org.note1}</li>
            <li>{org.note2}</li>
          </ul>
        )}

        <div className={`flex ${isHoriz ? 'flex-col items-center shrink-0' : 'justify-center pt-1'}`}>
          {qrUrl ? (
            <img src={qrUrl} alt="ID QR Code" className={`${compact ? 'w-7 h-7' : isHoriz ? 'w-14 h-14' : 'w-16 h-16'} object-contain`} />
          ) : (
            <div className={`${compact ? 'w-7 h-7' : 'w-14 h-14'} bg-slate-100 rounded`} />
          )}
        </div>
      </div>

      <div
        className="shrink-0"
        style={{ height: compact ? 3 : 6, backgroundColor: template.primary }}
      />
    </div>
  );
}

export function BulkIdStudio({ onExport }: { onExport?: (s: string) => void }) {
  const [step, setStep] = useState<WizardStep>('picker');
  const [audienceId, setAudienceId] = useState<AudienceId>('school');
  const [org, setOrg] = useState<OrgDetails>(AUDIENCES[0].sampleOrg);
  const [people, setPeople] = useState<PersonRecord[]>(AUDIENCES[0].samplePeople);
  const [activePersonIdx, setActivePersonIdx] = useState(0);
  const [templateId, setTemplateId] = useState('classic-wave');
  const [customPrimary, setCustomPrimary] = useState<string | null>(null);
  const [orientation, setOrientation] = useState<Orientation>('vertical');
  const [zoom, setZoom] = useState(100);
  const [csvText, setCsvText] = useState('');

  // Print sheet settings
  const [sheetPreset, setSheetPreset] = useState<SheetPreset>('grid-3x9');
  const [customCols, setCustomCols] = useState(3);
  const [customRows, setCustomRows] = useState(9);
  const [printSide, setPrintSide] = useState<'front' | 'back' | 'both'>('front');
  const [cutLines, setCutLines] = useState(true);
  const [roundedCorners, setRoundedCorners] = useState(true);
  const [fillToGrid, setFillToGrid] = useState(true);
  const [pageIdx, setPageIdx] = useState(0);

  const audience = AUDIENCES.find((a) => a.id === audienceId) || AUDIENCES[0];
  const baseTemplate = TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0];
  const activeTemplate: TemplateDef = useMemo(
    () => (customPrimary ? { ...baseTemplate, primary: customPrimary } : baseTemplate),
    [baseTemplate, customPrimary]
  );

  const safePersonIdx = Math.min(activePersonIdx, Math.max(0, people.length - 1));
  const currentPerson = people[safePersonIdx] || audience.samplePeople[0];
  const cardLabels = { badge: audience.badgeLabel, id: audience.idLabel, father: audience.fatherLabel };

  const selectAudience = (id: AudienceId) => {
    const a = AUDIENCES.find((x) => x.id === id) || AUDIENCES[0];
    setAudienceId(id);
    setOrg({ ...a.sampleOrg });
    setPeople(a.samplePeople.map((p) => ({ ...p })));
    setTemplateId(a.defaultTemplate);
    setCustomPrimary(null);
    setActivePersonIdx(0);
    setStep('details');
  };

  const handleOrgFile = async (field: 'logo' | 'signature', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setOrg((p) => ({ ...p, [field]: dataUrl }));
  };

  const handlePersonPhoto = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setPeople((prev) => prev.map((p, i) => (i === idx ? { ...p, photo: dataUrl } : p)));
  };

  const updatePerson = (idx: number, patch: Partial<PersonRecord>) => {
    setPeople((prev) => prev.map((p, i) => (i === idx ? { ...p, ...patch } : p)));
  };

  const addPerson = () => {
    setPeople((prev) => [
      ...prev,
      {
        id: `p-${Date.now()}`,
        name: 'New Person',
        badge: audience.samplePeople[0]?.badge || 'Member',
        rollOrId: `${1025 + prev.length}`,
        fatherOrSub: '',
        mother: '',
        dob: '01-01-2010',
        bloodGroup: 'O+',
        phone: '',
        address: org.address,
        photo: null,
      },
    ]);
  };

  const handleImportCsv = () => {
    const lines = csvText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return;
    const parsed: PersonRecord[] = lines.map((line, i) => {
      const cols = line.split(',').map((s) => s.trim());
      return {
        id: `csv-${Date.now()}-${i}`,
        name: cols[0] || `Person ${i + 1}`,
        badge: cols[1] || 'Member',
        rollOrId: cols[2] || `ID-${101 + i}`,
        fatherOrSub: cols[3] || '',
        mother: cols[4] || '',
        dob: cols[5] || '',
        bloodGroup: cols[6] || 'B+',
        phone: cols[7] || '',
        address: cols[8] || org.address,
        photo: null,
      };
    });
    setPeople((prev) => [...prev, ...parsed]);
    setCsvText('');
  };

  // Compute Print Grid Geometry
  const gridMeta = useMemo(() => {
    if (sheetPreset === 'grid-3x9') {
      return { cols: 3, rows: 9, label: '3 × 9 Sheet (27 cards/page)', cardWMm: null, cardHMm: null };
    }
    if (sheetPreset === 'pvc-3x3') {
      return { cols: 3, rows: 3, label: 'A4 Exact PVC · 3 × 3 (54 × 85.6 mm)', cardWMm: 54, cardHMm: 85.6 };
    }
    if (sheetPreset === 'pvc-2x5') {
      return { cols: 2, rows: 5, label: 'A4 Exact PVC · 2 × 5 (85.6 × 54 mm)', cardWMm: 85.6, cardHMm: 54 };
    }
    if (sheetPreset === 'pvc-single') {
      return {
        cols: 1,
        rows: 1,
        label: `Single PVC Card (${orientation === 'horizontal' ? '85.6 × 54 mm' : '54 × 85.6 mm'})`,
        cardWMm: orientation === 'horizontal' ? 85.6 : 54,
        cardHMm: orientation === 'horizontal' ? 54 : 85.6,
      };
    }
    return { cols: customCols, rows: customRows, label: `Custom ${customCols} × ${customRows} Grid (${customCols * customRows}/page)`, cardWMm: null, cardHMm: null };
  }, [sheetPreset, customCols, customRows, orientation]);

  const cardsPerPage = gridMeta.cols * gridMeta.rows;

  const printItems = useMemo(() => {
    const base = people.flatMap((p) => {
      if (printSide === 'front') return [{ person: p, side: 'front' as const }];
      if (printSide === 'back') return [{ person: p, side: 'back' as const }];
      return [
        { person: p, side: 'front' as const },
        { person: p, side: 'back' as const },
      ];
    });
    if (base.length === 0) return [];
    if (!fillToGrid) return base;
    const target = Math.ceil(base.length / cardsPerPage) * cardsPerPage;
    return Array.from({ length: Math.max(cardsPerPage, target) }, (_, i) => base[i % base.length]);
  }, [people, printSide, fillToGrid, cardsPerPage]);

  const totalPages = Math.max(1, Math.ceil(printItems.length / cardsPerPage));
  const safePageIdx = Math.min(pageIdx, totalPages - 1);
  const pageCards = printItems.slice(safePageIdx * cardsPerPage, (safePageIdx + 1) * cardsPerPage);

  // LANDING SCREEN: "Who are the cards for?" (Screenshot 3)
  if (step === 'picker') {
    return (
      <div className="max-w-5xl mx-auto py-4 space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Who are the cards for?
          </h2>
          <p className="text-sm text-slate-500">
            Pick a category to load ready PVC / CR80 ID card templates and sample data. 100% free & processed in your browser.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {AUDIENCES.map((a) => {
              const tpl = TEMPLATES.find((t) => t.id === a.defaultTemplate) || TEMPLATES[0];
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => selectAudience(a.id)}
                  className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-purple-400 dark:hover:border-purple-600 rounded-2xl p-4 text-left transition-all hover:shadow-md flex flex-col justify-between gap-3 cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-purple-700 dark:group-hover:text-purple-400">
                      {a.title}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{a.desc}</div>
                  </div>

                  {/* Mini Dual Card Visual matching Screenshot 3 */}
                  <div className="relative h-28 flex items-center justify-center pt-1">
                    <div className="w-16 h-24 rounded-lg overflow-hidden shadow-md -rotate-6 -mr-3 bg-white border border-slate-200 relative z-10">
                      <IdCardFrontFace
                        org={a.sampleOrg}
                        person={a.samplePeople[0]}
                        template={tpl}
                        orientation="vertical"
                        labels={{ badge: a.badgeLabel, id: a.idLabel, father: a.fatherLabel }}
                        compact
                      />
                    </div>
                    <div className="w-16 h-24 rounded-lg overflow-hidden shadow-sm rotate-6 -ml-2 bg-white border border-slate-200 opacity-90">
                      <IdCardFrontFace
                        org={a.sampleOrg}
                        person={a.samplePeople[0]}
                        template={tpl}
                        orientation="vertical"
                        labels={{ badge: a.badgeLabel, id: a.idLabel, father: a.fatherLabel }}
                        compact
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-3 space-y-3">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3.5">
              <div className="text-sm font-bold text-slate-900 dark:text-white">How it works</div>
              {[
                ['1', 'Name and logo'],
                ['2', 'Add the people'],
                ['3', 'Pick a design (12+)'],
                ['4', 'Print (PVC / 3×9 grid)'],
              ].map(([num, label]) => (
                <div key={num} className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                  <span className="w-6 h-6 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 font-bold text-[11px] flex items-center justify-center shrink-0">
                    {num}
                  </span>
                  <span className="font-medium">{label}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => selectAudience('school')}
              className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold text-purple-700 dark:text-purple-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-purple-400 rounded-2xl cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Eye className="w-4 h-4" /> See example & sample
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // WIZARD HEADER
  const stepTabs: Array<{ id: WizardStep; num: string; label: string }> = [
    { id: 'details', num: '1', label: 'Details' },
    { id: 'people', num: '2', label: 'People' },
    { id: 'design', num: '3', label: 'Design' },
    { id: 'print', num: '4', label: 'Print' },
  ];

  return (
    <div className="space-y-4">
      {/* Top Wizard Nav */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStep('picker')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-700 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> Categories
          </button>
          <span className="text-slate-300 dark:text-slate-700">|</span>
          <span className="text-xs font-bold text-slate-900 dark:text-white">{audience.title}</span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {stepTabs.map((t) => {
            const active = step === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setStep(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${
                  active
                    ? 'bg-purple-50 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center ${active ? 'bg-purple-700 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'}`}>
                  {t.num}
                </span>
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* STEPS 1–3: Live Dual Preview Canvas + Right Controls (Screenshot 2) */}
      {(step === 'details' || step === 'design') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Center Dual Front + Back Live Preview */}
          <div className="lg:col-span-8 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-8 flex flex-col items-center justify-between gap-6 min-h-[560px]"
            style={{
              backgroundImage: 'radial-gradient(rgba(100,116,139,0.22) 1px, transparent 1px)',
              backgroundSize: '18px 18px',
            }}
          >
            <div
              className={`flex flex-wrap items-center justify-center gap-6 transition-transform my-auto`}
              style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'center center' }}
            >
              <div className="space-y-1.5 text-center">
                <div
                  className={`${orientation === 'horizontal' ? 'w-[300px] h-[190px]' : 'w-[228px] h-[362px]'} rounded-2xl overflow-hidden shadow-xl bg-white border border-slate-200`}
                >
                  <IdCardFrontFace
                    org={org}
                    person={currentPerson}
                    template={activeTemplate}
                    orientation={orientation}
                    labels={cardLabels}
                  />
                </div>
                <span className="text-[11px] font-medium text-slate-500">Front · {orientation === 'horizontal' ? '85.6 × 54 mm' : '54 × 85.6 mm'}</span>
              </div>

              <div className="space-y-1.5 text-center">
                <div
                  className={`${orientation === 'horizontal' ? 'w-[300px] h-[190px]' : 'w-[228px] h-[362px]'} rounded-2xl overflow-hidden shadow-xl bg-white border border-slate-200`}
                >
                  <IdCardBackFace
                    org={org}
                    person={currentPerson}
                    template={activeTemplate}
                    orientation={orientation}
                  />
                </div>
                <span className="text-[11px] font-medium text-slate-500">Back · Scannable QR</span>
              </div>
            </div>

            {/* Bottom Person Pager + Zoom Bar */}
            <div className="w-full flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-3 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xs text-xs">
                <button
                  type="button"
                  onClick={() => setActivePersonIdx((i) => (i - 1 + people.length) % people.length)}
                  className="p-0.5 hover:bg-slate-100 rounded cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="text-center min-w-[110px]">
                  <div className="font-bold text-slate-900 dark:text-white truncate">{currentPerson.name}</div>
                  <div className="text-[10px] text-slate-500">{safePersonIdx + 1} of {people.length}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePersonIdx((i) => (i + 1) % people.length)}
                  className="p-0.5 hover:bg-slate-100 rounded cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="inline-flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-1 text-xs shadow-xs">
                <button type="button" onClick={() => setZoom((z) => Math.max(65, z - 10))} className="p-1 hover:bg-slate-100 rounded cursor-pointer"><ZoomOut className="w-3.5 h-3.5" /></button>
                <span className="px-2 font-mono font-semibold tabular-nums">{zoom}%</span>
                <button type="button" onClick={() => setZoom((z) => Math.min(130, z + 10))} className="p-1 hover:bg-slate-100 rounded cursor-pointer"><ZoomIn className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          </div>

          {/* Right Panel: Details OR 12 Template Design Picker */}
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            {step === 'details' ? (
              <>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <FileText className="w-4 h-4 text-purple-700" />
                  Organization Details
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Name of organization</label>
                  <input
                    value={org.orgName}
                    onChange={(e) => setOrg({ ...org, orgName: e.target.value })}
                    placeholder={audience.orgPlaceholder}
                    className="w-full px-3 py-2 text-sm border border-purple-400 dark:border-purple-700 rounded-xl bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Motto / Sub-heading</label>
                  <input
                    value={org.motto}
                    onChange={(e) => setOrg({ ...org, motto: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="flex flex-col items-center justify-center gap-1 py-3 px-2 border-2 border-dashed border-purple-200 dark:border-purple-900 rounded-xl text-xs font-semibold text-purple-700 dark:text-purple-300 cursor-pointer hover:bg-purple-50/40">
                    <Upload className="w-4 h-4" />
                    <span>{org.logo ? 'Change Logo' : 'Upload Logo'}</span>
                    <input type="file" accept="image/*" onChange={(e) => void handleOrgFile('logo', e)} className="hidden" />
                  </label>
                  <label className="flex flex-col items-center justify-center gap-1 py-3 px-2 border-2 border-dashed border-purple-200 dark:border-purple-900 rounded-xl text-xs font-semibold text-purple-700 dark:text-purple-300 cursor-pointer hover:bg-purple-50/40">
                    <Upload className="w-4 h-4" />
                    <span>{org.signature ? 'Change Sign' : 'Signature'}</span>
                    <input type="file" accept="image/*" onChange={(e) => void handleOrgFile('signature', e)} className="hidden" />
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Address (printed on back)</label>
                  <textarea
                    rows={2}
                    value={org.address}
                    onChange={(e) => setOrg({ ...org, address: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Phone / Website</label>
                    <input value={org.phone} onChange={(e) => setOrg({ ...org, phone: e.target.value })} className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Session / Validity</label>
                    <input value={org.session} onChange={(e) => setOrg({ ...org, session: e.target.value })} className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950" />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('people')}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-3 text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl cursor-pointer shadow-sm"
                >
                  Next: Add People <ChevronRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <Palette className="w-4 h-4 text-purple-700" />
                  12 ID Card Templates
                </div>

                {/* Orientation */}
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setOrientation('vertical')}
                    className={`py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${orientation === 'vertical' ? 'bg-white dark:bg-slate-900 text-purple-700 shadow-xs' : 'text-slate-600'}`}
                  >
                    Vertical PVC (54×85.6)
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrientation('horizontal')}
                    className={`py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${orientation === 'horizontal' ? 'bg-white dark:bg-slate-900 text-purple-700 shadow-xs' : 'text-slate-600'}`}
                  >
                    Horizontal (85.6×54)
                  </button>
                </div>

                {/* Template Gallery Grid */}
                <div className="grid grid-cols-2 gap-2 max-h-[290px] overflow-y-auto pr-0.5">
                  {TEMPLATES.map((tpl) => {
                    const selected = templateId === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          setTemplateId(tpl.id);
                          setCustomPrimary(null);
                          if (tpl.defaultOrientation) setOrientation(tpl.defaultOrientation);
                        }}
                        className={`p-2 rounded-xl border-2 text-left transition-all cursor-pointer ${
                          selected ? 'border-purple-600 bg-purple-50/40 dark:bg-purple-950/30' : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                        }`}
                      >
                        <div className="h-9 rounded-md overflow-hidden mb-1.5 flex flex-col justify-between" style={{ backgroundColor: tpl.primary }}>
                          <div className="flex-1" />
                          <div className="h-2" style={{ backgroundColor: tpl.accent }} />
                        </div>
                        <div className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate">{tpl.name}</div>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Color Swatches */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-600 dark:text-slate-400">Card Color</span>
                    {customPrimary && (
                      <button type="button" onClick={() => setCustomPrimary(null)} className="inline-flex items-center gap-1 text-[10px] text-purple-700 cursor-pointer">
                        <RotateCcw className="w-3 h-3" /> Reset
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {ACCENT_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setCustomPrimary(hex)}
                        className={`w-6 h-6 rounded-full border-2 cursor-pointer ${customPrimary === hex ? 'border-slate-900 scale-110' : 'border-white shadow-xs'}`}
                        style={{ backgroundColor: hex }}
                        aria-label={`Set color ${hex}`}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('print')}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-3 text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl cursor-pointer shadow-sm"
                >
                  Next: Print Sheet (3×9 / PVC) <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* STEP 2: PEOPLE LIST + CSV IMPORT */}
      {step === 'people' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-700" />
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Add People ({people.length})</h3>
                <p className="text-xs text-slate-500">Edit each card row, upload photos, or paste CSV rows below.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={addPerson}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-purple-700 hover:bg-purple-800 rounded-xl cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Row
              </button>
              <button
                type="button"
                onClick={() => setStep('design')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-purple-300 text-purple-700 dark:text-purple-300 hover:bg-purple-50 rounded-xl cursor-pointer"
              >
                Next: Design <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 text-left">
                <tr>
                  <th className="py-2.5 px-3">Photo</th>
                  <th className="py-2.5 px-2">Full Name</th>
                  <th className="py-2.5 px-2">{audience.badgeLabel}</th>
                  <th className="py-2.5 px-2">{audience.idLabel}</th>
                  <th className="py-2.5 px-2">{audience.fatherLabel}</th>
                  <th className="py-2.5 px-2">Phone</th>
                  <th className="py-2.5 px-2">Blood</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {people.map((p, idx) => (
                  <tr key={p.id}>
                    <td className="py-2 px-3">
                      <label className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-dashed border-slate-300 flex items-center justify-center overflow-hidden cursor-pointer text-[9px] text-slate-500 font-semibold">
                        {p.photo ? <img src={p.photo} alt="" className="w-full h-full object-cover" /> : 'Photo'}
                        <input type="file" accept="image/*" onChange={(e) => void handlePersonPhoto(idx, e)} className="hidden" />
                      </label>
                    </td>
                    <td className="py-2 px-2"><input value={p.name} onChange={(e) => updatePerson(idx, { name: e.target.value })} className="w-32 px-2 py-1 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" /></td>
                    <td className="py-2 px-2"><input value={p.badge} onChange={(e) => updatePerson(idx, { badge: e.target.value })} className="w-28 px-2 py-1 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" /></td>
                    <td className="py-2 px-2"><input value={p.rollOrId} onChange={(e) => updatePerson(idx, { rollOrId: e.target.value })} className="w-20 px-2 py-1 border border-slate-200 dark:border-slate-700 rounded-lg font-mono bg-white dark:bg-slate-950" /></td>
                    <td className="py-2 px-2"><input value={p.fatherOrSub} onChange={(e) => updatePerson(idx, { fatherOrSub: e.target.value })} className="w-28 px-2 py-1 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" /></td>
                    <td className="py-2 px-2"><input value={p.phone} onChange={(e) => updatePerson(idx, { phone: e.target.value })} className="w-28 px-2 py-1 border border-slate-200 dark:border-slate-700 rounded-lg font-mono bg-white dark:bg-slate-950" /></td>
                    <td className="py-2 px-2"><input value={p.bloodGroup} onChange={(e) => updatePerson(idx, { bloodGroup: e.target.value })} className="w-12 px-2 py-1 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" /></td>
                    <td className="py-2 px-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setPeople((prev) => [...prev, { ...p, id: `dup-${Date.now()}` }])}
                        className="p-1 text-slate-500 hover:text-purple-700 cursor-pointer mr-1"
                        title="Duplicate row"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      {people.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setPeople((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                          title="Delete row"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Bulk CSV Paste */}
          <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-2.5">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Bulk Import from Excel / CSV</div>
            <p className="text-[11px] text-slate-500">
              Format: <code>Name, {audience.badgeLabel}, {audience.idLabel}, {audience.fatherLabel}, Mother, DOB, BloodGroup, Phone, Address</code>
            </p>
            <textarea
              rows={3}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="Rahul Sharma,Class 9-A,1030,Vijay Sharma,Suman Sharma,12-05-2011,O+,9876543210,Main Road"
              className="w-full px-3 py-2 text-xs font-mono border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950"
            />
            <button
              type="button"
              onClick={handleImportCsv}
              disabled={!csvText.trim()}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-purple-700 hover:bg-purple-800 disabled:opacity-50 rounded-lg cursor-pointer"
            >
              Add CSV Rows to List
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: PRINT SHEET (EXACT PVC SIZE & 3 COLUMNS × 9 ROWS = 27 CARDS/PAGE) */}
      {step === 'print' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Print Controls */}
          <div className="lg:col-span-3 no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Grid3x3 className="w-4 h-4 text-purple-700" />
              Sheet & PVC Layout
            </div>

            <div className="space-y-1.5">
              {([
                ['grid-3x9', '3 × 9 Grid (27 cards/page)'],
                ['pvc-3x3', 'A4 Exact PVC · 3 × 3 (54×85.6mm)'],
                ['pvc-2x5', 'A4 Exact PVC · 2 × 5 (85.6×54mm)'],
                ['pvc-single', 'Single PVC Tray (CR80)'],
                ['custom', 'Custom Columns × Rows'],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setSheetPreset(id);
                    setPageIdx(0);
                    if (id === 'pvc-2x5') setOrientation('horizontal');
                    if (id === 'pvc-3x3') setOrientation('vertical');
                  }}
                  className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                    sheetPreset === id
                      ? 'border-purple-600 bg-purple-50 text-purple-800 dark:bg-purple-950/40 dark:text-purple-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {sheetPreset === 'custom' && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-semibold text-slate-500">Columns</label>
                  <input type="number" min={1} max={5} value={customCols} onChange={(e) => setCustomCols(Math.max(1, Math.min(5, Number(e.target.value))))} className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg font-mono" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-500">Rows</label>
                  <input type="number" min={1} max={10} value={customRows} onChange={(e) => setCustomRows(Math.max(1, Math.min(10, Number(e.target.value))))} className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg font-mono" />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Print side</div>
              <div className="grid grid-cols-3 gap-1">
                {([
                  ['front', 'Front'],
                  ['back', 'Back'],
                  ['both', 'Both'],
                ] as const).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPrintSide(id)}
                    className={`py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                      printSide === id ? 'border-purple-600 bg-purple-50 text-purple-700' : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 text-xs pt-1">
              <label className="flex items-center justify-between cursor-pointer">
                <span>Fill full page ({cardsPerPage} slots)</span>
                <input type="checkbox" checked={fillToGrid} onChange={(e) => setFillToGrid(e.target.checked)} className="accent-purple-700" />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>Dashed cut lines</span>
                <input type="checkbox" checked={cutLines} onChange={(e) => setCutLines(e.target.checked)} className="accent-purple-700" />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>Rounded PVC corners</span>
                <input type="checkbox" checked={roundedCorners} onChange={(e) => setRoundedCorners(e.target.checked)} className="accent-purple-700" />
              </label>
            </div>

            <button
              type="button"
              onClick={() => {
                window.print();
                onExport?.(`Printed ${printItems.length} bulk ID cards (${gridMeta.label})`);
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl cursor-pointer shadow-sm"
            >
              <Printer className="w-4 h-4" /> Print Sheet ({pageCards.length} cards)
            </button>

            <p className="text-[10px] text-slate-500 leading-relaxed">
              Tip: Browser Print settings mein <strong>Scale: 100%</strong> aur <strong>Margins: Minimum / None</strong> select karein taaki exact PVC CR80 size mile.
            </p>
          </div>

          {/* Live Printable Sheet Preview */}
          <div className="lg:col-span-9 space-y-3">
            <div className="no-print flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold">{gridMeta.label} · {gridMeta.cols} cols × {gridMeta.rows} rows</span>
              {totalPages > 1 && (
                <div className="inline-flex items-center gap-2">
                  <button type="button" onClick={() => setPageIdx((i) => Math.max(0, i - 1))} className="px-2 py-1 border rounded-lg cursor-pointer">Prev</button>
                  <span className="font-mono">Page {safePageIdx + 1} / {totalPages}</span>
                  <button type="button" onClick={() => setPageIdx((i) => Math.min(totalPages - 1, i + 1))} className="px-2 py-1 border rounded-lg cursor-pointer">Next</button>
                </div>
              )}
            </div>

            <div className="print-area bg-white text-slate-900 border border-slate-200 shadow-lg rounded-xl p-4 sm:p-5 overflow-auto">
              <div
                className="grid mx-auto justify-center"
                style={{
                  gridTemplateColumns: gridMeta.cardWMm
                    ? `repeat(${gridMeta.cols}, ${gridMeta.cardWMm}mm)`
                    : `repeat(${gridMeta.cols}, minmax(0, 1fr))`,
                  gap: sheetPreset === 'grid-3x9' ? '6px' : '4mm',
                }}
              >
                {pageCards.map((entry, idx) => (
                  <div
                    key={`${entry.person.id}-${entry.side}-${idx}`}
                    className={`overflow-hidden bg-white ${roundedCorners ? 'rounded-md' : ''} ${cutLines ? 'border border-dashed border-slate-400' : 'border border-slate-200'}`}
                    style={
                      gridMeta.cardWMm && gridMeta.cardHMm
                        ? { width: `${gridMeta.cardWMm}mm`, height: `${gridMeta.cardHMm}mm` }
                        : { aspectRatio: orientation === 'horizontal' ? '85.6 / 54' : sheetPreset === 'grid-3x9' ? '85.6 / 54' : '54 / 85.6' }
                    }
                  >
                    {entry.side === 'front' ? (
                      <IdCardFrontFace
                        org={org}
                        person={entry.person}
                        template={activeTemplate}
                        orientation={sheetPreset === 'grid-3x9' ? 'horizontal' : orientation}
                        labels={cardLabels}
                        compact={sheetPreset === 'grid-3x9' || gridMeta.rows >= 6}
                      />
                    ) : (
                      <IdCardBackFace
                        org={org}
                        person={entry.person}
                        template={activeTemplate}
                        orientation={sheetPreset === 'grid-3x9' ? 'horizontal' : orientation}
                        compact={sheetPreset === 'grid-3x9' || gridMeta.rows >= 6}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
