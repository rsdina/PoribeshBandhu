import React from 'react';
import { ArrowRight, Home, ShieldCheck, Truck, X } from 'lucide-react';
import { AppView, Language } from '../types';
import { ParibeshLogo } from './ParibeshLogo';

interface AuthModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
  onSelectPortal: (view: Extract<AppView, 'auth-household' | 'auth-collector' | 'auth-admin'>) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  lang,
  onClose,
  onSelectPortal,
}) => {
  if (!isOpen) return null;

  const portals: Array<{
    view: 'auth-household' | 'auth-collector' | 'auth-admin';
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    titleBn: string;
    desc: string;
    descBn: string;
    cta: string;
    ctaBn: string;
  }> = [
    {
      view: 'auth-household',
      icon: Home,
      title: 'Household Login / Sign Up',
      titleBn: 'পরিবার (হাউসহোল্ড) লগইন / সাইন আপ',
      desc: 'Schedule pickups, track nearby collectors on Google Maps, and redeem rewards.',
      descBn: 'পিকআপ শিডিউল করুন, ম্যাপে সংগ্রাহক দেখুন এবং রিওয়ার্ড ভাঙান।',
      cta: 'Open Household Auth',
      ctaBn: 'হাউসহোল্ড পোর্টালে যান',
    },
    {
      view: 'auth-collector',
      icon: Truck,
      title: 'Collector Login / Sign Up',
      titleBn: 'বর্জ্য সংগ্রাহক লগইন / সাইন আপ',
      desc: 'Accept ward pickup requests, log verified weights, and manage active routes.',
      descBn: 'পিকআপ অনুরোধ গ্রহণ করুন, ওজন যাচাই করুন এবং দৈনিক আয় দেখুন।',
      cta: 'Open Collector Auth',
      ctaBn: 'সংগ্রাহক পোর্টালে যান',
    },
    {
      view: 'auth-admin',
      icon: ShieldCheck,
      title: 'Admin Login / Sign Up',
      titleBn: 'অ্যাডমিনিস্ট্রেটর লগইন / সাইন আপ',
      desc: 'Verify ward collectors, monitor live fleet maps, and resolve operational disputes.',
      descBn: 'সংগ্রাহক যাচাই, লাইভ ফ্লিট মনিটরিং এবং অভিযোগ সমাধান করুন।',
      cta: 'Open Admin Auth',
      ctaBn: 'অ্যাডমিন পোর্টালে যান',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#253B2D]/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-2xl border border-[#253B2D]/15 w-full max-w-lg overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-[#253B2D]/10 flex items-center justify-between bg-[#F3F7ED]/70">
          <ParibeshLogo variant="english" lang={lang} size="sm" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close portal selector"
            className="p-1.5 rounded-lg text-[#68766B] hover:text-[#253B2D] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <h2 className="text-xl font-bold text-[#253B2D]">
              {lang === 'bn' ? 'আপনার পোর্টাল নির্বাচন করুন' : 'Choose Your Portal'}
            </h2>
            <p className="text-xs sm:text-sm text-[#68766B] mt-1">
              {lang === 'bn'
                ? 'হাউসহোল্ড, সংগ্রাহক এবং অ্যাডমিনের জন্য আলাদা লগইন ও সাইন আপ পাতা রয়েছে।'
                : 'Separate dedicated sign-in and sign-up portals for Households, Collectors, and Admins.'}
            </p>
          </div>

          <div className="space-y-3">
            {portals.map((portal) => {
              const Icon = portal.icon;
              return (
                <button
                  key={portal.view}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectPortal(portal.view);
                  }}
                  className="w-full text-left p-4 rounded-xl border border-[#253B2D]/12 hover:border-[#246B45] hover:bg-[#F3F7ED]/60 transition-colors flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#DCEEDD] text-[#246B45] flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#253B2D]">
                        {lang === 'bn' ? portal.titleBn : portal.title}
                      </p>
                      <p className="text-xs text-[#68766B] mt-0.5 leading-relaxed">
                        {lang === 'bn' ? portal.descBn : portal.desc}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#246B45] shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
