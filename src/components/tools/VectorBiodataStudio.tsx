import React, { useEffect, useState } from 'react';
import { Printer, Upload, ChevronDown, ChevronUp, LayoutGrid, FileText } from 'lucide-react';
import { readFileAsDataUrl } from './ToolShell';
import {
  CrescentEmblem,
  CrossEmblem,
  EkOnkarEmblem,
  FloralCrest,
  GaneshaEmblem,
  OmEmblem,
  OrnateCorner,
} from './VectorArt';
import type { SaveableToolProps } from './CardResumeTools';

const INPUT_CLASS =
  'w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600';
const LABEL_CLASS = 'block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5';

interface BiodataTheme {
  id: string;
  name: string;
  bg: string;
  border: string;
  accent: string;
  text: string;
}

const BIODATA_THEMES: BiodataTheme[] = [
  { id: 'classic-maroon', name: 'शाही मैरून पारंपरिक', bg: '#f6ede2', border: '#7f1d1d', accent: '#7f1d1d', text: '#2b1810' },
  { id: 'royal-gold', name: 'गोल्डन पार्चमेंट', bg: '#fcf6ea', border: '#9a7128', accent: '#854d0e', text: '#3b240c' },
  { id: 'peacock-teal', name: 'मोरपंखी बॉर्डर', bg: '#f0f9f9', border: '#0f766e', accent: '#115e59', text: '#134e4a' },
  { id: 'emerald-nikah', name: 'पन्ना हरा बॉर्डर', bg: '#f0fdf4', border: '#065f46', accent: '#047857', text: '#064e3b' },
  { id: 'lotus-rose', name: 'गुलाब बॉर्डर', bg: '#fff1f2', border: '#9f1239', accent: '#881337', text: '#4c0519' },
  { id: 'navy-minimal', name: 'रॉयल नेवी क्लासिक', bg: '#f8fafc', border: '#1e3a8a', accent: '#1d4ed8', text: '#0f172a' },
];

type Community = 'hindu' | 'muslim' | 'sikh' | 'christian' | 'jain' | 'neutral';

const COMMUNITY_CONFIG: Record<Community, { label: string; invocationHi: string; invocationEn: string }> = {
  hindu: { label: 'Hindu', invocationHi: '|| श्री गणेशाय नमः ||', invocationEn: '|| Shri Ganeshaya Namah ||' },
  muslim: { label: 'Muslim', invocationHi: 'बिस्मिल्लाहिर रहमानिर रहीम', invocationEn: 'In the name of Allah' },
  sikh: { label: 'Sikh', invocationHi: 'ੴ सतनाम श्री वाहेगुरु', invocationEn: 'Ik Onkar Satnam Waheguru' },
  christian: { label: 'Christian', invocationHi: 'प्रभु यीशु की कृपा से', invocationEn: 'By the Grace of God' },
  jain: { label: 'Jain', invocationHi: '|| णमो अरिहंताणं ||', invocationEn: '|| Namo Arihantanam ||' },
  neutral: { label: 'Simple', invocationHi: 'विवाह हेतु परिचय', invocationEn: 'Marriage Profile' },
};

export function VectorBiodataStudio({ initialData, onChangeData, onExport }: SaveableToolProps) {
  const [sidebarTab, setSidebarTab] = useState<'details' | 'designs'>('details');
  const [lang, setLang] = useState<'hi' | 'en'>((initialData?.lang as 'hi' | 'en') || 'hi');
  const [themeId, setThemeId] = useState(String(initialData?.themeId || BIODATA_THEMES[0].id));
  const [community, setCommunity] = useState<Community>((initialData?.community as Community) || 'hindu');
  const [showPhoto, setShowPhoto] = useState(true);
  const [photo, setPhoto] = useState<string | null>(null);
  const [openSec, setOpenSec] = useState<'personal' | 'kundali' | 'edu' | 'family' | 'contact'>('personal');

  // Personal
  const [name, setName] = useState(String(initialData?.name || 'राहुल कुमार शर्मा'));
  const [dob, setDob] = useState(String(initialData?.dob || '15 अगस्त 1998'));
  const [tob, setTob] = useState(String(initialData?.tob || 'प्रातः 07:35 बजे'));
  const [pob, setPob] = useState(String(initialData?.pob || 'पटना, बिहार'));
  const [height, setHeight] = useState(String(initialData?.height || '5 फुट 9 इंच'));
  const [bloodGroup, setBloodGroup] = useState(String(initialData?.bloodGroup || 'B+'));
  const [marital, setMarital] = useState(String(initialData?.marital || 'अविवाहित'));
  const [caste, setCaste] = useState(String(initialData?.caste || 'ब्राह्मण'));
  const [hobbies, setHobbies] = useState(String(initialData?.hobbies || 'क्रिकेट, संगीत, यात्रा'));

  // Kundali
  const [rashi, setRashi] = useState(String(initialData?.rashi || 'सिंह'));
  const [nakshatra, setNakshatra] = useState(String(initialData?.nakshatra || 'मघा'));
  const [gotra, setGotra] = useState(String(initialData?.gotra || 'भारद्वाज'));
  const [manglik, setManglik] = useState(String(initialData?.manglik || 'नहीं'));

  // Education & Career
  const [education, setEducation] = useState(String(initialData?.education || 'बी.टेक (कंप्यूटर साइंस)'));
  const [occupation, setOccupation] = useState(String(initialData?.occupation || 'सॉफ्टवेयर इंजीनियर'));
  const [company, setCompany] = useState(String(initialData?.company || 'प्राइवेट कंपनी, नोएडा'));
  const [income, setIncome] = useState(String(initialData?.income || '9 लाख रुपये वार्षिक'));

  // Family
  const [father, setFather] = useState(String(initialData?.father || 'श्री सुरेश शर्मा'));
  const [fatherJob, setFatherJob] = useState(String(initialData?.fatherJob || 'सरकारी शिक्षक'));
  const [mother, setMother] = useState(String(initialData?.mother || 'श्रीमती सुनीता शर्मा'));
  const [motherJob, setMotherJob] = useState(String(initialData?.motherJob || 'गृहिणी'));
  const [siblings, setSiblings] = useState(String(initialData?.siblings || '1 भाई (विवाहित), 1 बहन (अविवाहित)'));
  const [mama, setMama] = useState(String(initialData?.mama || 'श्री अनिल मिश्रा, गया'));
  const [nativePlace, setNativePlace] = useState(String(initialData?.nativePlace || 'ग्राम रामपुर, जिला पटना'));

  // Contact
  const [contactPerson, setContactPerson] = useState(String(initialData?.contactPerson || 'श्री सुरेश शर्मा (पिता)'));
  const [phone, setPhone] = useState(String(initialData?.phone || '98765 00000'));
  const [address, setAddress] = useState(String(initialData?.address || 'मकान नं. 12, गांधी नगर, पटना – 800001'));

  useEffect(() => {
    onChangeData?.(
      { lang, themeId, community, name, dob, tob, pob, height, bloodGroup, marital, caste, hobbies, rashi, nakshatra, gotra, manglik, education, occupation, company, income, father, fatherJob, mother, motherJob, siblings, mama, nativePlace, contactPerson, phone, address },
      `Biodata — ${name}`
    );
  }, [lang, themeId, community, name, dob, tob, pob, height, bloodGroup, marital, caste, hobbies, rashi, nakshatra, gotra, manglik, education, occupation, company, income, father, fatherJob, mother, motherJob, siblings, mama, nativePlace, contactPerson, phone, address, onChangeData]);

  const theme = BIODATA_THEMES.find((t) => t.id === themeId) || BIODATA_THEMES[0];
  const comm = COMMUNITY_CONFIG[community];

  const labels =
    lang === 'hi'
      ? {
          title: 'बायोडाटा',
          secPersonal: 'व्यक्तिगत विवरण',
          secKundali: 'कुंडली विवरण',
          secEdu: 'शिक्षा एवं व्यवसाय',
          secFamily: 'पारिवारिक विवरण',
          secContact: 'संपर्क',
          name: 'नाम',
          dob: 'जन्म तिथि',
          tob: 'जन्म समय',
          pob: 'जन्म स्थान',
          height: 'कद',
          bg: 'रक्त समूह',
          marital: 'वैवाहिक स्थिति',
          caste: 'जाति / उपजाति',
          hobbies: 'रुचियाँ',
          rashi: 'राशि',
          nakshatra: 'नक्षत्र',
          gotra: 'गोत्र',
          manglik: 'मांगलिक',
          edu: 'शिक्षा',
          job: 'पेशा',
          company: 'कंपनी / शहर',
          income: 'वार्षिक आय',
          father: 'पिता का नाम',
          fJob: 'पिता का पेशा',
          mother: 'माता का नाम',
          mJob: 'माता का पेशा',
          sib: 'भाई / बहन',
          mama: 'मामा / ननिहाल',
          native: 'मूल निवास',
          cp: 'संपर्क सूत्र',
          mob: 'मोबाइल नंबर',
          addr: 'पता',
        }
      : {
          title: 'BIODATA',
          secPersonal: 'Personal Details',
          secKundali: 'Horoscope / Kundali',
          secEdu: 'Education & Career',
          secFamily: 'Family Details',
          secContact: 'Contact Details',
          name: 'Full Name',
          dob: 'Date of Birth',
          tob: 'Time of Birth',
          pob: 'Place of Birth',
          height: 'Height',
          bg: 'Blood Group',
          marital: 'Marital Status',
          caste: 'Caste / Sub-caste',
          hobbies: 'Hobbies',
          rashi: 'Rashi',
          nakshatra: 'Nakshatra',
          gotra: 'Gotra',
          manglik: 'Manglik',
          edu: 'Education',
          job: 'Occupation',
          company: 'Company / City',
          income: 'Annual Income',
          father: "Father's Name",
          fJob: "Father's Job",
          mother: "Mother's Name",
          mJob: "Mother's Job",
          sib: 'Siblings',
          mama: 'Maternal Uncle',
          native: 'Native Place',
          cp: 'Contact Person',
          mob: 'Mobile No.',
          addr: 'Address',
        };

  const renderEmblem = () => {
    if (community === 'muslim') return <CrescentEmblem color={theme.accent} className="w-11 h-11 mx-auto" />;
    if (community === 'sikh') return <EkOnkarEmblem color={theme.accent} className="w-11 h-11 mx-auto" />;
    if (community === 'christian') return <CrossEmblem color={theme.accent} className="w-10 h-10 mx-auto" />;
    if (community === 'jain') return <OmEmblem color={theme.accent} className="w-11 h-11 mx-auto" />;
    if (community === 'neutral') return <FloralCrest color={theme.accent} className="w-24 h-6 mx-auto" />;
    return <GaneshaEmblem color={theme.accent} className="w-12 h-12 mx-auto" />;
  };

  const AccordionHeader = ({ id, title }: { id: typeof openSec; title: string }) => (
    <button
      type="button"
      onClick={() => setOpenSec(id)}
      className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold bg-slate-50 dark:bg-slate-800/70 rounded-lg text-slate-800 dark:text-slate-200 cursor-pointer"
    >
      <span>{title}</span>
      {openSec === id ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
    </button>
  );

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5">
        <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setLang('hi')}
            className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${lang === 'hi' ? 'bg-white dark:bg-slate-900 shadow-sm' : ''}`}
          >
            हिंदी
          </button>
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${lang === 'en' ? 'bg-white dark:bg-slate-900 shadow-sm' : ''}`}
          >
            English
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            window.print();
            onExport?.(`Printed marriage biodata for ${name}`);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          Download / Print A4
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Rail: Details & Designs */}
        <div className="lg:col-span-4 no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="grid grid-cols-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setSidebarTab('details')}
              className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold border-b-2 cursor-pointer ${
                sidebarTab === 'details' ? 'border-rose-600 text-rose-700 bg-white dark:bg-slate-900' : 'border-transparent text-slate-600'
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> Details
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab('designs')}
              className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold border-b-2 cursor-pointer ${
                sidebarTab === 'designs' ? 'border-rose-600 text-rose-700 bg-white dark:bg-slate-900' : 'border-transparent text-slate-600'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Designs ({BIODATA_THEMES.length})
            </button>
          </div>

          <div className="p-4 max-h-[680px] overflow-y-auto space-y-3">
            {sidebarTab === 'designs' ? (
              <div className="grid grid-cols-2 gap-3">
                {BIODATA_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeId(t.id)}
                    className={`p-1.5 rounded-xl border-2 text-left cursor-pointer ${
                      themeId === t.id ? 'border-rose-600 bg-rose-50/40' : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div
                      className="aspect-[3/4] rounded border-4 border-double p-2 flex flex-col items-center justify-center gap-1.5"
                      style={{ backgroundColor: t.bg, borderColor: t.border }}
                    >
                      <div className="w-5 h-5 rounded-full" style={{ backgroundColor: t.accent, opacity: 0.7 }} />
                      <div className="w-10 h-1 rounded" style={{ backgroundColor: t.accent }} />
                      <div className="w-full space-y-1 pt-1">
                        <div className="h-1 rounded bg-slate-300 w-full" />
                        <div className="h-1 rounded bg-slate-300 w-4/5" />
                        <div className="h-1 rounded bg-slate-300 w-full" />
                      </div>
                    </div>
                    <div className="text-[11px] font-semibold mt-1 truncate">{t.name}</div>
                  </button>
                ))}
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
                  <label className="w-16 h-20 rounded-lg border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-[10px] text-slate-500 cursor-pointer overflow-hidden shrink-0 hover:border-rose-500">
                    {photo ? <img src={photo} alt="Profile" className="w-full h-full object-cover" /> : <><Upload className="w-4 h-4 mb-0.5" /><span>Photo</span></>}
                    <input type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setPhoto(await readFileAsDataUrl(e.target.files[0]))} className="hidden" />
                  </label>
                  <div className="flex-1 space-y-1.5">
                    <div>
                      <label className={LABEL_CLASS}>Community</label>
                      <select value={community} onChange={(e) => setCommunity(e.target.value as Community)} className={INPUT_CLASS}>
                        {Object.entries(COMMUNITY_CONFIG).map(([k, v]) => (
                          <option key={k} value={k}>{v.label}</option>
                        ))}
                      </select>
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
                      <input type="checkbox" checked={showPhoto} onChange={(e) => setShowPhoto(e.target.checked)} className="accent-rose-600" />
                      <span>Photo box on page</span>
                    </label>
                  </div>
                </div>

                <AccordionHeader id="personal" title={labels.secPersonal} />
                {openSec === 'personal' && (
                  <div className="grid grid-cols-2 gap-2 px-1 pb-2">
                    <div className="col-span-2"><label className={LABEL_CLASS}>{labels.name}</label><input value={name} onChange={(e) => setName(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.dob}</label><input value={dob} onChange={(e) => setDob(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.tob}</label><input value={tob} onChange={(e) => setTob(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.pob}</label><input value={pob} onChange={(e) => setPob(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.height}</label><input value={height} onChange={(e) => setHeight(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.bg}</label><input value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.marital}</label><input value={marital} onChange={(e) => setMarital(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.caste}</label><input value={caste} onChange={(e) => setCaste(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.hobbies}</label><input value={hobbies} onChange={(e) => setHobbies(e.target.value)} className={INPUT_CLASS} /></div>
                  </div>
                )}

                <AccordionHeader id="kundali" title={labels.secKundali} />
                {openSec === 'kundali' && (
                  <div className="grid grid-cols-2 gap-2 px-1 pb-2">
                    <div><label className={LABEL_CLASS}>{labels.rashi}</label><input value={rashi} onChange={(e) => setRashi(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.nakshatra}</label><input value={nakshatra} onChange={(e) => setNakshatra(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.gotra}</label><input value={gotra} onChange={(e) => setGotra(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.manglik}</label><input value={manglik} onChange={(e) => setManglik(e.target.value)} className={INPUT_CLASS} /></div>
                  </div>
                )}

                <AccordionHeader id="edu" title={labels.secEdu} />
                {openSec === 'edu' && (
                  <div className="space-y-2 px-1 pb-2">
                    <div><label className={LABEL_CLASS}>{labels.edu}</label><input value={education} onChange={(e) => setEducation(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.job}</label><input value={occupation} onChange={(e) => setOccupation(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.company}</label><input value={company} onChange={(e) => setCompany(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.income}</label><input value={income} onChange={(e) => setIncome(e.target.value)} className={INPUT_CLASS} /></div>
                  </div>
                )}

                <AccordionHeader id="family" title={labels.secFamily} />
                {openSec === 'family' && (
                  <div className="grid grid-cols-2 gap-2 px-1 pb-2">
                    <div><label className={LABEL_CLASS}>{labels.father}</label><input value={father} onChange={(e) => setFather(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.fJob}</label><input value={fatherJob} onChange={(e) => setFatherJob(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.mother}</label><input value={mother} onChange={(e) => setMother(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.mJob}</label><input value={motherJob} onChange={(e) => setMotherJob(e.target.value)} className={INPUT_CLASS} /></div>
                    <div className="col-span-2"><label className={LABEL_CLASS}>{labels.sib}</label><input value={siblings} onChange={(e) => setSiblings(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.mama}</label><input value={mama} onChange={(e) => setMama(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.native}</label><input value={nativePlace} onChange={(e) => setNativePlace(e.target.value)} className={INPUT_CLASS} /></div>
                  </div>
                )}

                <AccordionHeader id="contact" title={labels.secContact} />
                {openSec === 'contact' && (
                  <div className="space-y-2 px-1 pb-2">
                    <div><label className={LABEL_CLASS}>{labels.cp}</label><input value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.mob}</label><input value={phone} onChange={(e) => setPhone(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>{labels.addr}</label><textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} className={INPUT_CLASS} /></div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right Ornate A4 Biodata Live Canvas */}
        <div className="lg:col-span-8 print-area flex justify-center bg-slate-100/80 dark:bg-slate-950 p-4 sm:p-8 rounded-xl border border-slate-200 dark:border-slate-800">
          <div
            className="relative w-full max-w-[600px] min-h-[790px] p-8 sm:p-10 shadow-2xl"
            style={{ backgroundColor: theme.bg, color: theme.text }}
          >
            {/* Outer Double Border */}
            <div className="absolute inset-2.5 border-2 pointer-events-none" style={{ borderColor: theme.border }} />
            <div className="absolute inset-4 border pointer-events-none opacity-75" style={{ borderColor: theme.border }} />

            {/* 4 Vector Floral Corners */}
            <OrnateCorner color={theme.border} className="absolute top-2.5 left-2.5 w-16 h-16 pointer-events-none" />
            <OrnateCorner color={theme.border} className="absolute top-2.5 right-2.5 w-16 h-16 rotate-90 pointer-events-none" />
            <OrnateCorner color={theme.border} className="absolute bottom-2.5 right-2.5 w-16 h-16 rotate-180 pointer-events-none" />
            <OrnateCorner color={theme.border} className="absolute bottom-2.5 left-2.5 w-16 h-16 -rotate-90 pointer-events-none" />

            {/* Header */}
            <div className="relative z-10 text-center space-y-1 pb-4">
              {renderEmblem()}
              <p className="text-xs font-semibold pt-0.5" style={{ color: theme.accent }}>
                {lang === 'hi' ? comm.invocationHi : comm.invocationEn}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-wide" style={{ color: theme.accent }}>
                {labels.title}
              </h2>
            </div>

            {/* Personal Details + Photo Box */}
            <div className="relative z-10 grid grid-cols-12 gap-4 items-start">
              <div className={showPhoto ? 'col-span-8 space-y-1.5 text-xs sm:text-sm' : 'col-span-12 space-y-1.5 text-xs sm:text-sm'}>
                <div className="flex items-center gap-2 pb-1">
                  <span className="font-bold text-sm" style={{ color: theme.accent }}>{labels.secPersonal}</span>
                  <span className="h-px flex-1 opacity-40" style={{ backgroundColor: theme.accent }} />
                </div>
                {[
                  [labels.name, name],
                  [labels.dob, dob],
                  [labels.tob, tob],
                  [labels.pob, pob],
                  [labels.height, height],
                  [labels.bg, bloodGroup],
                  [labels.marital, marital],
                  [labels.caste, caste],
                  [labels.hobbies, hobbies],
                ].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-5 gap-1">
                    <span className="col-span-2 font-semibold" style={{ color: theme.accent }}>{k}</span>
                    <span className="col-span-3">: {v}</span>
                  </div>
                ))}
              </div>

              {showPhoto && (
                <div className="col-span-4 flex justify-end pt-5">
                  <label
                    className="w-28 h-36 sm:w-32 sm:h-40 border-2 border-dashed flex items-center justify-center bg-white/50 overflow-hidden cursor-pointer"
                    style={{ borderColor: theme.border }}
                  >
                    {photo ? <img src={photo} alt={name} className="w-full h-full object-cover" /> : <span className="text-xs font-medium opacity-70">+ Photo</span>}
                    <input type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setPhoto(await readFileAsDataUrl(e.target.files[0]))} className="hidden no-print" />
                  </label>
                </div>
              )}
            </div>

            {/* Two-Column Middle: Kundali & Education */}
            <div className="relative z-10 grid grid-cols-2 gap-6 mt-6 text-xs sm:text-sm">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 pb-1">
                  <span className="font-bold text-sm" style={{ color: theme.accent }}>{labels.secKundali}</span>
                  <span className="h-px flex-1 opacity-40" style={{ backgroundColor: theme.accent }} />
                </div>
                {[[labels.rashi, rashi], [labels.nakshatra, nakshatra], [labels.gotra, gotra], [labels.manglik, manglik]].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-5 gap-1">
                    <span className="col-span-2 font-semibold" style={{ color: theme.accent }}>{k}</span>
                    <span className="col-span-3">: {v}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 pb-1">
                  <span className="font-bold text-sm" style={{ color: theme.accent }}>{labels.secEdu}</span>
                  <span className="h-px flex-1 opacity-40" style={{ backgroundColor: theme.accent }} />
                </div>
                {[[labels.edu, education], [labels.job, occupation], [labels.company, company], [labels.income, income]].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-5 gap-1">
                    <span className="col-span-2 font-semibold" style={{ color: theme.accent }}>{k}</span>
                    <span className="col-span-3">: {v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Two-Column Bottom: Family & Contact */}
            <div className="relative z-10 grid grid-cols-2 gap-6 mt-6 text-xs sm:text-sm">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 pb-1">
                  <span className="font-bold text-sm" style={{ color: theme.accent }}>{labels.secFamily}</span>
                  <span className="h-px flex-1 opacity-40" style={{ backgroundColor: theme.accent }} />
                </div>
                {[[labels.father, father], [labels.fJob, fatherJob], [labels.mother, mother], [labels.mJob, motherJob], [labels.sib, siblings], [labels.mama, mama], [labels.native, nativePlace]].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-5 gap-1">
                    <span className="col-span-2 font-semibold" style={{ color: theme.accent }}>{k}</span>
                    <span className="col-span-3">: {v}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 pb-1">
                  <span className="font-bold text-sm" style={{ color: theme.accent }}>{labels.secContact}</span>
                  <span className="h-px flex-1 opacity-40" style={{ backgroundColor: theme.accent }} />
                </div>
                {[[labels.cp, contactPerson], [labels.mob, phone], [labels.addr, address]].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-5 gap-1">
                    <span className="col-span-2 font-semibold" style={{ color: theme.accent }}>{k}</span>
                    <span className="col-span-3">: {v}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 pt-8 flex justify-center">
              <FloralCrest color={theme.accent} className="w-32 h-7 opacity-70" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
