import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Home,
  LayoutDashboard,
  Mail,
  MapPin,
  Menu,
  Phone,
  Recycle,
  ShieldCheck,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { getText } from '../i18n/translations';
import { AppView, Language, UserRole, WasteCategoryKey } from '../types';
import { AiSortingChatbotWidget, AiWasteClassifierWidget } from './AiSortingWidgets';
import { AnimatedCollectorAvatar } from './AnimatedRoleCover';
import { HeroAnimatedVisual } from './HeroAnimatedVisual';
import { ParibeshLogo } from './ParibeshLogo';

interface LandingPageProps {
  lang: Language;
  onToggleLang: (lang: Language) => void;
  onNavigate: (view: AppView) => void;
  onOpenAuth: (mode: 'register-household' | 'login', defaultRole?: UserRole) => void;
  onScheduleWithCategory: (category: WasteCategoryKey) => void;
}

function useCountUp(target: number, durationMs = 1200) {
  const [value, setValue] = useState(target);
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setValue(target);
      return;
    }
    let start: number | null = null;
    let rafId = 0;
    const step = (ts: number) => {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs]);
  return value;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  lang,
  onToggleLang,
  onNavigate,
  onOpenAuth,
  onScheduleWithCategory,
}) => {
  const t = getText(lang);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const householdsCount = useCountUp(1240);
  const collectorsCount = useCountUp(48);
  const kgCount = useCountUp(18450);
  const pickupsCount = useCountUp(4620);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F7ED] text-[#253B2D] relative overflow-x-hidden">
      {/* Section 1: Sticky Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF]/92 backdrop-blur-md border-b border-[#253B2D]/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('home');
            }}
            className="whitespace-nowrap shrink-0"
          >
            <ParibeshLogo variant="bilingual" lang={lang} size="md" />
          </a>

          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#253B2D]/80"
          >
            <button
              type="button"
              onClick={() => scrollToSection('home')}
              className="hover:text-[#246B45] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.home}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#246B45] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.howItWorks}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-[#246B45] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.features}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('guide')}
              className="hover:text-[#246B45] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.wasteGuide}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about-us')}
              className="hover:text-[#246B45] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.aboutUs}
            </button>
          </nav>

          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {/* Language Switcher */}
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center p-0.5 rounded-lg bg-[#F3F7ED] border border-[#253B2D]/12"
            >
              <button
                type="button"
                onClick={() => onToggleLang('en')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  lang === 'en'
                    ? 'bg-white text-[#246B45] shadow-xs'
                    : 'text-[#68766B] hover:text-[#253B2D]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onToggleLang('bn')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer font-bn whitespace-nowrap shrink-0 ${
                  lang === 'bn'
                    ? 'bg-white text-[#246B45] shadow-xs'
                    : 'text-[#68766B] hover:text-[#253B2D]'
                }`}
              >
                বাংলা
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenAuth('login', 'household')}
              className="px-3.5 py-2 text-sm font-semibold text-[#253B2D] hover:text-[#246B45] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.login}
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('register-household', 'household')}
              className="px-4 py-2 rounded-lg bg-[#246B45] text-white text-sm font-semibold hover:bg-[#1d5738] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.getStarted}
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleLang(lang === 'en' ? 'bn' : 'en')}
              className="px-2.5 py-1.5 rounded-lg bg-[#F3F7ED] border border-[#253B2D]/12 text-xs font-semibold text-[#246B45] cursor-pointer whitespace-nowrap"
            >
              {lang === 'en' ? 'বাংলা' : 'EN'}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="p-2 rounded-lg border border-[#253B2D]/15 text-[#253B2D] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-[#253B2D]/10 px-4 py-4 space-y-2">
            <div className="grid grid-cols-2 gap-2 text-sm font-medium">
              <button
                type="button"
                onClick={() => scrollToSection('home')}
                className="text-left px-3 py-2.5 rounded-lg hover:bg-[#F3F7ED]"
              >
                {t.nav.home}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('how-it-works')}
                className="text-left px-3 py-2.5 rounded-lg hover:bg-[#F3F7ED]"
              >
                {t.nav.howItWorks}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('features')}
                className="text-left px-3 py-2.5 rounded-lg hover:bg-[#F3F7ED]"
              >
                {t.nav.features}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('guide');
                }}
                className="text-left px-3 py-2.5 rounded-lg hover:bg-[#F3F7ED]"
              >
                {t.nav.wasteGuide}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('about-us')}
                className="text-left px-3 py-2.5 rounded-lg hover:bg-[#F3F7ED]"
              >
                {t.nav.aboutUs}
              </button>
            </div>
            <div className="pt-2 border-t border-[#253B2D]/10 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('login', 'household');
                }}
                className="flex-1 py-2.5 rounded-lg border border-[#246B45]/25 text-sm font-semibold text-[#246B45]"
              >
                {t.nav.login}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('register-household', 'household');
                }}
                className="flex-1 py-2.5 rounded-lg bg-[#246B45] text-sm font-semibold text-white"
              >
                {t.nav.getStarted}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Section 2: Hero Section */}
      <section id="home" className="relative pt-10 pb-14 lg:pt-16 lg:pb-20 overflow-hidden">
        {/* Subtle organic ambient background shapes & floating botanical leaves */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-[460px] h-[460px] rounded-full bg-[#DCEEDD]/75 blur-3xl animate-float-drift"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-40 -left-28 w-[340px] h-[340px] rounded-full bg-[#E7B85A]/12 blur-3xl animate-float-drift"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          className="pointer-events-none hidden md:block absolute top-14 left-[44%] w-10 h-10 text-[#3D8B5B]/25 animate-float-slow"
        >
          <path
            d="M48 14C30 14 16 25 16 44C32 45 46 35 48 14Z"
            fill="currentColor"
          />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          className="pointer-events-none hidden md:block absolute bottom-24 left-[6%] w-8 h-8 text-[#246B45]/20 animate-float-slow"
        >
          <path
            d="M16 14C34 14 48 25 48 44C32 45 18 35 16 14Z"
            fill="currentColor"
          />
        </svg>

        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-center py-2"
            >
              <p className="text-xs sm:text-sm font-semibold text-[#246B45] tracking-wide mb-3">
                {t.hero.eyebrow}
              </p>
              <h1 className="text-[36px] sm:text-[46px] lg:text-[56px] font-extrabold text-[#253B2D] leading-[1.1] tracking-tight text-balance">
                {t.hero.headline}
              </h1>
              <p className="mt-5 text-base sm:text-[18px] text-[#68766B] leading-relaxed max-w-xl">
                {t.hero.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onOpenAuth('register-household', 'household')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#246B45] text-white text-sm sm:text-base font-semibold hover:bg-[#1d5738] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{t.hero.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('how-it-works')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-[#253B2D]/15 text-[#253B2D] text-sm sm:text-base font-semibold hover:border-[#246B45]/45 hover:bg-[#DCEEDD]/30 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{t.hero.secondaryCta}</span>
                </button>
              </div>

              {/* Separate Role Login & Sign-Up Portals */}
              <div className="mt-8 pt-6 border-t border-[#253B2D]/10">
                <p className="text-xs font-medium text-[#68766B] mb-2.5">
                  {lang === 'bn'
                    ? 'ভূমিকা অনুযায়ী আলাদা লগইন বা সাইন আপ:'
                    : 'Separate Login & Sign Up Portals:'}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('auth-household')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#253B2D]/12 text-xs font-semibold text-[#253B2D] hover:border-[#246B45] hover:text-[#246B45] transition-colors cursor-pointer"
                  >
                    <Home className="w-3.5 h-3.5 text-[#246B45]" />
                    <span>{lang === 'bn' ? 'পরিবার লগইন / সাইন আপ' : 'Household Auth'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('auth-collector')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#253B2D]/12 text-xs font-semibold text-[#253B2D] hover:border-[#246B45] hover:text-[#246B45] transition-colors cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5 text-[#3D8B5B]" />
                    <span>{lang === 'bn' ? 'সংগ্রাহক লগইন / সাইন আপ' : 'Collector Auth'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('auth-admin')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#253B2D]/12 text-xs font-semibold text-[#253B2D] hover:border-[#246B45] hover:text-[#246B45] transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#253B2D]" />
                    <span>{lang === 'bn' ? 'অ্যাডমিন লগইন' : 'Admin Auth'}</span>
                  </button>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <HeroAnimatedVisual lang={lang} tagline={t.tagline} />
            </motion.div>
          </div>

          {/* Full-Width 4-Column Sample KPI Strip below Hero Split */}
          <div className="mt-10 bg-white rounded-2xl border border-[#253B2D]/10 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-[#253B2D]/10">
              <span className="text-xs font-semibold text-[#246B45]">
                {t.hero.sampleNote}
              </span>
              <span className="text-xs text-[#68766B]">
                {lang === 'bn' ? 'পাইলট জোন: ধানমন্ডি · কলাবাগান · গুলশান' : 'Pilot Zones: Dhanmondi · Kalabagan · Gulshan'}
              </span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-[#253B2D] font-mono-tabular">
                  {householdsCount.toLocaleString()}+
                </p>
                <p className="text-xs sm:text-sm text-[#68766B] mt-1">{t.hero.statHouseholds}</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-[#246B45] font-mono-tabular">
                  {collectorsCount}
                </p>
                <p className="text-xs sm:text-sm text-[#68766B] mt-1">{t.hero.statCollectors}</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-[#253B2D] font-mono-tabular">
                  {kgCount.toLocaleString()} kg
                </p>
                <p className="text-xs sm:text-sm text-[#68766B] mt-1">{t.hero.statRecycled}</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-[#B88628] font-mono-tabular">
                  {pickupsCount.toLocaleString()}
                </p>
                <p className="text-xs sm:text-sm text-[#68766B] mt-1">{t.hero.statPickups}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: How It Works */}
      <section id="how-it-works" className="py-16 lg:py-22 bg-white border-y border-[#253B2D]/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-[36px] font-bold text-[#253B2D] tracking-tight text-balance">
              {t.howItWorks.title}
            </h2>
            <p className="mt-3 text-base sm:text-[17px] text-[#68766B] leading-relaxed">
              {t.howItWorks.subtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.howItWorks.steps.map((step, index) => {
              const StepIcon = index === 0 ? Recycle : index === 1 ? Truck : Award;
              return (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.35, delay: index * 0.08 }}
                  className="rounded-2xl bg-[#F3F7ED] border border-[#253B2D]/10 p-6 sm:p-7 hover:border-[#246B45]/40 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-12 h-12 rounded-xl bg-white border border-[#246B45]/15 flex items-center justify-center text-[#246B45]">
                        <StepIcon className="w-6 h-6" />
                      </div>
                      <span className="font-mono-tabular text-sm font-semibold text-[#3D8B5B]">
                        {step.num}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-[#253B2D]">{step.title}</h3>
                    <p className="mt-2.5 text-sm sm:text-base text-[#68766B] leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Platform Features */}
      <section id="features" className="py-16 lg:py-22 bg-[#F3F7ED]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-3xl sm:text-[36px] font-bold text-[#253B2D] tracking-tight text-balance">
                {t.features.title}
              </h2>
              <p className="mt-3 text-base sm:text-[17px] text-[#68766B] leading-relaxed">
                {t.features.subtitle}
              </p>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {t.features.items.map((item, idx) => {
              const Icon =
                idx === 0
                  ? LayoutDashboard
                  : idx === 1
                    ? Truck
                    : idx === 2
                      ? Award
                      : BookOpen;
              const handleClick = () => {
                if (item.id === 'household') onNavigate('household');
                else if (item.id === 'collector') onNavigate('collector');
                else if (item.id === 'rewards') onNavigate('household');
                else onNavigate('guide');
              };

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-[#253B2D]/10 p-6 flex flex-col justify-between hover:-translate-y-0.5 hover:border-[#246B45]/40 transition-all"
                >
                  <div>
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center mb-5 ${
                        idx === 2
                          ? 'bg-[#E7B85A]/20 text-[#9A7018]'
                          : 'bg-[#DCEEDD] text-[#246B45]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold text-[#253B2D]">{item.title}</h3>
                    <p className="mt-2 text-sm text-[#68766B] leading-relaxed">{item.desc}</p>
                  </div>

                  <button
                    type="button"
                    onClick={handleClick}
                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#246B45] hover:text-[#1d5738] cursor-pointer"
                  >
                    <span>{item.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 5: AI-Powered Features */}
      <section className="py-16 lg:py-22 bg-white border-y border-[#253B2D]/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-3xl sm:text-[36px] font-bold text-[#253B2D] tracking-tight text-balance">
              {t.aiSection.title}
            </h2>
            <p className="mt-3 text-base sm:text-[17px] text-[#68766B] leading-relaxed">
              {t.aiSection.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7">
              <AiWasteClassifierWidget
                lang={lang}
                onScheduleCategory={onScheduleWithCategory}
              />
            </div>
            <div className="lg:col-span-5">
              <AiSortingChatbotWidget
                lang={lang}
                onOpenGuide={() => onNavigate('guide')}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Community Impact */}
      <section id="about-us" className="py-16 lg:py-22 bg-[#F3F7ED]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold text-[#246B45] mb-2">
                {t.impact.sampleTag}
              </p>
              <h2 className="text-3xl sm:text-[36px] font-bold text-[#253B2D] tracking-tight text-balance">
                {t.impact.title}
              </h2>
              <p className="mt-3 text-base sm:text-[17px] text-[#68766B] leading-relaxed max-w-2xl">
                {t.impact.subtitle}
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-4 flex items-center gap-4">
                <AnimatedCollectorAvatar className="w-20 h-20 rounded-xl" />
                <div>
                  <p className="text-sm font-bold text-[#253B2D]">
                    {lang === 'bn' ? 'রফিকুল ইসলাম · ধানমন্ডি ওয়ার্ড ১৫' : 'Rafiqul Islam · Dhanmondi Ward 15'}
                  </p>
                  <p className="text-xs text-[#68766B] mt-1 leading-relaxed">
                    {lang === 'bn'
                      ? '“আগে থেকে আলাদা করা বর্জ্য সংগ্রহ করলে কাজ দ্রুত হয় এবং বাসাবাড়ির সাথে আমাদের আস্থার সম্পর্ক বাড়ে।”'
                      : '“Pre-sorted household pickups keep our ward cleaner and make daily collection faster, safer, and dignified.”'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.impact.cards.map((card, i) => {
              const Icon = i === 0 ? Home : i === 1 ? Truck : Users;
              return (
                <div
                  key={card.audience}
                  className="bg-white rounded-2xl border border-[#253B2D]/10 p-6 sm:p-7"
                >
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-[#246B45] mb-3">
                    <Icon className="w-4 h-4" />
                    <span>{card.audience}</span>
                  </div>
                  <h3 className="text-xl font-bold text-[#253B2D] leading-snug">
                    {card.headline}
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {card.points.map((pt, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-[#68766B] leading-relaxed">
                        <Check className="w-4 h-4 text-[#3D8B5B] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 7: Call to Action */}
      <section className="relative py-16 lg:py-20 bg-[#253B2D] text-white overflow-hidden">
        {/* Subtle botanical linework */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="pointer-events-none absolute -right-10 -bottom-10 w-64 h-64 text-[#3D8B5B]/20"
        >
          <path
            d="M190 30C110 35 55 90 50 180C125 180 185 125 190 30Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          />
          <path
            d="M52 178C95 135 135 95 182 46"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          />
        </svg>

        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 relative text-center max-w-3xl">
          <h2 className="text-3xl sm:text-[40px] font-extrabold tracking-tight text-balance">
            {t.cta.title}
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#DCEEDD] leading-relaxed">
            {t.cta.subtitle}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onOpenAuth('register-household', 'household')}
              className="px-6 py-3.5 rounded-xl bg-[#E7B85A] text-[#253B2D] text-sm sm:text-base font-bold hover:bg-[#ddb04f] transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.cta.joinHousehold}
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login', 'collector')}
              className="px-6 py-3.5 rounded-xl bg-[#3D8B5B] text-white text-sm sm:text-base font-semibold hover:bg-[#32754c] transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.cta.becomeCollector}
            </button>
          </div>
        </div>
      </section>

      {/* Section 8: Quiet Footer */}
      <footer className="bg-white border-t border-[#253B2D]/10 py-12">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-[#253B2D]/10">
            <div className="lg:col-span-4 space-y-3">
              <ParibeshLogo variant="bilingual" lang={lang} size="md" />
              <p className="text-sm text-[#68766B] leading-relaxed max-w-sm">
                {t.footer.description}
              </p>
            </div>

            <div className="lg:col-span-2 space-y-2.5">
              <p className="text-sm font-bold text-[#253B2D]">{t.footer.quickLinks}</p>
              <ul className="space-y-2 text-sm text-[#68766B]">
                <li>
                  <button type="button" onClick={() => scrollToSection('home')} className="hover:text-[#246B45] cursor-pointer">
                    {t.nav.home}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToSection('how-it-works')} className="hover:text-[#246B45] cursor-pointer">
                    {t.nav.howItWorks}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('guide')} className="hover:text-[#246B45] cursor-pointer">
                    {t.nav.wasteGuide}
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-2.5">
              <p className="text-sm font-bold text-[#253B2D]">{t.footer.householdServices}</p>
              <ul className="space-y-2 text-sm text-[#68766B]">
                <li>
                  <button type="button" onClick={() => onNavigate('household')} className="hover:text-[#246B45] cursor-pointer">
                    {t.roles.household}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('collector')} className="hover:text-[#246B45] cursor-pointer">
                    {t.roles.collector}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('admin')} className="hover:text-[#246B45] cursor-pointer">
                    {t.roles.admin}
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-2.5">
              <p className="text-sm font-bold text-[#253B2D]">{t.footer.contactTitle}</p>
              <ul className="space-y-2 text-sm text-[#68766B]">
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#246B45] shrink-0 mt-0.5" />
                  <span>{t.footer.address}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#246B45] shrink-0" />
                  <span>{t.footer.email}</span>
                </li>
                <li className="flex items-center gap-2 font-mono-tabular">
                  <Phone className="w-4 h-4 text-[#246B45] shrink-0" />
                  <span>{t.footer.phone}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#68766B]">
            <p>{t.footer.copyright}</p>
            <div className="flex items-center gap-5">
              <button type="button" onClick={() => onNavigate('guide')} className="hover:text-[#246B45] cursor-pointer">
                {t.nav.wasteGuide}
              </button>
              <button type="button" onClick={() => onOpenAuth('login', 'admin')} className="hover:text-[#246B45] cursor-pointer">
                {t.roles.admin}
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
