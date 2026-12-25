import React, { useState } from 'react';
import { ExternalLink, ArrowRight, Copy, Check } from 'lucide-react';
import { ASSETS, GOV_SERVICES } from '../data/catalog';
import { SafeImage } from './SafeImage';
import { getLocalShopProfile, saveLocalInquiry } from '../lib/localStore';
import type { PackageType } from '../types';

const INPUT_CLASS =
  'w-full px-3 py-2.5 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600';
const LABEL_CLASS = 'block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1';

export function ServicesView() {
  const [filter, setFilter] = useState<'All' | 'Identity' | 'Tax & Business' | 'Health & Welfare' | 'Transport & Travel'>('All');
  const cats = ['All', 'Identity', 'Tax & Business', 'Health & Welfare', 'Transport & Travel'] as const;
  const items = filter === 'All' ? GOV_SERVICES : GOV_SERVICES.filter((s) => s.category === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">Online Citizen Services Guide</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white" style={{ textWrap: 'balance' }}>
          Official Portal Links & Document Checklists
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Quick reference for cyber cafe operators and citizens. ToolMitra is an independent facilitator guide and links directly to official government portals.
        </p>
      </div>

      <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit">
        {cats.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setFilter(c)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              filter === c ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {items.map((svc) => (
          <article key={svc.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                <span>{svc.category}</span>
                <span aria-hidden="true"> · </span>
                <span>{svc.portalName}</span>
              </div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{svc.title}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{svc.summary}</p>
              <div className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                <strong className="text-slate-800 dark:text-slate-200">Required: </strong>
                {svc.documents.join(', ')}
              </div>
            </div>
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
              <span className="font-mono text-slate-500">{svc.typicalFee} · {svc.turnaround}</span>
              <a
                href={svc.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
              >
                Open Portal <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function WebDesignView() {
  const shop = getLocalShopProfile();
  const [name, setName] = useState('');
  const [shopName, setShopName] = useState(shop.shopName || '');
  const [phone, setPhone] = useState(shop.phone || '');
  const [city, setCity] = useState('');
  const [packageType, setPackageType] = useState<PackageType>('business');
  const [message, setMessage] = useState('');
  const [savedText, setSavedText] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveLocalInquiry({ name, shopName, phone, city, packageType, message });
    const summary = `Website Design Inquiry\nName: ${name}\nShop: ${shopName}\nPhone: ${phone}\nCity: ${city}\nPackage: ${packageType}\nNote: ${message}`;
    setSavedText(summary);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
          <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">Custom Website Design Service</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white" style={{ textWrap: 'balance' }}>
            Fast, Mobile-Friendly Websites for Local Businesses
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
            Get a modern website for your shop, coaching institute, clinic, or digital service center delivered in 7–15 days with WhatsApp integration, SEO setup, and clean mobile navigation.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-2 text-sm">
            {[
              ['7–15 Days', 'Delivery timeframe'],
              ['100% Mobile', 'Responsive layout'],
              ['Fast Loading', 'Clean modern UI'],
              ['SSL & SEO', 'Google search ready'],
            ].map(([big, small]) => (
              <div key={big} className="border-t border-slate-200 dark:border-slate-800 pt-3">
                <div className="font-bold font-mono text-slate-900 dark:text-white">{big}</div>
                <div className="text-xs text-slate-500">{small}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-6 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
          <SafeImage
            src={ASSETS.featureWebDesign}
            alt="Responsive website design across laptop and smartphone"
            className="w-full h-full object-cover min-h-[280px]"
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Prepare a Website Request</h2>
        {savedText ? (
          <div className="space-y-3">
            <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 text-sm">
              Your inquiry summary is ready below. Copy and share it directly on WhatsApp or email.
            </div>
            <pre className="p-4 rounded-lg bg-slate-100 dark:bg-slate-950 text-xs font-mono whitespace-pre-wrap">{savedText}</pre>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(savedText);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied' : 'Copy Summary'}
              </button>
              <button type="button" onClick={() => setSavedText('')} className="px-4 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer">
                Edit Details
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className={LABEL_CLASS}>Your Name</label><input value={name} onChange={(e) => setName(e.target.value)} required className={INPUT_CLASS} /></div>
              <div><label className={LABEL_CLASS}>Business / Shop Name</label><input value={shopName} onChange={(e) => setShopName(e.target.value)} required className={INPUT_CLASS} /></div>
              <div><label className={LABEL_CLASS}>Phone / WhatsApp</label><input value={phone} onChange={(e) => setPhone(e.target.value)} required className={INPUT_CLASS} /></div>
              <div><label className={LABEL_CLASS}>City</label><input value={city} onChange={(e) => setCity(e.target.value)} required className={INPUT_CLASS} /></div>
            </div>
            <div>
              <label className={LABEL_CLASS}>Package Type</label>
              <select value={packageType} onChange={(e) => setPackageType(e.target.value as PackageType)} className={INPUT_CLASS}>
                <option value="starter">Starter Business Website (5 pages)</option>
                <option value="business">Business + Lead Dashboard</option>
                <option value="ecommerce">Online Store / Catalog</option>
                <option value="portal">Digital Tools Portal</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Requirements</label>
              <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} className={INPUT_CLASS} placeholder="Tell us about your business and preferred features..." />
            </div>
            <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer">
              Create Request Summary
              <ArrowRight className="w-4 h-4" />
            </button>
          </>
        )}
      </form>
    </div>
  );
}
