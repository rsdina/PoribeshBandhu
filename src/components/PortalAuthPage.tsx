import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Home,
  Lock,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { AppView, Language, UserRole } from '../types';
import { AnimatedRoleCover } from './AnimatedRoleCover';
import { ParibeshLogo } from './ParibeshLogo';

interface PortalAuthPageProps {
  role: UserRole;
  lang: Language;
  onToggleLang: (lang: Language) => void;
  onNavigate: (view: AppView) => void;
  onAuthenticate: (
    role: UserRole,
    mode: 'login' | 'signup',
    payload: {
      name: string;
      phoneOrEmail: string;
      ward: string;
      address?: string;
      vehicle?: string;
      nidLast4?: string;
      department?: string;
    },
  ) => void;
}

const WARDS = [
  'Dhanmondi Ward 15',
  'Kalabagan Ward 16',
  'Gulshan Ward 19',
  'Banani Ward 20',
  'Uttara Sector 07',
  'Mirpur Ward 07',
];

const VEHICLES = [
  'Electric Cargo Trike',
  'Covered Pedal Van',
  'Sorting Utility Cart',
];

export const PortalAuthPage: React.FC<PortalAuthPageProps> = ({
  role,
  lang,
  onToggleLang,
  onNavigate,
  onAuthenticate,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>(
    role === 'admin' ? 'login' : 'signup',
  );

  // Shared & role-specific form state
  const [name, setName] = useState(
    role === 'household'
      ? 'Nusrat Jahan'
      : role === 'collector'
        ? 'Tariqul Islam'
        : 'Farhana Rahman',
  );
  const [phoneOrEmail, setPhoneOrEmail] = useState(
    role === 'admin'
      ? 'ops.admin@paribeshbondhu.org'
      : role === 'collector'
        ? '+8801819442190'
        : '+8801711048291',
  );
  const [password, setPassword] = useState('demo-password-2026');
  const [ward, setWard] = useState(WARDS[0]);
  const [address, setAddress] = useState('House 24, Road 9/A, Dhanmondi, Dhaka 1209');
  const [vehicle, setVehicle] = useState(VEHICLES[0]);
  const [nidLast4, setNidLast4] = useState('4829');
  const [department, setDepartment] = useState('Dhaka South Waste Operations');
  const [authCode, setAuthCode] = useState('PB-CITY-2026');
  const [error, setError] = useState('');

  React.useEffect(() => {
    setError('');
    setMode(role === 'admin' ? 'login' : 'signup');
    if (role === 'household') {
      setName('Nusrat Jahan');
      setPhoneOrEmail('+8801711048291');
    } else if (role === 'collector') {
      setName('Rafiqul Islam');
      setPhoneOrEmail('+8801819442190');
    } else {
      setName('Farhana Rahman');
      setPhoneOrEmail('ops.admin@paribeshbondhu.org');
    }
  }, [role]);

  const roleMeta = {
    household: {
      icon: Home,
      title: lang === 'bn' ? 'পরিবার (হাউসহোল্ড) পোর্টাল' : 'Household Portal',
      loginHeading: lang === 'bn' ? 'হাউসহোল্ড অ্যাকাউন্টে লগইন' : 'Household Sign In',
      signupHeading: lang === 'bn' ? 'নতুন পারিবারিক অ্যাকাউন্ট খুলুন' : 'Create Household Account',
      desc:
        lang === 'bn'
          ? 'পিকআপ শিডিউল করুন, নিকটস্থ সংগ্রাহক ম্যাপে দেখুন এবং আর্থ গোল্ড রিওয়ার্ড অর্জন করুন।'
          : 'Schedule doorstep pickups, track nearby collectors on the map, and earn Earth Gold rewards.',
      perks:
        lang === 'bn'
          ? [
              'ঘরের দরজায় নির্ধারিত সময়ে সংগ্রহ',
              'AI ইমেজ ক্লাসিফায়ার ও সর্টিং চ্যাটবট',
              'জরুরি প্রয়োজনে নিকটস্থ সংগ্রাহককে সরাসরি কল',
            ]
          : [
              'Scheduled wet & dry waste pickups from home',
              'AI Waste Classifier & bilingual sorting assistant',
              'Live Google Map tracking & direct collector call',
            ],
    },
    collector: {
      icon: Truck,
      title: lang === 'bn' ? 'বর্জ্য সংগ্রাহক পোর্টাল' : 'Collector Portal',
      loginHeading: lang === 'bn' ? 'সংগ্রাহক অ্যাকাউন্টে লগইন' : 'Collector Sign In',
      signupHeading: lang === 'bn' ? 'সংগ্রাহক হিসেবে নিবন্ধন করুন' : 'Register as a Local Collector',
      desc:
        lang === 'bn'
          ? 'নিবন্ধিত ওয়ার্ড রুট দেখুন, পিকআপ গ্রহণ করুন এবং যাচাইকৃত ডিজিটাল ওজনে আয় করুন।'
          : 'Receive ward-grouped pickup requests, navigate to households, and log verified weights.',
      perks:
        lang === 'bn'
          ? [
              'ওয়ার্ডভিত্তিক কাছাকাছি পিকআপ অনুরোধ',
              'সহজ ৪-ধাপের সংগ্রহ ও ওজন যাচাইকরণ',
              'স্বচ্ছ পেমেন্ট হিসাব ও এনআইডি ভেরিফিকেশন ব্যাজ',
            ]
          : [
              'Ward-grouped neighborhood pickup queue',
              'Simple 4-step collection & weight verification',
              'Verified collector badge & transparent daily payouts',
            ],
    },
    admin: {
      icon: ShieldCheck,
      title: lang === 'bn' ? 'সিটি ও অ্যাডমিন কনসোল' : 'Admin Console',
      loginHeading: lang === 'bn' ? 'অ্যাডমিনিস্ট্রেটর লগইন' : 'Administrator Sign In',
      signupHeading: lang === 'bn' ? 'নতুন অ্যাডমিন অ্যাকাউন্ট নিবন্ধন' : 'Register Municipal Admin',
      desc:
        lang === 'bn'
          ? 'সংগ্রাহক যাচাই, সাপ্তাহিক বর্জ্য বিশ্লেষণ, লাইভ মনিটরিং এবং ডিসপিউট সমাধান পরিচালনা করুন।'
          : 'Verify ward collectors, monitor citywide pickups, inspect waste analytics, and resolve disputes.',
      perks:
        lang === 'bn'
          ? [
              'এনআইডি ও যানবাহন যাচাইকরণ অনুমোদন',
              'রিয়েল-টাইম ওয়ার্ড পিকআপ ও ফ্লিট মনিটরিং',
              'অভিযোগ সমাধান ও রিওয়ার্ড সমন্বয়',
            ]
          : [
              'Collector NID & vehicle verification queue',
              'Citywide pickup & live collector monitoring',
              'Weekly waste diversion analytics & dispute resolution',
            ],
    },
  }[role];

  const RoleIcon = roleMeta.icon;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'signup' && !name.trim()) {
      setError(lang === 'bn' ? 'অনুগ্রহ করে পূর্ণ নাম লিখুন।' : 'Please enter your full name.');
      return;
    }
    if (!phoneOrEmail.trim()) {
      setError(
        lang === 'bn'
          ? 'মোবাইল নম্বর বা ইমেইল আবশ্যক।'
          : 'Please enter your mobile number or email.',
      );
      return;
    }
    if (password.trim().length < 4) {
      setError(
        lang === 'bn'
          ? 'পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।'
          : 'Password must be at least 4 characters.',
      );
      return;
    }
    if (role === 'admin' && mode === 'signup' && !authCode.trim()) {
      setError(
        lang === 'bn'
          ? 'পৌর অনুমোদন কোড আবশ্যক।'
          : 'Municipal authorization code is required.',
      );
      return;
    }
    setError('');
    onAuthenticate(role, mode, {
      name: name.trim(),
      phoneOrEmail: phoneOrEmail.trim(),
      ward,
      address: address.trim(),
      vehicle,
      nidLast4: nidLast4.trim(),
      department: department.trim(),
    });
  };

  return (
    <div className="min-h-screen bg-[#F3F7ED] text-[#253B2D] flex flex-col">
      {/* Top Bar */}
      <header className="bg-white border-b border-[#253B2D]/10 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="cursor-pointer whitespace-nowrap shrink-0"
        >
          <ParibeshLogo variant="bilingual" lang={lang} size="sm" />
        </button>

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
            <span>{lang === 'bn' ? 'মূল পাতায় ফিরুন' : 'Back to Home'}</span>
          </button>
        </div>
      </header>

      {/* Main Auth Grid */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Panel: Dedicated Role Identity */}
          <div className="lg:col-span-5 bg-[#253B2D] text-white rounded-2xl p-7 sm:p-8 flex flex-col justify-between">
            <div>
              {role !== 'admin' ? (
                <AnimatedRoleCover variant={role} compact lang={lang} className="mb-5" />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-[#3D8B5B] flex items-center justify-center mb-5">
                  <RoleIcon className="w-6 h-6 text-[#E7B85A]" />
                </div>
              )}
              <p className="text-xs font-semibold text-[#E7B85A]">{roleMeta.title}</p>
              <h1 className="text-2xl sm:text-3xl font-extrabold mt-2 tracking-tight">
                {mode === 'login' ? roleMeta.loginHeading : roleMeta.signupHeading}
              </h1>
              <p className="mt-3 text-sm text-[#DCEEDD] leading-relaxed">{roleMeta.desc}</p>

              <ul className="mt-6 space-y-3 pt-6 border-t border-white/15">
                {roleMeta.perks.map((perk, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#DCEEDD]">
                    <CheckCircle2 className="w-4 h-4 text-[#E7B85A] shrink-0 mt-0.5" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Dedicated Separate Role Links */}
            <div className="mt-8 pt-5 border-t border-white/15">
              <p className="text-xs text-[#DCEEDD]/80 mb-2.5">
                {lang === 'bn' ? 'অন্য পোর্টালে যেতে চান?' : 'Access a different portal:'}
              </p>
              <div className="flex flex-wrap gap-2">
                {role !== 'household' && (
                  <button
                    type="button"
                    onClick={() => onNavigate('auth-household')}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
                  >
                    {lang === 'bn' ? 'পরিবার লগইন' : 'Household Login'}
                  </button>
                )}
                {role !== 'collector' && (
                  <button
                    type="button"
                    onClick={() => onNavigate('auth-collector')}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
                  >
                    {lang === 'bn' ? 'সংগ্রাহক লগইন' : 'Collector Login'}
                  </button>
                )}
                {role !== 'admin' && (
                  <button
                    type="button"
                    onClick={() => onNavigate('auth-admin')}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
                  >
                    {lang === 'bn' ? 'অ্যাডমিন লগইন' : 'Admin Login'}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Panel: Separate Sign In / Sign Up Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#253B2D]/10 p-7 sm:p-9 flex flex-col justify-between">
            <div>
              {/* Sign In / Sign Up Segmented Control */}
              <div className="inline-flex items-center p-1 rounded-xl bg-[#F3F7ED] border border-[#253B2D]/10 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    mode === 'login' ? 'bg-white text-[#246B45] shadow-xs' : 'text-[#68766B]'
                  }`}
                >
                  {lang === 'bn' ? 'লগইন (Sign In)' : 'Sign In'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError('');
                  }}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    mode === 'signup' ? 'bg-white text-[#246B45] shadow-xs' : 'text-[#68766B]'
                  }`}
                >
                  {lang === 'bn' ? 'সাইন আপ (Sign Up)' : 'Sign Up'}
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'signup' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#253B2D] mb-1">
                      {lang === 'bn' ? 'পূর্ণ নাম' : 'Full Name'}
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm text-[#253B2D] focus:outline-none focus:border-[#246B45]"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#253B2D] mb-1">
                      {role === 'admin'
                        ? lang === 'bn'
                          ? 'অফিসিয়াল ইমেইল'
                          : 'Official Admin Email'
                        : lang === 'bn'
                          ? 'মোবাইল নম্বর'
                          : 'Mobile Number'}
                    </label>
                    <input
                      type="text"
                      value={phoneOrEmail}
                      onChange={(e) => setPhoneOrEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm text-[#253B2D] font-mono-tabular focus:outline-none focus:border-[#246B45]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#253B2D] mb-1">
                      {lang === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#68766B] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm text-[#253B2D] focus:outline-none focus:border-[#246B45]"
                      />
                    </div>
                  </div>
                </div>

                {/* Role-specific fields on Sign Up */}
                {mode === 'signup' && role === 'household' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#253B2D] mb-1">
                        {lang === 'bn' ? 'ওয়ার্ড / এলাকা' : 'Ward / Neighborhood'}
                      </label>
                      <select
                        value={ward}
                        onChange={(e) => setWard(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm bg-white focus:outline-none focus:border-[#246B45]"
                      >
                        {WARDS.map((w) => (
                          <option key={w} value={w}>
                            {w}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#253B2D] mb-1">
                        {lang === 'bn' ? 'বাসার ঠিকানা' : 'Street Address'}
                      </label>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm focus:outline-none focus:border-[#246B45]"
                      />
                    </div>
                  </div>
                )}

                {mode === 'signup' && role === 'collector' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#253B2D] mb-1">
                        {lang === 'bn' ? 'কর্মক্ষেত্র ওয়ার্ড' : 'Assigned Ward'}
                      </label>
                      <select
                        value={ward}
                        onChange={(e) => setWard(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm bg-white focus:outline-none focus:border-[#246B45]"
                      >
                        {WARDS.map((w) => (
                          <option key={w} value={w}>
                            {w}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#253B2D] mb-1">
                        {lang === 'bn' ? 'যানবাহনের ধরন' : 'Vehicle Type'}
                      </label>
                      <select
                        value={vehicle}
                        onChange={(e) => setVehicle(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm bg-white focus:outline-none focus:border-[#246B45]"
                      >
                        {VEHICLES.map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#253B2D] mb-1">
                        {lang === 'bn' ? 'এনআইডি শেষ ৪ সংখ্যা' : 'NID Last 4 Digits'}
                      </label>
                      <input
                        type="text"
                        maxLength={4}
                        value={nidLast4}
                        onChange={(e) => setNidLast4(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm font-mono-tabular focus:outline-none focus:border-[#246B45]"
                      />
                    </div>
                  </div>
                )}

                {mode === 'signup' && role === 'admin' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#253B2D] mb-1">
                        {lang === 'bn' ? 'পৌর বিভাগ / সংস্থা' : 'Municipal Division'}
                      </label>
                      <input
                        type="text"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm focus:outline-none focus:border-[#246B45]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#253B2D] mb-1">
                        {lang === 'bn' ? 'অনুমোদন কোড' : 'Authorization Code'}
                      </label>
                      <input
                        type="text"
                        value={authCode}
                        onChange={(e) => setAuthCode(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm font-mono-tabular focus:outline-none focus:border-[#246B45]"
                      />
                    </div>
                  </div>
                )}

                {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3">
                  <button
                    type="submit"
                    className="flex-1 py-3 px-5 rounded-xl bg-[#246B45] text-white text-sm font-semibold hover:bg-[#1d5738] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>
                      {mode === 'login'
                        ? lang === 'bn'
                          ? `${roleMeta.title}-এ লগইন করুন`
                          : `Sign In to ${roleMeta.title}`
                        : lang === 'bn'
                          ? 'অ্যাকাউন্ট তৈরি ও প্রবেশ করুন'
                          : `Complete Sign Up & Enter`}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>

            <div className="mt-6 pt-4 border-t border-[#253B2D]/10 text-xs text-[#68766B] flex flex-wrap items-center justify-between gap-2">
              <span>
                {lang === 'bn'
                  ? 'প্রোটোটাইপ ডেমো: পূর্ব-নির্ধারিত তথ্য দিয়েই সরাসরি পরীক্ষা করুন।'
                  : 'Prototype Demo: Pre-filled credentials are ready for instant testing.'}
              </span>
              <span className="font-mono-tabular text-[#246B45] font-semibold">
                {role.toUpperCase()} · {mode.toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
