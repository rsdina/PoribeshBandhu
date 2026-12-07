import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  History,
  LayoutDashboard,
  MapPin,
  Navigation,
  Scale,
  ShieldCheck,
  Truck,
  User,
  X,
} from 'lucide-react';
import { WASTE_CATEGORIES } from '../data/mockData';
import {
  AppView,
  CollectorRecord,
  CollectorScreen,
  HouseholdLocation,
  Language,
  PickupRequest,
  WasteCategoryKey,
} from '../types';
import { AnimatedCollectorAvatar, AnimatedRoleCover } from './AnimatedRoleCover';
import { CollectorLiveMap } from './CollectorLiveMap';
import { DashboardShell, NavItem } from './DashboardShell';

interface CollectorDashboardProps {
  lang: Language;
  onToggleLang: (lang: Language) => void;
  onNavigateApp: (view: AppView) => void;
  activeScreen: CollectorScreen;
  onSelectScreen: (screen: CollectorScreen) => void;
  pickups: PickupRequest[];
  collectors: CollectorRecord[];
  households: HouseholdLocation[];
  onAcceptPickup: (pickupId: string) => void;
  onStartCollecting: (pickupId: string) => void;
  onCompletePickup: (pickupId: string, verifiedKg: number) => void;
}

export const CollectorDashboard: React.FC<CollectorDashboardProps> = ({
  lang,
  onToggleLang,
  onNavigateApp,
  activeScreen,
  onSelectScreen,
  pickups,
  collectors,
  households,
  onAcceptPickup,
  onStartCollecting,
  onCompletePickup,
}) => {
  const [selectedRequest, setSelectedRequest] = useState<PickupRequest | null>(null);
  const [verifiedWeightInput, setVerifiedWeightInput] = useState<string>('6.5');
  const [completedToast, setCompletedToast] = useState<string | null>(null);

  const availableRequests = pickups.filter((p) => p.status === 'pending');
  const activeJobs = pickups.filter((p) => p.status === 'accepted' || p.status === 'collecting');
  const completedJobs = pickups.filter((p) => p.status === 'completed');

  const currentActiveJob = activeJobs[0] || null;
  const totalCollectedKg = completedJobs.reduce(
    (sum, p) => sum + (p.verifiedKg || p.estimatedKg),
    0,
  );
  const totalEarningsBdt = completedJobs.reduce((sum, p) => sum + p.payoutBdt, 0);

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Collector Overview', labelBn: 'সংগ্রাহক ওভারভিউ', icon: LayoutDashboard },
    {
      id: 'available',
      label: 'Available Requests',
      labelBn: 'আসন্ন পিকআপ অনুরোধ',
      icon: ClipboardList,
      badge: availableRequests.length,
    },
    {
      id: 'active',
      label: 'Active Pickup',
      labelBn: 'চলমান পিকআপ',
      icon: Truck,
      badge: activeJobs.length,
    },
    {
      id: 'nearby-map',
      label: 'Nearest Households Map',
      labelBn: 'নিকটস্থ পরিবার ম্যাপ',
      icon: MapPin,
      badge: households.length,
    },
    { id: 'history', label: 'Completed Jobs', labelBn: 'সম্পন্ন কাজ', icon: History },
    { id: 'profile', label: 'Collector Profile', labelBn: 'প্রোফাইল ও যাচাই', icon: User },
  ];

  const currentNav = navItems.find((n) => n.id === activeScreen) || navItems[0];

  const categoryName = (key: WasteCategoryKey) => {
    const found = WASTE_CATEGORIES.find((c) => c.key === key);
    return lang === 'bn' ? found?.nameBn || key : found?.name || key;
  };

  const handleAcceptAndOpen = (req: PickupRequest) => {
    onAcceptPickup(req.id);
    setSelectedRequest(null);
    setVerifiedWeightInput(String(req.estimatedKg));
    onSelectScreen('active');
  };

  const handleMarkCompleted = (job: PickupRequest) => {
    const parsed = parseFloat(verifiedWeightInput);
    const finalKg = Number.isFinite(parsed) && parsed > 0 ? parsed : job.estimatedKg;
    onCompletePickup(job.id, finalKg);
    setCompletedToast(
      lang === 'bn'
        ? `${job.id} সম্পন্ন হয়েছে (${finalKg} কেজি যাচাইকৃত)`
        : `${job.id} marked completed (${finalKg} kg verified)`,
    );
    window.setTimeout(() => setCompletedToast(null), 3500);
  };

  return (
    <DashboardShell
      role="collector"
      lang={lang}
      onToggleLang={onToggleLang}
      onNavigateApp={onNavigateApp}
      navItems={navItems}
      activeScreen={activeScreen}
      onSelectScreen={(id) => onSelectScreen(id as CollectorScreen)}
      breadcrumbTitle={lang === 'bn' ? currentNav.labelBn : currentNav.label}
      userName={lang === 'bn' ? 'রফিকুল ইসলাম' : 'Rafiqul Islam'}
      userSubtitle="COL-101 · Dhanmondi Ward 15"
      primaryAction={
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#DCEEDD] text-[#246B45] text-xs font-semibold whitespace-nowrap">
          <ShieldCheck className="w-4 h-4" />
          <span>{lang === 'bn' ? 'যাচাইকৃত সংগ্রাহক' : 'Verified Collector'}</span>
        </span>
      }
    >
      {completedToast && (
        <div className="mb-5 p-4 rounded-xl bg-[#246B45] text-white text-sm font-semibold flex items-center justify-between">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#E7B85A]" />
            <span>{completedToast}</span>
          </span>
        </div>
      )}

      {/* OVERVIEW */}
      {activeScreen === 'overview' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 flex flex-col justify-between gap-4">
              <div className="flex items-center gap-4">
                <AnimatedCollectorAvatar className="w-14 h-14 rounded-xl" />
                <div>
                  <p className="text-xs font-semibold text-[#246B45]">
                    {lang === 'bn' ? 'দৈনিক সংগ্রহ রুট · ওয়ার্ড ১৫' : 'Daily Collection Shift · Ward 15'}
                  </p>
                  <h1 className="text-2xl font-bold text-[#253B2D]">
                    {lang === 'bn' ? 'স্বাগতম, রফিকুল ইসলাম' : 'Good Morning, Rafiqul Islam'}
                  </h1>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => onSelectScreen('available')}
                  className="px-4 py-2.5 rounded-xl bg-[#246B45] text-white text-sm font-semibold hover:bg-[#1d5738] cursor-pointer whitespace-nowrap"
                >
                  {lang === 'bn'
                    ? `নতুন অনুরোধ দেখুন (${availableRequests.length})`
                    : `View Available Requests (${availableRequests.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectScreen('nearby-map')}
                  className="px-4 py-2.5 rounded-xl bg-[#DCEEDD] text-[#246B45] text-sm font-semibold hover:bg-[#cde5cf] cursor-pointer whitespace-nowrap"
                >
                  {lang === 'bn' ? 'নিকটস্থ পরিবার ম্যাপ' : 'Nearest Households Map'}
                </button>
              </div>
            </div>
            <div className="lg:col-span-5">
              <AnimatedRoleCover variant="collector" lang={lang} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-5">
              <p className="text-xs text-[#68766B]">
                {lang === 'bn' ? 'আশেপাশে অপেক্ষমাণ' : 'Nearby Pending Requests'}
              </p>
              <p className="text-3xl font-bold text-[#253B2D] font-mono-tabular mt-2">
                {availableRequests.length}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-5">
              <p className="text-xs text-[#68766B]">
                {lang === 'bn' ? 'চলমান সক্রিয় কাজ' : 'Active Pickups'}
              </p>
              <p className="text-3xl font-bold text-[#246B45] font-mono-tabular mt-2">
                {activeJobs.length}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-5">
              <p className="text-xs text-[#68766B]">
                {lang === 'bn' ? 'মোট সংগৃহীত ওজন' : 'Verified Volume'}
              </p>
              <p className="text-3xl font-bold text-[#253B2D] font-mono-tabular mt-2">
                {totalCollectedKg.toFixed(1)} kg
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-5">
              <p className="text-xs text-[#68766B]">
                {lang === 'bn' ? 'মোট আয় (টাকা)' : 'Completed Payouts'}
              </p>
              <p className="text-3xl font-bold text-[#B88628] font-mono-tabular mt-2">
                ৳{totalEarningsBdt.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Workflow Banner + Nearby Requests Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white rounded-2xl border border-[#253B2D]/10 p-6">
              <h2 className="text-lg font-bold text-[#253B2D] mb-4">
                {lang === 'bn' ? 'নিকটস্থ নতুন অনুরোধ' : 'Nearby Pending Requests'}
              </h2>
              {availableRequests.length === 0 ? (
                <p className="text-sm text-[#68766B] py-4">
                  {lang === 'bn' ? 'এই মুহূর্তে কোনো নতুন অনুরোধ নেই।' : 'All ward requests are currently assigned.'}
                </p>
              ) : (
                <div className="space-y-3">
                  {availableRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-4 rounded-xl bg-[#F3F7ED] border border-[#253B2D]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#253B2D]">
                          {lang === 'bn' ? req.householdNameBn : req.householdName} ·{' '}
                          <span className="font-mono-tabular text-xs text-[#246B45]">{req.id}</span>
                        </p>
                        <p className="text-xs text-[#68766B] mt-0.5">
                          {lang === 'bn' ? req.addressBn : req.address} ({req.distanceKm} km)
                        </p>
                        <p className="text-xs font-mono-tabular text-[#253B2D] mt-1">
                          {req.estimatedKg} kg · ৳{req.payoutBdt}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedRequest(req)}
                        className="px-3.5 py-2 rounded-lg bg-[#246B45] text-white text-xs font-semibold hover:bg-[#1d5738] cursor-pointer whitespace-nowrap"
                      >
                        {lang === 'bn' ? 'বিস্তারিত দেখুন' : 'View Request'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-6 bg-white rounded-2xl border border-[#253B2D]/10 p-6 flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#253B2D] mb-4">
                  {lang === 'bn' ? 'চলমান পিকআপ' : 'Current Active Job'}
                </h2>
                {currentActiveJob ? (
                  <div className="space-y-3">
                    <div className="p-4 rounded-xl bg-[#DCEEDD]/45 border border-[#246B45]/20">
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tabular text-xs font-bold text-[#246B45]">
                          {currentActiveJob.id}
                        </span>
                        <span className="text-xs font-semibold text-[#253B2D]">
                          {currentActiveJob.status === 'accepted'
                            ? lang === 'bn'
                              ? 'গৃহীত'
                              : 'Accepted'
                            : lang === 'bn'
                              ? 'সংগ্রহ চলছে'
                              : 'Collecting'}
                        </span>
                      </div>
                      <p className="text-base font-bold text-[#253B2D] mt-1">
                        {lang === 'bn'
                          ? currentActiveJob.householdNameBn
                          : currentActiveJob.householdName}
                      </p>
                      <p className="text-xs text-[#68766B] mt-0.5">
                        {lang === 'bn' ? currentActiveJob.addressBn : currentActiveJob.address}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[#68766B]">
                    {lang === 'bn' ? 'কোনো চলমান পিকআপ নেই।' : 'No active pickup right now.'}
                  </p>
                )}
              </div>

              {currentActiveJob && (
                <button
                  type="button"
                  onClick={() => onSelectScreen('active')}
                  className="mt-5 w-full py-2.5 rounded-xl bg-[#246B45] text-white text-sm font-semibold hover:bg-[#1d5738] cursor-pointer"
                >
                  {lang === 'bn' ? 'সংগ্রহ ওয়ার্কফ্লো খুলুন' : 'Open Active Workflow'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AVAILABLE PICKUP REQUESTS */}
      {activeScreen === 'available' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6">
            <h1 className="text-xl font-bold text-[#253B2D]">
              {lang === 'bn' ? 'আসন্ন ও নিকটস্থ পিকআপ অনুরোধ' : 'Available & Nearby Pickup Requests'}
            </h1>
            <p className="text-sm text-[#68766B] mt-1">
              {lang === 'bn'
                ? 'অনুরোধের বিস্তারিত দেখে গ্রহণ করুন এবং নির্ধারিত সময়ে সংগ্রহ সম্পন্ন করুন।'
                : 'Inspect household sorting notes, distance, and estimated payout before accepting.'}
            </p>
          </div>

          {availableRequests.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-10 text-center">
              <p className="text-base font-semibold text-[#253B2D]">
                {lang === 'bn' ? 'সবগুলো অনুরোধ ইতিমধ্যে গৃহীত হয়েছে' : 'No pending requests right now'}
              </p>
              <button
                type="button"
                onClick={() => onSelectScreen('active')}
                className="mt-4 px-4 py-2 rounded-lg bg-[#246B45] text-white text-sm font-semibold cursor-pointer"
              >
                {lang === 'bn' ? 'চলমান পিকআপ দেখুন' : 'Go to Active Pickups'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {availableRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-white rounded-2xl border border-[#253B2D]/10 p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-3">
                      <span className="font-mono-tabular font-bold text-[#246B45]">{req.id}</span>
                      <span className="font-mono-tabular text-[#68766B]">
                        {req.distanceKm} km away
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#253B2D]">
                      {lang === 'bn' ? req.householdNameBn : req.householdName}
                    </h3>
                    <p className="text-xs text-[#68766B] flex items-center gap-1.5 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-[#246B45]" />
                      <span>{lang === 'bn' ? req.addressBn : req.address}</span>
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {req.categories.map((c) => (
                        <span
                          key={c}
                          className="px-2.5 py-1 rounded-lg bg-[#F3F7ED] text-xs font-medium text-[#253B2D]"
                        >
                          {categoryName(c)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#253B2D]/10 flex items-center justify-between gap-3">
                    <div className="font-mono-tabular text-sm">
                      <span className="font-bold text-[#253B2D]">{req.estimatedKg} kg</span>
                      <span className="mx-2 text-[#68766B]">·</span>
                      <span className="font-bold text-[#246B45]">৳{req.payoutBdt}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedRequest(req)}
                        className="px-3.5 py-2 rounded-lg border border-[#253B2D]/15 text-xs font-semibold text-[#253B2D] cursor-pointer"
                      >
                        {lang === 'bn' ? 'বিস্তারিত' : 'Details'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAcceptAndOpen(req)}
                        className="px-3.5 py-2 rounded-lg bg-[#246B45] text-white text-xs font-semibold hover:bg-[#1d5738] cursor-pointer"
                      >
                        {lang === 'bn' ? 'গ্রহণ করুন' : 'Accept Request'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ACTIVE PICKUP WORKFLOW: View Request -> Accept Request -> Collect Waste -> Mark Completed */}
      {activeScreen === 'active' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6 sm:p-8">
            <h1 className="text-2xl font-bold text-[#253B2D]">
              {lang === 'bn' ? 'সক্রিয় পিকআপ ওয়ার্কফ্লো' : 'Active Pickup Workflow'}
            </h1>
            <p className="text-xs sm:text-sm text-[#68766B] mt-1">
              {lang === 'bn'
                ? 'অনুরোধ দেখা → গ্রহণ → বর্জ্য সংগ্রহ ও ওজন → সম্পন্ন ঘোষণা'
                : 'View Request → Accept Request → Collect Waste → Mark Completed'}
            </p>

            {currentActiveJob ? (
              <div className="mt-6 space-y-6">
                {/* 4-Step Visual Workflow Stepper */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { step: 1, label: lang === 'bn' ? '১. অনুরোধ দেখুন' : '1. View Request', done: true },
                    { step: 2, label: lang === 'bn' ? '২. গ্রহণ সম্পন্ন' : '2. Accepted', done: true },
                    {
                      step: 3,
                      label: lang === 'bn' ? '৩. বর্জ্য সংগ্রহ' : '3. Collect Waste',
                      done: currentActiveJob.status === 'collecting',
                    },
                    { step: 4, label: lang === 'bn' ? '৪. সম্পন্ন করুন' : '4. Mark Completed', done: false },
                  ].map((s) => (
                    <div
                      key={s.step}
                      className={`p-3 rounded-xl border text-xs font-semibold ${
                        s.done
                          ? 'bg-[#DCEEDD] border-[#246B45]/30 text-[#246B45]'
                          : 'bg-[#F3F7ED] border-[#253B2D]/10 text-[#68766B]'
                      }`}
                    >
                      {s.label}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 p-5 rounded-2xl bg-[#F3F7ED] border border-[#253B2D]/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tabular text-sm font-bold text-[#246B45]">
                        {currentActiveJob.id}
                      </span>
                      <span className="text-xs font-medium text-[#68766B]">
                        {lang === 'bn' ? currentActiveJob.timeSlotBn : currentActiveJob.timeSlot}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-[#253B2D]">
                      {lang === 'bn'
                        ? currentActiveJob.householdNameBn
                        : currentActiveJob.householdName}
                    </h2>
                    <p className="text-sm text-[#253B2D] flex items-center gap-2">
                      <Navigation className="w-4 h-4 text-[#246B45]" />
                      <span>
                        {lang === 'bn' ? currentActiveJob.addressBn : currentActiveJob.address}
                      </span>
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {currentActiveJob.categories.map((c) => (
                        <span
                          key={c}
                          className="px-2.5 py-1 rounded-lg bg-white border border-[#253B2D]/10 text-xs font-semibold"
                        >
                          {categoryName(c)}
                        </span>
                      ))}
                    </div>
                    {currentActiveJob.notes && (
                      <p className="text-xs text-[#68766B] pt-2 border-t border-[#253B2D]/10">
                        {lang === 'bn' ? 'নোট:' : 'Household Note:'} {currentActiveJob.notes}
                      </p>
                    )}
                  </div>

                  <div className="lg:col-span-5 p-5 rounded-2xl bg-white border border-[#253B2D]/15 space-y-4">
                    <h3 className="text-base font-bold text-[#253B2D] flex items-center gap-2">
                      <Scale className="w-4 h-4 text-[#246B45]" />
                      <span>
                        {lang === 'bn' ? 'সংগ্রহ ও ওজন যাচাই' : 'Collection & Weight Verification'}
                      </span>
                    </h3>

                    {currentActiveJob.status === 'accepted' ? (
                      <button
                        type="button"
                        onClick={() => onStartCollecting(currentActiveJob.id)}
                        className="w-full py-3 rounded-xl bg-[#3D8B5B] text-white text-sm font-semibold hover:bg-[#31724a] cursor-pointer"
                      >
                        {lang === 'bn'
                          ? 'সংগ্রহ শুরু করুন (পথে আছেন)'
                          : 'Start Collection (Collect Waste)'}
                      </button>
                    ) : (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-[#253B2D] mb-1">
                            {lang === 'bn'
                              ? 'স্কেলে পরিমাপকৃত ওজন (কেজি)'
                              : 'Digital Scale Verified Weight (kg)'}
                          </label>
                          <input
                            type="number"
                            step="0.1"
                            min="0.5"
                            value={verifiedWeightInput}
                            onChange={(e) => setVerifiedWeightInput(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-[#253B2D]/20 font-mono-tabular text-base font-bold text-[#253B2D]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleMarkCompleted(currentActiveJob)}
                          className="w-full py-3 rounded-xl bg-[#246B45] text-white text-sm font-semibold hover:bg-[#1d5738] cursor-pointer"
                        >
                          {lang === 'bn'
                            ? 'পিকআপ সম্পন্ন হিসেবে চিহ্নিত করুন'
                            : 'Mark Completed & Credit Points'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-10 text-center space-y-3">
                <p className="text-sm text-[#68766B]">
                  {lang === 'bn'
                    ? 'কোনো সক্রিয় পিকআপ নেই। নতুন অনুরোধ গ্রহণ করুন।'
                    : 'No active pickup in progress. Accept a request from Available Requests.'}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectScreen('available')}
                  className="px-4 py-2.5 rounded-xl bg-[#246B45] text-white text-sm font-semibold cursor-pointer"
                >
                  {lang === 'bn' ? 'নতুন অনুরোধ দেখুন' : 'Browse Available Requests'}
                </button>
              </div>
            )}
          </div>

          <CollectorLiveMap
            lang={lang}
            mode="collector-view"
            collectors={collectors}
            households={households}
            title={
              lang === 'bn'
                ? 'সক্রিয় রুট ও নিকটস্থ পরিবারের ম্যাপ'
                : 'Active Collection Route & Nearest Households'
            }
          />
        </div>
      )}

      {/* NEAREST HOUSEHOLDS MAP */}
      {activeScreen === 'nearby-map' && (
        <CollectorLiveMap
          lang={lang}
          mode="collector-view"
          collectors={collectors}
          households={households}
        />
      )}

      {/* COMPLETED JOBS HISTORY */}
      {activeScreen === 'history' && (
        <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6">
          <h1 className="text-xl font-bold text-[#253B2D] mb-4">
            {lang === 'bn' ? 'সম্পন্ন কাজ ও আয়ের হিসাব' : 'Completed Jobs & Payout History'}
          </h1>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#253B2D]/10 text-xs text-[#68766B]">
                  <th className="py-3 pr-4 font-semibold">ID</th>
                  <th className="py-3 pr-4 font-semibold">{lang === 'bn' ? 'পরিবার' : 'Household'}</th>
                  <th className="py-3 pr-4 font-semibold">{lang === 'bn' ? 'তারিখ' : 'Date'}</th>
                  <th className="py-3 pr-4 font-semibold text-right">{lang === 'bn' ? 'যাচাইকৃত ওজন' : 'Verified kg'}</th>
                  <th className="py-3 font-semibold text-right">{lang === 'bn' ? 'আয়' : 'Payout'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#253B2D]/10">
                {completedJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-[#F3F7ED]/50">
                    <td className="py-3.5 pr-4 font-mono-tabular font-semibold">{job.id}</td>
                    <td className="py-3.5 pr-4">
                      {lang === 'bn' ? job.householdNameBn : job.householdName}
                    </td>
                    <td className="py-3.5 pr-4 text-[#68766B]">{job.scheduledDate}</td>
                    <td className="py-3.5 pr-4 text-right font-mono-tabular">
                      {(job.verifiedKg || job.estimatedKg).toFixed(1)} kg
                    </td>
                    <td className="py-3.5 text-right font-mono-tabular font-bold text-[#246B45]">
                      ৳{job.payoutBdt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* COLLECTOR PROFILE & VERIFICATION STATUS */}
      {activeScreen === 'profile' && (
        <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6 sm:p-8 max-w-2xl space-y-6">
          <div className="flex items-center gap-4">
            <AnimatedCollectorAvatar className="w-20 h-20 rounded-2xl" />
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#246B45]">
                <ShieldCheck className="w-4 h-4" />
                <span>{lang === 'bn' ? 'এনআইডি ও ওয়ার্ড যাচাইকৃত' : 'NID & Ward Registry Verified'}</span>
              </div>
              <h1 className="text-2xl font-bold text-[#253B2D] mt-1">
                {lang === 'bn' ? 'রফিকুল ইসলাম' : 'Rafiqul Islam'}
              </h1>
              <p className="text-xs text-[#68766B] font-mono-tabular">
                COL-101 · Dhanmondi Ward 15 · Rating 4.9 ★
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#253B2D]/10 text-sm">
            <div className="p-4 rounded-xl bg-[#F3F7ED]">
              <p className="text-xs text-[#68766B]">{lang === 'bn' ? 'যানবাহনের ধরন' : 'Assigned Vehicle'}</p>
              <p className="font-semibold text-[#253B2D] mt-1">Electric Cargo Trike (EV-04)</p>
            </div>
            <div className="p-4 rounded-xl bg-[#F3F7ED]">
              <p className="text-xs text-[#68766B]">{lang === 'bn' ? 'যাচাইকরণ অবস্থা' : 'Verification Status'}</p>
              <p className="font-semibold text-[#246B45] mt-1">
                {lang === 'bn' ? 'সক্রিয় ও অনুমোদিত' : 'Active & Approved'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Request Details Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 bg-[#253B2D]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#253B2D]/15 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono-tabular text-xs font-bold text-[#246B45]">
                {selectedRequest.id} · {selectedRequest.distanceKm} km
              </span>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="p-1 rounded-lg text-[#68766B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <h3 className="text-xl font-bold text-[#253B2D]">
              {lang === 'bn' ? selectedRequest.householdNameBn : selectedRequest.householdName}
            </h3>
            <p className="text-sm text-[#68766B]">
              {lang === 'bn' ? selectedRequest.addressBn : selectedRequest.address}
            </p>
            <div className="p-4 rounded-xl bg-[#F3F7ED] text-xs space-y-1.5">
              <p>
                <strong>{lang === 'bn' ? 'সময়:' : 'Slot:'}</strong>{' '}
                {lang === 'bn' ? selectedRequest.timeSlotBn : selectedRequest.timeSlot}
              </p>
              <p>
                <strong>{lang === 'bn' ? 'বর্জ্য:' : 'Streams:'}</strong>{' '}
                {selectedRequest.categories.map((c) => categoryName(c)).join(', ')}
              </p>
              <p className="font-mono-tabular">
                <strong>{lang === 'bn' ? 'পরিমাণ:' : 'Est. Weight:'}</strong>{' '}
                {selectedRequest.estimatedKg} kg · ৳{selectedRequest.payoutBdt}
              </p>
              {selectedRequest.notes && <p>{selectedRequest.notes}</p>}
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="flex-1 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm font-semibold cursor-pointer"
              >
                {lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
              </button>
              <button
                type="button"
                onClick={() => handleAcceptAndOpen(selectedRequest)}
                className="flex-1 py-2.5 rounded-xl bg-[#246B45] text-white text-sm font-semibold hover:bg-[#1d5738] cursor-pointer"
              >
                {lang === 'bn' ? 'পিকআপ গ্রহণ করুন' : 'Accept Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
