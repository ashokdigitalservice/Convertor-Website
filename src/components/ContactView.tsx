import { useState } from 'react';
import { Phone, Mail, Copy, Check, ChevronRight, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

export function ContactView() {
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const copyText = (val: string, kind: 'phone' | 'email') => {
    navigator.clipboard.writeText(val);
    if (kind === 'phone') {
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 1800);
    } else {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    }
  };

  const quickTopics = [
    {
      title: 'A tool is not working',
      desc: 'Tell us which tool and what went wrong',
      subject: 'Tool issue report — ToolMitra',
      body: 'Tool name:\nDevice / Browser:\nWhat happened:',
    },
    {
      title: 'Idea for a new tool',
      desc: 'Tell us what your shop needs',
      subject: 'New tool idea — ToolMitra',
      body: 'Tool name / idea:\nHow it helps my shop:',
    },
    {
      title: 'Custom website design',
      desc: 'Ask about a website for your business or shop',
      subject: 'Website design inquiry — ToolMitra',
      body: 'Shop / Business name:\nCity:\nPhone number:\nRequirements:',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          Contact us
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          A question about a free tool, suggestion, or custom website? Call us or write to us.
        </p>
      </div>

      {/* Call & Email Cards (Matching Screenshot 3) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/60 flex items-center justify-center text-purple-700 dark:text-purple-300">
            <Phone className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Call</div>
            <div className="text-xl font-bold text-slate-900 dark:text-white font-mono mt-0.5 tabular-nums">
              {SITE_CONFIG.supportPhone}
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <a
              href={SITE_CONFIG.supportPhoneHref}
              className="px-4 py-2 text-xs font-semibold text-white bg-purple-700 hover:bg-purple-800 rounded-lg transition-colors"
            >
              Call now
            </a>
            <button
              type="button"
              onClick={() => copyText(SITE_CONFIG.supportPhone, 'phone')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              {copiedPhone ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedPhone ? 'Copied' : 'Copy number'}
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/60 flex items-center justify-center text-purple-700 dark:text-purple-300">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Email</div>
            <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5 break-all">
              {SITE_CONFIG.supportEmail}
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <a
              href={`mailto:${SITE_CONFIG.supportEmail}`}
              className="px-4 py-2 text-xs font-semibold text-white bg-purple-700 hover:bg-purple-800 rounded-lg transition-colors"
            >
              Write an email
            </a>
            <button
              type="button"
              onClick={() => copyText(SITE_CONFIG.supportEmail, 'email')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedEmail ? 'Copied' : 'Copy email'}
            </button>
          </div>
        </div>
      </div>

      {/* What is it about? Quick Email Launchers */}
      <div className="space-y-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">What is it about?</h2>
          <p className="text-xs text-slate-500">Choose one and your email opens with the right questions in it.</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
          {quickTopics.map((topic) => {
            const href = `mailto:${SITE_CONFIG.supportEmail}?subject=${encodeURIComponent(topic.subject)}&body=${encodeURIComponent(topic.body)}`;
            return (
              <a
                key={topic.title}
                href={href}
                className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-purple-50/40 dark:hover:bg-purple-950/20 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-6">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white min-w-[190px]">
                    {topic.title}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{topic.desc}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-purple-600 shrink-0" />
              </a>
            );
          })}
        </div>
      </div>

      {/* Safety Notice */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200/70 dark:border-purple-900 text-xs text-slate-700 dark:text-slate-300">
          <ShieldCheck className="w-4 h-4 text-purple-700 dark:text-purple-400 shrink-0" />
          <span>
            <strong className="text-slate-900 dark:text-white">Stay safe.</strong> Never send your UPI PIN, card number, password or OTP to anyone, also not to us.
          </span>
        </div>

        <div className="flex items-center gap-4 px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
          <span>Run by</span>
          <span className="font-semibold text-slate-900 dark:text-white">{SITE_CONFIG.runBy}</span>
        </div>
      </div>
    </div>
  );
}
