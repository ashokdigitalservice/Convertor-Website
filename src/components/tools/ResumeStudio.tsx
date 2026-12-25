import React, { useEffect, useState } from 'react';
import {
  Printer,
  Upload,
  Plus,
  User,
  FileText,
  GraduationCap,
  Briefcase,
  Zap,
  Award,
  Star,
  Globe,
  Sun,
  IdCard,
  ShieldCheck,
  RotateCcw,
  Eye,
  EyeOff,
} from 'lucide-react';
import { readFileAsDataUrl } from './ToolShell';
import type { SaveableToolProps } from './CardResumeTools';

type ResumeTemplate = 'classic' | 'minimal' | 'elegant' | 'modern' | 'banner' | 'ribbon';
type HeadingStyle = 'template' | 'line' | 'sidebar' | 'band' | 'box';
type SectionKey =
  | 'contact'
  | 'objective'
  | 'education'
  | 'experience'
  | 'skills'
  | 'courses'
  | 'achievements'
  | 'languages'
  | 'hobbies'
  | 'personal'
  | 'declaration';

const COLOUR_SWATCHES = [
  '#1e293b',
  '#1d4ed8',
  '#0f766e',
  '#065f46',
  '#9f1239',
  '#7c2d12',
  '#6d28d9',
  '#3730a3',
  '#b45309',
  '#334155',
];

const TEMPLATES: Array<{ id: ResumeTemplate; label: string }> = [
  { id: 'classic', label: 'Classic' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'elegant', label: 'Elegant' },
  { id: 'modern', label: 'Modern' },
  { id: 'banner', label: 'Banner' },
  { id: 'ribbon', label: 'Ribbon' },
];

const OUTLINE_ITEMS: Array<{ key: SectionKey; label: string; Icon: React.ElementType }> = [
  { key: 'contact', label: 'Name & contact', Icon: User },
  { key: 'objective', label: 'Career Objective', Icon: FileText },
  { key: 'education', label: 'Education', Icon: GraduationCap },
  { key: 'experience', label: 'Work Experience', Icon: Briefcase },
  { key: 'skills', label: 'Skills', Icon: Zap },
  { key: 'courses', label: 'Courses & Certificates', Icon: Award },
  { key: 'achievements', label: 'Achievements', Icon: Star },
  { key: 'languages', label: 'Languages', Icon: Globe },
  { key: 'hobbies', label: 'Hobbies', Icon: Sun },
  { key: 'personal', label: 'Personal Details', Icon: IdCard },
  { key: 'declaration', label: 'Declaration', Icon: ShieldCheck },
];

const INPUT_CLS =
  'w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-600';

export function ResumeStudio({ initialData, onChangeData, onExport }: SaveableToolProps) {
  const [docMode, setDocMode] = useState<'resume' | 'cover'>('resume');
  const [activeSection, setActiveSection] = useState<SectionKey>('contact');
  const [hiddenSections, setHiddenSections] = useState<Record<string, boolean>>({});

  // Look & Typography controls matching screenshot
  const [template, setTemplate] = useState<ResumeTemplate>((initialData?.template as ResumeTemplate) || 'ribbon');
  const [accent, setAccent] = useState(String(initialData?.accent || '#9f1239'));
  const [fontFamily, setFontFamily] = useState<'sans' | 'serif' | 'mono'>('sans');
  const [textSize, setTextSize] = useState(10.5);
  const [lineSpacing, setLineSpacing] = useState(1.4);
  const [sectionGap, setSectionGap] = useState(100);
  const [margins, setMargins] = useState(100);
  const [capsHeadings, setCapsHeadings] = useState(true);
  const [headingStyle, setHeadingStyle] = useState<HeadingStyle>('template');

  // Content fields
  const [photo, setPhoto] = useState<string | null>(null);
  const [fullName, setFullName] = useState(String(initialData?.fullName || 'Priya Sharma'));
  const [jobTitle, setJobTitle] = useState(String(initialData?.title || 'Computer Operator'));
  const [phone, setPhone] = useState(String(initialData?.phone || '+91 98765 43210'));
  const [email, setEmail] = useState(String(initialData?.email || 'priya.sharma@gmail.com'));
  const [address, setAddress] = useState(String(initialData?.address || 'Jaipur, Rajasthan'));
  const [linkText, setLinkText] = useState(String(initialData?.linkText || 'LinkedIn / portfolio (optional)'));

  const [objective, setObjective] = useState(
    String(
      initialData?.summary ||
        'To work as a computer operator where my typing speed, MS Office and data-entry skills help the office run smoothly and accurately.'
    )
  );
  const [education, setEducation] = useState(
    String(
      initialData?.education ||
        'B.Com | Govt. Commerce College, Jaipur · University of Rajasthan · 68% | 2023\n12th (Commerce) | Govt. Sr. Sec. School, Sanganer · RBSE · 74% | 2020\n10th | Govt. Sr. Sec. School, Sanganer · RBSE · 81% | 2018'
    )
  );
  const [experience, setExperience] = useState(
    String(
      initialData?.experience ||
        'Data Entry Operator | Shree Ram Traders, Jaipur | Jul 2023 – Present\n• Enter daily sales and purchase bills in Tally Prime\n• Make GST invoices and keep customer records in Excel\n• Handle phone calls, email and office files'
    )
  );
  const [skills, setSkills] = useState(
    String(
      initialData?.skills ||
        'MS Word, MS Excel, Tally Prime, GST Billing, Typing – English, Typing – Hindi, Internet & Email, Communication'
    )
  );
  const [courses, setCourses] = useState(
    'CCC (Course on Computer Concepts) | NIELIT | 2021\nTally Prime with GST | City Computer Institute | 2022'
  );
  const [achievements, setAchievements] = useState(
    'Secured 95% accuracy in Hindi & English typing test\nHandled 100+ daily billing records with zero errors'
  );
  const [languages, setLanguages] = useState('Hindi (Fluent), English (Working proficiency)');
  const [hobbies, setHobbies] = useState('Reading, Learning new software, Music');
  const [personalDetails, setPersonalDetails] = useState(
    'Father’s Name: Shri Mahesh Sharma\nDate of Birth: 14 August 2001\nGender: Female  |  Marital Status: Unmarried\nNationality: Indian'
  );
  const [declaration, setDeclaration] = useState(
    'I hereby declare that all the information provided above is true and correct to the best of my knowledge and belief.'
  );

  // Cover letter state
  const [coverRecipient, setCoverRecipient] = useState('The HR Manager\nABC Enterprises, Jaipur');
  const [coverSubject, setCoverSubject] = useState('Application for the post of Computer Operator');
  const [coverBody, setCoverBody] = useState(
    'Dear Sir/Madam,\n\nI am writing to express my interest in the Computer Operator position at your organization. With hands-on experience in MS Office, Tally Prime, GST billing, and bilingual typing, I am confident in my ability to contribute effectively to your daily operations.\n\nI have attached my resume for your review and would welcome the opportunity to discuss how my skills align with your needs.\n\nThank you for your time and consideration.'
  );

  useEffect(() => {
    onChangeData?.(
      { template, accent, fullName, title: jobTitle, phone, email, address, summary: objective, education, experience, skills },
      `Resume — ${fullName}`
    );
  }, [template, accent, fullName, jobTitle, phone, email, address, objective, education, experience, skills, onChangeData]);

  const toggleSection = (key: SectionKey) => {
    setHiddenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resetDemo = () => {
    setFullName('');
    setJobTitle('');
    setPhone('');
    setEmail('');
    setAddress('');
    setObjective('');
  };

  const renderSectionHeading = (title: string) => {
    const label = capsHeadings ? title.toUpperCase() : title;
    const style = headingStyle === 'template' ? (template === 'ribbon' ? 'band' : template === 'modern' ? 'sidebar' : 'line') : headingStyle;

    if (style === 'band') {
      return (
        <div
          className="inline-block px-3 py-0.5 rounded-full text-white font-bold tracking-wide mb-2"
          style={{ backgroundColor: accent, fontSize: `${Math.max(9.5, textSize - 0.5)}pt` }}
        >
          {label}
        </div>
      );
    }
    if (style === 'sidebar') {
      return (
        <div
          className="pl-2.5 border-l-4 font-bold tracking-wide mb-2"
          style={{ borderColor: accent, color: accent, fontSize: `${Math.max(10, textSize)}pt` }}
        >
          {label}
        </div>
      );
    }
    if (style === 'box') {
      return (
        <div
          className="inline-block px-2.5 py-0.5 border font-bold tracking-wide mb-2"
          style={{ borderColor: accent, color: accent, fontSize: `${Math.max(9.5, textSize - 0.5)}pt` }}
        >
          {label}
        </div>
      );
    }
    return (
      <div
        className="pb-1 mb-2 border-b font-bold tracking-wide"
        style={{ borderColor: `${accent}66`, color: accent, fontSize: `${Math.max(10, textSize)}pt` }}
      >
        {label}
      </div>
    );
  };

  const gapPx = Math.round((18 * sectionGap) / 100);
  const padPx = Math.round((34 * margins) / 100);
  const fontClass = fontFamily === 'serif' ? 'font-serif' : fontFamily === 'mono' ? 'font-mono' : 'font-sans';

  const skillItems = skills
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="space-y-3">
      {/* Studio Top Bar matching screenshot */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-2">
        <div className="flex items-center gap-2">
          <div className="flex gap-0.5 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-bold">
            <button
              type="button"
              onClick={() => setDocMode('resume')}
              className={`px-3 py-1 rounded-md cursor-pointer ${docMode === 'resume' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500'}`}
            >
              Resume
            </button>
            <button
              type="button"
              onClick={() => setDocMode('cover')}
              className={`px-3 py-1 rounded-md cursor-pointer ${docMode === 'cover' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500'}`}
            >
              Cover letter
            </button>
          </div>
          <span className="hidden sm:inline text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
            Saved on this device
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetDemo}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> New
          </button>
          <button
            type="button"
            onClick={() => {
              window.print();
              onExport?.(`Printed ${docMode} for ${fullName || 'Applicant'}`);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs sm:text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Download PDF
          </button>
        </div>
      </div>

      {/* 3-COLUMN STUDIO LAYOUT: LEFT OUTLINE | CENTER LIVE A4 | RIGHT LOOK PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT OUTLINE & SECTION EDITOR */}
        <div className="lg:col-span-3 no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 space-y-3 lg:sticky lg:top-20 max-h-[82vh] overflow-y-auto">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 px-1">
            Outline
          </div>

          <div className="space-y-0.5">
            {OUTLINE_ITEMS.map(({ key, label, Icon }) => {
              const active = activeSection === key;
              const isHidden = hiddenSections[key];
              return (
                <div
                  key={key}
                  className={`flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl text-xs transition-colors ${
                    active ? 'bg-violet-50 dark:bg-violet-950/40 text-violet-800 dark:text-violet-300 font-bold' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveSection(key)}
                    className="flex items-center gap-2 flex-1 text-left cursor-pointer truncate"
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0 opacity-75" />
                    <span className="truncate">{label}</span>
                  </button>
                  {key !== 'contact' && (
                    <button
                      type="button"
                      onClick={() => toggleSection(key)}
                      className="p-0.5 text-slate-400 hover:text-violet-700 cursor-pointer"
                      aria-label="Toggle section visibility"
                    >
                      {isHidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Focused Section Quick Editor */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="text-[11px] font-bold text-violet-700 dark:text-violet-400">
              Edit: {OUTLINE_ITEMS.find((i) => i.key === activeSection)?.label}
            </div>

            {activeSection === 'contact' && (
              <div className="space-y-2">
                <label className="flex items-center justify-center gap-1.5 py-2 border border-dashed border-violet-300 rounded-lg text-[11px] font-semibold text-violet-700 cursor-pointer hover:bg-violet-50">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{photo ? 'Change Photo' : 'Upload Photo'}</span>
                  <input type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setPhoto(await readFileAsDataUrl(e.target.files[0]))} className="hidden" />
                </label>
                <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Name" className={INPUT_CLS} />
                <input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Job Role / Title" className={INPUT_CLS} />
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className={INPUT_CLS} />
                <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className={INPUT_CLS} />
                <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="City, State" className={INPUT_CLS} />
                <input value={linkText} onChange={(e) => setLinkText(e.target.value)} placeholder="LinkedIn / Portfolio" className={INPUT_CLS} />
              </div>
            )}
            {activeSection === 'objective' && <textarea rows={4} value={objective} onChange={(e) => setObjective(e.target.value)} className={INPUT_CLS} />}
            {activeSection === 'education' && <textarea rows={5} value={education} onChange={(e) => setEducation(e.target.value)} placeholder="Degree | School | Year" className={INPUT_CLS} />}
            {activeSection === 'experience' && <textarea rows={6} value={experience} onChange={(e) => setExperience(e.target.value)} className={INPUT_CLS} />}
            {activeSection === 'skills' && <textarea rows={4} value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Comma separated skills" className={INPUT_CLS} />}
            {activeSection === 'courses' && <textarea rows={4} value={courses} onChange={(e) => setCourses(e.target.value)} className={INPUT_CLS} />}
            {activeSection === 'achievements' && <textarea rows={4} value={achievements} onChange={(e) => setAchievements(e.target.value)} className={INPUT_CLS} />}
            {activeSection === 'languages' && <input value={languages} onChange={(e) => setLanguages(e.target.value)} className={INPUT_CLS} />}
            {activeSection === 'hobbies' && <input value={hobbies} onChange={(e) => setHobbies(e.target.value)} className={INPUT_CLS} />}
            {activeSection === 'personal' && <textarea rows={5} value={personalDetails} onChange={(e) => setPersonalDetails(e.target.value)} className={INPUT_CLS} />}
            {activeSection === 'declaration' && <textarea rows={4} value={declaration} onChange={(e) => setDeclaration(e.target.value)} className={INPUT_CLS} />}
          </div>

          {docMode === 'cover' && (
            <div className="pt-3 border-t border-slate-200 space-y-2">
              <div className="text-[11px] font-bold text-slate-700">Cover Letter Content</div>
              <textarea rows={2} value={coverRecipient} onChange={(e) => setCoverRecipient(e.target.value)} className={INPUT_CLS} />
              <input value={coverSubject} onChange={(e) => setCoverSubject(e.target.value)} className={INPUT_CLS} />
              <textarea rows={5} value={coverBody} onChange={(e) => setCoverBody(e.target.value)} className={INPUT_CLS} />
            </div>
          )}
        </div>

        {/* CENTER LIVE A4 RESUME / COVER LETTER */}
        <div className="lg:col-span-6 print-area flex justify-center bg-[#f1eff7] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 sm:p-6 overflow-x-auto">
          <div
            className={`w-full max-w-[680px] min-h-[900px] bg-white text-slate-900 shadow-2xl ${fontClass} overflow-hidden flex flex-col`}
            style={{ fontSize: `${textSize}pt`, lineHeight: lineSpacing }}
          >
            {/* HEADER */}
            {template === 'ribbon' || template === 'banner' || template === 'modern' ? (
              <div
                className="text-white flex items-center gap-5"
                style={{ backgroundColor: accent, padding: `${Math.max(18, padPx * 0.8)}px ${padPx}px` }}
              >
                <label className="w-24 h-24 rounded-full border-2 border-white/60 bg-white/15 shrink-0 flex items-center justify-center overflow-hidden cursor-pointer">
                  {photo ? (
                    <img src={photo} alt={fullName} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-[11px] font-semibold text-white/90">+ Photo</span>
                  )}
                  <input type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setPhoto(await readFileAsDataUrl(e.target.files[0]))} className="hidden no-print" />
                </label>
                <div className="min-w-0 space-y-1">
                  <h1 className="text-3xl font-extrabold leading-tight tracking-tight">{fullName || 'Your Name'}</h1>
                  <div className="text-sm font-semibold opacity-95">{jobTitle || 'Job Title'}</div>
                  <div className="text-[11px] opacity-90 flex flex-wrap gap-x-2.5 gap-y-0.5 pt-0.5">
                    {phone && <span>{phone}</span>}
                    {email && <span>· {email}</span>}
                    {address && <span>· {address}</span>}
                  </div>
                  {linkText && <div className="text-[10.5px] italic opacity-80">· {linkText}</div>}
                </div>
              </div>
            ) : (
              <div
                className="flex items-center justify-between gap-4 border-b-2"
                style={{ borderColor: accent, padding: `${Math.max(18, padPx * 0.8)}px ${padPx}px` }}
              >
                <div className="space-y-1">
                  <h1 className="text-3xl font-extrabold leading-tight" style={{ color: accent }}>{fullName || 'Your Name'}</h1>
                  <div className="text-sm font-semibold text-slate-700">{jobTitle || 'Job Title'}</div>
                  <div className="text-[11px] text-slate-600 flex flex-wrap gap-x-2.5">
                    {phone && <span>{phone}</span>}
                    {email && <span>· {email}</span>}
                    {address && <span>· {address}</span>}
                  </div>
                </div>
                <label className="w-20 h-20 rounded-full border-2 border-dashed border-slate-300 bg-slate-50 shrink-0 flex items-center justify-center overflow-hidden cursor-pointer">
                  {photo ? <img src={photo} alt={fullName} className="w-full h-full object-cover" /> : <span className="text-[10px] text-slate-400">+ Photo</span>}
                  <input type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setPhoto(await readFileAsDataUrl(e.target.files[0]))} className="hidden no-print" />
                </label>
              </div>
            )}

            {/* BODY */}
            {docMode === 'resume' ? (
              <div className="flex-1 flex flex-col" style={{ padding: `${padPx * 0.8}px ${padPx}px`, gap: `${gapPx}px` }}>
                {!hiddenSections.objective && objective && (
                  <section>
                    {renderSectionHeading('Career Objective')}
                    <p className="text-slate-700">{objective}</p>
                  </section>
                )}

                {!hiddenSections.education && education && (
                  <section>
                    {renderSectionHeading('Education')}
                    <div className="space-y-1.5">
                      {education.split('\n').filter(Boolean).map((line, idx) => {
                        const [deg, school, yr] = line.split('|').map((s) => s.trim());
                        return (
                          <div key={idx} className="flex items-start justify-between gap-3">
                            <div>
                              <div className="font-bold text-slate-900">{deg}</div>
                              {school && <div className="text-slate-600 text-[0.92em]">{school}</div>}
                            </div>
                            {yr && <div className="text-slate-500 text-[0.9em] whitespace-nowrap">{yr}</div>}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {!hiddenSections.experience && experience && (
                  <section>
                    {renderSectionHeading('Work Experience')}
                    <div className="space-y-1">
                      {experience.split('\n').filter(Boolean).map((line, idx) => {
                        if (line.includes('|')) {
                          const [role, comp, dates] = line.split('|').map((s) => s.trim());
                          return (
                            <div key={idx} className="flex items-start justify-between gap-3">
                              <div>
                                <div className="font-bold text-slate-900">{role}</div>
                                {comp && <div className="text-slate-600 text-[0.92em]">{comp}</div>}
                              </div>
                              {dates && <div className="text-slate-500 text-[0.9em] whitespace-nowrap">{dates}</div>}
                            </div>
                          );
                        }
                        return <div key={idx} className="text-slate-700 pl-2">{line}</div>;
                      })}
                    </div>
                  </section>
                )}

                {!hiddenSections.skills && skillItems.length > 0 && (
                  <section>
                    {renderSectionHeading('Skills')}
                    <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 text-slate-700">
                      {skillItems.map((sk) => (
                        <li key={sk} className="flex items-center gap-1.5">
                          <span className="w-1 h-1 rounded-full shrink-0" style={{ backgroundColor: accent }} />
                          <span>{sk}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {!hiddenSections.courses && courses && (
                  <section>
                    {renderSectionHeading('Courses & Certificates')}
                    <div className="space-y-1.5">
                      {courses.split('\n').filter(Boolean).map((line, idx) => {
                        const [c, inst, yr] = line.split('|').map((s) => s.trim());
                        return (
                          <div key={idx} className="flex items-start justify-between gap-3">
                            <div>
                              <div className="font-bold text-slate-900">{c}</div>
                              {inst && <div className="text-slate-600 text-[0.92em]">{inst}</div>}
                            </div>
                            {yr && <div className="text-slate-500 text-[0.9em]">{yr}</div>}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {!hiddenSections.achievements && achievements && (
                  <section>
                    {renderSectionHeading('Achievements')}
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                      {achievements.split('\n').filter(Boolean).map((a, i) => <li key={i}>{a}</li>)}
                    </ul>
                  </section>
                )}

                {!hiddenSections.languages && languages && (
                  <section>
                    {renderSectionHeading('Languages')}
                    <p className="text-slate-700">{languages}</p>
                  </section>
                )}

                {!hiddenSections.hobbies && hobbies && (
                  <section>
                    {renderSectionHeading('Hobbies')}
                    <p className="text-slate-700">{hobbies}</p>
                  </section>
                )}

                {!hiddenSections.personal && personalDetails && (
                  <section>
                    {renderSectionHeading('Personal Details')}
                    <p className="text-slate-700 whitespace-pre-line">{personalDetails}</p>
                  </section>
                )}

                {!hiddenSections.declaration && declaration && (
                  <section className="pt-2">
                    {renderSectionHeading('Declaration')}
                    <p className="text-slate-700">{declaration}</p>
                    <div className="flex justify-between items-end pt-6 text-xs font-semibold text-slate-800">
                      <span>Date: ____________</span>
                      <span>({fullName || 'Signature'})</span>
                    </div>
                  </section>
                )}
              </div>
            ) : (
              <div className="flex-1 space-y-4" style={{ padding: `${padPx}px` }}>
                <div className="text-xs text-slate-500">Date: {new Date().toLocaleDateString('en-IN')}</div>
                <div className="whitespace-pre-line text-sm font-medium text-slate-800">{coverRecipient}</div>
                <div className="font-bold text-sm" style={{ color: accent }}>Subject: {coverSubject}</div>
                <div className="whitespace-pre-line text-sm text-slate-700 leading-relaxed">{coverBody}</div>
                <div className="pt-6 text-sm">
                  <div>Sincerely,</div>
                  <div className="font-bold mt-3">{fullName}</div>
                  <div className="text-xs text-slate-600">{phone} · {email}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT LOOK PANEL (Matching screenshot!) */}
        <div className="lg:col-span-3 no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 space-y-4 lg:sticky lg:top-20 max-h-[82vh] overflow-y-auto">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Look</span>
            <button
              type="button"
              onClick={() => {
                setTextSize(10.5);
                setLineSpacing(1.4);
                setSectionGap(100);
                setMargins(100);
                setHeadingStyle('template');
                setCapsHeadings(true);
              }}
              className="inline-flex items-center gap-1 text-[10px] text-violet-700 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* Template Mini Gallery */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Template</div>
            <div className="grid grid-cols-3 gap-2">
              {TEMPLATES.map((tpl) => {
                const selected = template === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplate(tpl.id)}
                    className={`text-center cursor-pointer`}
                  >
                    <div
                      className={`aspect-[3/4] rounded-lg border-2 p-1 flex flex-col gap-1 bg-white overflow-hidden ${
                        selected ? 'border-violet-600 ring-2 ring-violet-200' : 'border-slate-200'
                      }`}
                    >
                      <div
                        className="h-4 rounded-xs w-full"
                        style={{ backgroundColor: tpl.id === 'classic' || tpl.id === 'minimal' || tpl.id === 'elegant' ? '#f1f5f9' : accent }}
                      />
                      <div className="space-y-0.5 flex-1">
                        <div className="h-1 bg-slate-300 rounded w-3/4" />
                        <div className="h-1 bg-slate-200 rounded w-full" />
                        <div className="h-1 bg-slate-200 rounded w-5/6" />
                        <div className="h-1 bg-slate-300 rounded w-2/3 mt-1" />
                        <div className="h-1 bg-slate-200 rounded w-full" />
                      </div>
                    </div>
                    <div className="text-[10px] font-semibold mt-1 text-slate-700 dark:text-slate-300">{tpl.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Colour Swatches */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Colour</div>
            <div className="flex flex-wrap gap-1.5">
              {COLOUR_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setAccent(hex)}
                  className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${accent === hex ? 'ring-2 ring-offset-2 ring-violet-600 scale-110' : 'border border-slate-200'}`}
                  style={{ backgroundColor: hex }}
                />
              ))}
              <input
                type="color"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                className="w-6 h-6 rounded-full border cursor-pointer"
                aria-label="Custom accent colour"
              />
            </div>
          </div>

          {/* Font Family */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Font</div>
            <select
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value as 'sans' | 'serif' | 'mono')}
              className="w-full px-2.5 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950"
            >
              <option value="sans">Poppins / Clean Sans</option>
              <option value="serif">Georgia / Classic Serif</option>
              <option value="mono">JetBrains / Technical</option>
            </select>
          </div>

          {/* Size & Spacing Sliders */}
          <div className="space-y-2.5 pt-1 border-t border-slate-100 dark:border-slate-800 text-[11px]">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Size &amp; Spacing</div>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>Text size</span><span className="font-mono">{textSize} pt</span></div>
              <input type="range" min={8.5} max={13} step={0.5} value={textSize} onChange={(e) => setTextSize(Number(e.target.value))} className="w-full accent-violet-700" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>Line spacing</span><span className="font-mono">{lineSpacing.toFixed(2)}</span></div>
              <input type="range" min={1.1} max={1.9} step={0.05} value={lineSpacing} onChange={(e) => setLineSpacing(Number(e.target.value))} className="w-full accent-violet-700" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>Section gap</span><span className="font-mono">{sectionGap}%</span></div>
              <input type="range" min={50} max={160} value={sectionGap} onChange={(e) => setSectionGap(Number(e.target.value))} className="w-full accent-violet-700" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>Margins</span><span className="font-mono">{margins}%</span></div>
              <input type="range" min={55} max={140} value={margins} onChange={(e) => setMargins(Number(e.target.value))} className="w-full accent-violet-700" />
            </label>
          </div>

          {/* Headings Case Toggle */}
          <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100 dark:border-slate-800">
            <span className="font-semibold text-slate-600 dark:text-slate-300">Headings</span>
            <div className="flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-[10px] font-bold">
              <button type="button" onClick={() => setCapsHeadings(true)} className={`px-2 py-1 rounded cursor-pointer ${capsHeadings ? 'bg-white dark:bg-slate-900 shadow-xs text-slate-900 dark:text-white' : 'text-slate-500'}`}>CAPS</button>
              <button type="button" onClick={() => setCapsHeadings(false)} className={`px-2 py-1 rounded cursor-pointer ${!capsHeadings ? 'bg-white dark:bg-slate-900 shadow-xs text-slate-900 dark:text-white' : 'text-slate-500'}`}>Normal</button>
            </div>
          </div>

          {/* Heading Style Picker */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Heading Style</div>
            <div className="grid grid-cols-3 gap-1.5">
              {([
                ['template', 'Template'],
                ['line', 'Line'],
                ['sidebar', 'Side bar'],
                ['band', 'Band'],
                ['box', 'Box'],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setHeadingStyle(id)}
                  className={`py-2 px-1 text-[10px] font-bold rounded-lg border cursor-pointer ${
                    headingStyle === id ? 'border-violet-600 bg-violet-50 text-violet-800' : 'border-slate-200 dark:border-slate-700 text-slate-600'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
