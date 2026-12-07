import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Info, Recycle, Search } from 'lucide-react';
import { WASTE_CATEGORIES } from '../data/mockData';
import { getText } from '../i18n/translations';
import { AppView, Language, WasteCategoryKey } from '../types';
import { ParibeshLogo } from './ParibeshLogo';
import { SafeImage } from './SafeImage';

interface WasteGuidePageProps {
  lang: Language;
  onToggleLang: (lang: Language) => void;
  onNavigate: (view: AppView) => void;
  onScheduleWithCategory: (category: WasteCategoryKey) => void;
}

export const WasteGuidePage: React.FC<WasteGuidePageProps> = ({
  lang,
  onToggleLang,
  onNavigate,
  onScheduleWithCategory,
}) => {
  const t = getText(lang);
  const [selectedKey, setSelectedKey] = useState<'all' | WasteCategoryKey>('all');
  const [search, setSearch] = useState('');

  const filtered = WASTE_CATEGORIES.filter((cat) => {
    if (selectedKey !== 'all' && cat.key !== selectedKey) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const haystack = [
      cat.name,
      cat.nameBn,
      cat.summary,
      cat.summaryBn,
      ...cat.examples,
      ...cat.examplesBn,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  return (
    <div className="min-h-screen bg-[#F3F7ED] text-[#253B2D]">
      {/* Consistent Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#253B2D]/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="cursor-pointer whitespace-nowrap shrink-0"
            >
              <ParibeshLogo variant="bilingual" lang={lang} size="sm" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center p-0.5 rounded-lg bg-[#F3F7ED] border border-[#253B2D]/12">
              <button
                type="button"
                onClick={() => onToggleLang('en')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                  lang === 'en' ? 'bg-white text-[#246B45]' : 'text-[#68766B]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onToggleLang('bn')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer font-bn ${
                  lang === 'bn' ? 'bg-white text-[#246B45]' : 'text-[#68766B]'
                }`}
              >
                বাংলা
              </button>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#253B2D]/15 bg-white text-xs sm:text-sm font-semibold text-[#253B2D] hover:border-[#246B45] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.nav.backToSite}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('household')}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#246B45] text-white text-sm font-semibold hover:bg-[#1d5738] cursor-pointer whitespace-nowrap"
            >
              <span>{t.roles.household}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-[#246B45]">
            {lang === 'bn' ? '৫টি মানসম্মত বর্জ্য ধারা' : 'Five Standard Recovery Streams'}
          </p>
          <h1 className="text-3xl sm:text-[42px] font-extrabold text-[#253B2D] tracking-tight mt-2 text-balance">
            {lang === 'bn' ? 'বর্জ্য পৃথকীকরণ ও নিষ্পত্তি নির্দেশিকা' : 'Household Waste Sorting Guide'}
          </h1>
          <p className="mt-3 text-base sm:text-lg text-[#68766B] leading-relaxed">
            {lang === 'bn'
              ? 'জৈব, প্লাস্টিক, কাগজ, কাঁচ এবং ধাতব বর্জ্য সঠিকভাবে আলাদা করুন যাতে সর্বোচ্চ পয়েন্ট অর্জন ও নিরাপদ রিসাইক্লিং নিশ্চিত হয়।'
              : 'Separate Organic Waste, Plastic, Paper, Glass, and Metal cleanly at home to earn full Earth Gold points and protect local collectors.'}
          </p>
        </div>

        {/* Category Filter Tabs + Search */}
        <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-white border border-[#253B2D]/10">
            <button
              type="button"
              onClick={() => setSelectedKey('all')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                selectedKey === 'all'
                  ? 'bg-[#246B45] text-white'
                  : 'text-[#68766B] hover:text-[#253B2D]'
              }`}
            >
              {lang === 'bn' ? 'সবগুলো (৫)' : 'All Streams (5)'}
            </button>
            {WASTE_CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelectedKey(cat.key)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedKey === cat.key
                    ? 'bg-[#246B45] text-white'
                    : 'text-[#68766B] hover:text-[#253B2D]'
                }`}
              >
                {lang === 'bn' ? cat.nameBn : cat.name}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-[#68766B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'bn' ? 'আইটেম খুঁজুন (যেমন: বোতল, কাগজ)...' : 'Search items (e.g., bottle, jar)...'}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#253B2D]/15 text-sm text-[#253B2D] placeholder:text-[#68766B] focus:outline-none focus:border-[#246B45]"
            />
          </div>
        </div>

        {/* Category Cards */}
        {filtered.length === 0 ? (
          <div className="mt-10 bg-white rounded-2xl border border-[#253B2D]/10 p-10 text-center">
            <p className="text-base font-semibold text-[#253B2D]">
              {lang === 'bn' ? 'কোনো মিল পাওয়া যায়নি' : 'No matching waste item found'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedKey('all');
                setSearch('');
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-[#DCEEDD] text-[#246B45] text-sm font-semibold cursor-pointer"
            >
              {lang === 'bn' ? 'ফিল্টার রিসেট করুন' : 'Reset Filters'}
            </button>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {filtered.map((cat) => (
              <article
                key={cat.key}
                className="bg-white rounded-2xl border border-[#253B2D]/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12"
              >
                <div className="lg:col-span-4 min-h-[220px] bg-[#DCEEDD]/40 relative">
                  <SafeImage
                    src={cat.image}
                    alt={lang === 'bn' ? cat.nameBn : cat.name}
                    className="w-full h-full object-cover min-h-[220px]"
                  />
                  <div className="absolute bottom-3 left-3 right-3 bg-[#253B2D]/85 backdrop-blur-xs text-white px-3.5 py-2 rounded-xl flex items-center justify-between text-xs font-medium">
                    <span>{lang === 'bn' ? cat.binLabelBn : cat.binLabel}</span>
                    <span className="font-mono-tabular text-[#E7B85A] font-semibold">
                      +{cat.pointsPerKg} {lang === 'bn' ? 'পয়েন্ট/কেজি' : 'pts/kg'}
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-2xl font-bold text-[#253B2D] flex items-center gap-2.5">
                        <Recycle className="w-5 h-5 text-[#246B45]" />
                        <span>{lang === 'bn' ? cat.nameBn : cat.name}</span>
                      </h2>
                      <button
                        type="button"
                        onClick={() => onScheduleWithCategory(cat.key)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#246B45] text-white text-xs sm:text-sm font-semibold hover:bg-[#1d5738] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>
                          {lang === 'bn' ? 'এই বর্জ্যের পিকআপ দিন' : 'Request Pickup'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="mt-2 text-sm sm:text-base text-[#68766B]">
                      {lang === 'bn' ? cat.summaryBn : cat.summary}
                    </p>

                    <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 pt-5 border-t border-[#253B2D]/10">
                      {/* Examples */}
                      <div>
                        <h3 className="text-sm font-bold text-[#253B2D] mb-2.5">
                          {lang === 'bn' ? 'সাধারণ উদাহরণ' : 'Common Examples'}
                        </h3>
                        <ul className="space-y-1.5 text-xs sm:text-sm text-[#68766B]">
                          {(lang === 'bn' ? cat.examplesBn : cat.examples).map((ex, i) => (
                            <li key={i} className="leading-relaxed">
                              · {ex}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Sorting Instructions */}
                      <div>
                        <h3 className="text-sm font-bold text-[#253B2D] mb-2.5">
                          {lang === 'bn' ? 'আলাদা করার নিয়ম' : 'Sorting Instructions'}
                        </h3>
                        <ul className="space-y-2 text-xs sm:text-sm text-[#253B2D]/85">
                          {(lang === 'bn' ? cat.sortingStepsBn : cat.sortingSteps).map((step, i) => (
                            <li key={i} className="flex items-start gap-2 leading-relaxed">
                              <CheckCircle2 className="w-4 h-4 text-[#246B45] shrink-0 mt-0.5" />
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Disposal Tips */}
                      <div>
                        <h3 className="text-sm font-bold text-[#253B2D] mb-2.5">
                          {lang === 'bn' ? 'গুরুত্বপূর্ণ টিপস' : 'Disposal Tips'}
                        </h3>
                        <ul className="space-y-2 text-xs sm:text-sm text-[#68766B]">
                          {(lang === 'bn' ? cat.disposalTipsBn : cat.disposalTips).map((tip, i) => (
                            <li key={i} className="flex items-start gap-2 leading-relaxed">
                              <Info className="w-4 h-4 text-[#E7B85A] shrink-0 mt-0.5" />
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
