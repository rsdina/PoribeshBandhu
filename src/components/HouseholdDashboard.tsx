import React, { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Gift,
  History,
  LayoutDashboard,
  Layers,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Recycle,
  Search,
  Truck,
  User,
  X,
} from 'lucide-react';
import {
  REWARD_OPTIONS,
  WASTE_CATEGORIES,
} from '../data/mockData';
import {
  AppView,
  CollectorRecord,
  HouseholdProfileData,
  HouseholdScreen,
  Language,
  PickupRequest,
  RedemptionRecord,
  RewardOption,
  WasteCategoryKey,
} from '../types';
import { AiSortingChatbotWidget, AiWasteClassifierWidget } from './AiSortingWidgets';
import { AnimatedCollectorAvatar, AnimatedRoleCover } from './AnimatedRoleCover';
import { CollectorLiveMap } from './CollectorLiveMap';
import { DashboardShell, NavItem } from './DashboardShell';

interface HouseholdDashboardProps {
  lang: Language;
  onToggleLang: (lang: Language) => void;
  onNavigateApp: (view: AppView) => void;
  activeScreen: HouseholdScreen;
  onSelectScreen: (screen: HouseholdScreen) => void;
  profile: HouseholdProfileData;
  onUpdateProfile: (profile: HouseholdProfileData) => void;
  pickups: PickupRequest[];
  collectors: CollectorRecord[];
  onCreatePickup: (pickup: Omit<PickupRequest, 'id'>) => PickupRequest;
  onAdvanceTracking: (pickupId: string) => void;
  rewardPoints: number;
  redemptions: RedemptionRecord[];
  onRedeemReward: (reward: RewardOption) => RedemptionRecord | null;
  preselectedCategory: WasteCategoryKey | null;
}

export const HouseholdDashboard: React.FC<HouseholdDashboardProps> = ({
  lang,
  onToggleLang,
  onNavigateApp,
  activeScreen,
  onSelectScreen,
  profile,
  onUpdateProfile,
  pickups,
  collectors,
  onCreatePickup,
  onAdvanceTracking,
  rewardPoints,
  redemptions,
  onRedeemReward,
  preselectedCategory,
}) => {
  // Draft pickup state across Screens 2, 3, 4
  const [categoryWeights, setCategoryWeights] = useState<Record<WasteCategoryKey, number>>({
    organic: preselectedCategory === 'organic' ? 3 : 2,
    plastic: preselectedCategory === 'plastic' ? 3 : 2.5,
    paper: preselectedCategory === 'paper' ? 3 : 0,
    glass: preselectedCategory === 'glass' ? 2 : 0,
    metal: preselectedCategory === 'metal' ? 2 : 0,
  });

  React.useEffect(() => {
    if (preselectedCategory) {
      setCategoryWeights((prev) => ({
        ...prev,
        [preselectedCategory]: Math.max(prev[preselectedCategory], 2.5),
      }));
    }
  }, [preselectedCategory]);

  const [scheduleDate, setScheduleDate] = useState('Tomorrow');
  const [timeSlot, setTimeSlot] = useState('09:30 AM – 11:00 AM');
  const [pickupNotes, setPickupNotes] = useState('Sorted bags placed near ground-floor gate.');
  const [confirmedPickup, setConfirmedPickup] = useState<PickupRequest | null>(null);

  // History filter
  const [historySearch, setHistorySearch] = useState('');
  const [historyFilter, setHistoryFilter] = useState<'all' | 'completed' | 'active'>('all');

  // Reward redemption modal
  const [selectedReward, setSelectedReward] = useState<RewardOption | null>(null);
  const [redeemResult, setRedeemResult] = useState<RedemptionRecord | null>(null);

  // Profile form feedback
  const [profileForm, setProfileForm] = useState<HouseholdProfileData>(profile);
  const [profileSaved, setProfileSaved] = useState(false);

  const householdPickups = pickups.filter(
    (p) => p.householdName === profile.name || p.householdName === 'Nusrat Jahan',
  );
  const completedPickups = householdPickups.filter((p) => p.status === 'completed');
  const pendingPickups = householdPickups.filter((p) => p.status !== 'completed');
  const activePickup = pendingPickups[0] || householdPickups[0];

  const totalRecycledKg = useMemo(
    () =>
      completedPickups.reduce((acc, p) => acc + (p.verifiedKg || p.estimatedKg), 0),
    [completedPickups],
  );

  const selectedCategories = (Object.keys(categoryWeights) as WasteCategoryKey[]).filter(
    (k) => categoryWeights[k] > 0,
  );
  const draftEstimatedKg = selectedCategories.reduce((sum, k) => sum + categoryWeights[k], 0);
  const draftEstimatedPoints = Math.round(
    selectedCategories.reduce((sum, k) => {
      const cat = WASTE_CATEGORIES.find((c) => c.key === k);
      return sum + categoryWeights[k] * (cat?.pointsPerKg || 15);
    }, 0),
  );

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Household Overview', labelBn: 'ওভারভিউ', icon: LayoutDashboard },
    { id: 'request-pickup', label: 'Request Pickup', labelBn: 'পিকআপ অনুরোধ', icon: Plus },
    { id: 'waste-categories', label: 'Waste Categories', labelBn: 'বর্জ্য নির্বাচন', icon: Layers },
    { id: 'schedule-pickup', label: 'Pickup Scheduling', labelBn: 'সময় নির্ধারণ', icon: Calendar },
    {
      id: 'tracking',
      label: 'Pickup Tracking',
      labelBn: 'লাইভ ট্র্যাকিং',
      icon: Truck,
      badge: pendingPickups.length,
    },
    {
      id: 'nearby-map',
      label: 'Nearby Collectors Map',
      labelBn: 'নিকটস্থ সংগ্রাহক ম্যাপ',
      icon: MapPin,
      badge: collectors.length,
    },
    { id: 'history', label: 'Pickup History', labelBn: 'পূর্ববর্তী ইতিহাস', icon: History },
    { id: 'rewards', label: 'Rewards Dashboard', labelBn: 'রিওয়ার্ড ড্যাশবোর্ড', icon: Award },
    { id: 'redeem', label: 'Reward Redemption', labelBn: 'রিওয়ার্ড ভাঙান', icon: Gift },
    { id: 'ai-classifier', label: 'AI Waste Classifier', labelBn: 'AI ক্লাসিফায়ার', icon: Camera },
    { id: 'ai-chatbot', label: 'AI Sorting Chatbot', labelBn: 'AI চ্যাটবট', icon: MessageSquare },
    { id: 'profile', label: 'Household Profile', labelBn: 'প্রোফাইল', icon: User },
  ];

  const currentNav = navItems.find((n) => n.id === activeScreen) || navItems[0];

  const handleConfirmSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCategories.length === 0) return;
    const slotBn =
      timeSlot === '08:00 AM – 09:30 AM'
        ? 'সকাল ৮:০০ – ৯:৩০'
        : timeSlot === '09:30 AM – 11:00 AM'
          ? 'সকাল ৯:৩০ – ১১:০০'
          : 'বিকাল ৩:৩০ – ৫:০০';
    const created = onCreatePickup({
      householdName: profile.name,
      householdNameBn: profile.nameBn,
      address: profile.address,
      addressBn: profile.addressBn,
      ward: profile.ward,
      distanceKm: 0.4,
      categories: selectedCategories,
      estimatedKg: Number(draftEstimatedKg.toFixed(1)),
      scheduledDate: scheduleDate,
      timeSlot,
      timeSlotBn: slotBn,
      status: 'pending',
      pointsEarned: draftEstimatedPoints,
      payoutBdt: Math.round(draftEstimatedKg * 18),
      notes: pickupNotes,
    });
    setConfirmedPickup(created);
  };

  const statusLabel = (status: PickupRequest['status']) => {
    if (lang === 'bn') {
      if (status === 'pending') return 'অপেক্ষমাণ';
      if (status === 'accepted') return 'গৃহীত';
      if (status === 'collecting') return 'সংগ্রহ চলছে';
      return 'সম্পন্ন';
    }
    if (status === 'pending') return 'Pending';
    if (status === 'accepted') return 'Accepted';
    if (status === 'collecting') return 'En Route / Weighing';
    return 'Completed';
  };

  const categoryLabel = (key: WasteCategoryKey) => {
    const found = WASTE_CATEGORIES.find((c) => c.key === key);
    return lang === 'bn' ? found?.nameBn || key : found?.name || key;
  };

  const filteredHistory = householdPickups.filter((p) => {
    if (historyFilter === 'completed' && p.status !== 'completed') return false;
    if (historyFilter === 'active' && p.status === 'completed') return false;
    if (!historySearch.trim()) return true;
    const q = historySearch.toLowerCase();
    return (
      p.id.toLowerCase().includes(q) ||
      p.scheduledDate.toLowerCase().includes(q) ||
      p.categories.join(' ').toLowerCase().includes(q)
    );
  });

  // Stream breakdown for stats card
  const streamStats = [
    { key: 'organic' as const, kg: 11.4, pct: 34, color: 'bg-[#246B45]' },
    { key: 'plastic' as const, kg: 9.8, pct: 29, color: 'bg-[#3D8B5B]' },
    { key: 'paper' as const, kg: 7.2, pct: 22, color: 'bg-[#8B6F47]' },
    { key: 'glass' as const, kg: 3.1, pct: 9, color: 'bg-[#2B6E6B]' },
    { key: 'metal' as const, kg: 2.0, pct: 6, color: 'bg-[#E7B85A]' },
  ];

  return (
    <DashboardShell
      role="household"
      lang={lang}
      onToggleLang={onToggleLang}
      onNavigateApp={onNavigateApp}
      navItems={navItems}
      activeScreen={activeScreen}
      onSelectScreen={(id) => onSelectScreen(id as HouseholdScreen)}
      breadcrumbTitle={lang === 'bn' ? currentNav.labelBn : currentNav.label}
      userName={lang === 'bn' ? profile.nameBn : profile.name}
      userSubtitle={profile.ward}
      primaryAction={
        <button
          type="button"
          onClick={() => onSelectScreen('request-pickup')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#246B45] text-white text-xs sm:text-sm font-semibold hover:bg-[#1d5738] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'bn' ? 'নতুন পিকআপ' : 'Request Pickup'}</span>
        </button>
      }
    >
      {/* SCREEN 1: HOUSEHOLD OVERVIEW */}
      {activeScreen === 'overview' && (
        <div className="space-y-6">
          {/* Welcome Cover Banner with Animated Household Illustration */}
          <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#246B45]">
                  {profile.ward} · {lang === 'bn' ? 'সক্রিয় পরিবার' : 'Verified Household'}
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#253B2D] mt-1">
                  {lang === 'bn' ? `স্বাগতম, ${profile.nameBn}` : `Welcome back, ${profile.name}`}
                </h1>
                <p className="text-sm text-[#68766B] mt-1">
                  {lang === 'bn'
                    ? 'আপনার পাড়ার পরিচ্ছন্নতা যাত্রা এবং রিসাইক্লিং অর্জনের সারসংক্ষেপ।'
                    : 'Track your scheduled waste pickups, verified diversion totals, and Earth Gold rewards.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => onSelectScreen('ai-classifier')}
                  className="px-4 py-2.5 rounded-xl bg-[#DCEEDD] text-[#246B45] text-xs sm:text-sm font-semibold hover:bg-[#cde5cf] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {lang === 'bn' ? 'AI দিয়ে বর্জ্য যাচাই' : 'Open AI Classifier'}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectScreen('request-pickup')}
                  className="px-4 py-2.5 rounded-xl bg-[#246B45] text-white text-xs sm:text-sm font-semibold hover:bg-[#1d5738] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {lang === 'bn' ? 'পিকআপ শিডিউল করুন' : 'Schedule Pickup'}
                </button>
              </div>
            </div>
            <div className="lg:col-span-5">
              <AnimatedRoleCover variant="household" lang={lang} />
            </div>
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#68766B]">
                  {lang === 'bn' ? 'মোট রিওয়ার্ড পয়েন্ট' : 'Reward Points'}
                </span>
                <Award className="w-4 h-4 text-[#E7B85A]" />
              </div>
              <p className="text-3xl font-bold text-[#253B2D] font-mono-tabular mt-2">
                {rewardPoints.toLocaleString()}
              </p>
              <button
                type="button"
                onClick={() => onSelectScreen('redeem')}
                className="text-xs font-semibold text-[#246B45] hover:underline mt-2 cursor-pointer"
              >
                {lang === 'bn' ? 'রিওয়ার্ড ভাঙান →' : 'Redeem points →'}
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#68766B]">
                  {lang === 'bn' ? 'মোট রিসাইকেল বর্জ্য' : 'Total Recycled Waste'}
                </span>
                <Recycle className="w-4 h-4 text-[#246B45]" />
              </div>
              <p className="text-3xl font-bold text-[#253B2D] font-mono-tabular mt-2">
                {totalRecycledKg.toFixed(1)} kg
              </p>
              <p className="text-xs text-[#68766B] mt-2">
                {lang === 'bn' ? 'লক্ষ্যমাত্রা: ৫০ কেজি' : 'Monthly target: 50.0 kg'}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#68766B]">
                  {lang === 'bn' ? 'সম্পন্ন পিকআপ' : 'Completed Pickups'}
                </span>
                <CheckCircle2 className="w-4 h-4 text-[#3D8B5B]" />
              </div>
              <p className="text-3xl font-bold text-[#253B2D] font-mono-tabular mt-2">
                {completedPickups.length}
              </p>
              <p className="text-xs text-[#68766B] mt-2">
                {lang === 'bn' ? '১০০% যাচাইকৃত ওজন' : '100% verified digital weights'}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#68766B]">
                  {lang === 'bn' ? 'অপেক্ষমাণ পিকআপ' : 'Pending Pickups'}
                </span>
                <Clock className="w-4 h-4 text-[#B88628]" />
              </div>
              <p className="text-3xl font-bold text-[#253B2D] font-mono-tabular mt-2">
                {pendingPickups.length}
              </p>
              <button
                type="button"
                onClick={() => onSelectScreen('tracking')}
                className="text-xs font-semibold text-[#246B45] hover:underline mt-2 cursor-pointer"
              >
                {lang === 'bn' ? 'লাইভ স্ট্যাটাস দেখুন →' : 'View live tracker →'}
              </button>
            </div>
          </div>

          {/* Upcoming Pickup + Waste Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Upcoming Pickup Card */}
            <div className="lg:col-span-6 bg-white rounded-2xl border border-[#253B2D]/10 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#253B2D]/10">
                  <h2 className="text-lg font-bold text-[#253B2D]">
                    {lang === 'bn' ? 'আসন্ন পিকআপ কার্ড' : 'Upcoming Pickup'}
                  </h2>
                  {activePickup && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#246B45] bg-[#DCEEDD] px-2.5 py-1 rounded-lg">
                      <Truck className="w-3.5 h-3.5" />
                      <span>{statusLabel(activePickup.status)}</span>
                    </span>
                  )}
                </div>

                {activePickup ? (
                  <div className="mt-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs text-[#68766B]">
                          {lang === 'bn' ? 'পিকআপ আইডি' : 'Pickup ID'} ·{' '}
                          <span className="font-mono-tabular font-semibold text-[#253B2D]">
                            {activePickup.id}
                          </span>
                        </p>
                        <p className="text-base font-bold text-[#253B2D] mt-1">
                          {activePickup.scheduledDate} ·{' '}
                          {lang === 'bn' ? activePickup.timeSlotBn : activePickup.timeSlot}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-[#68766B]">
                          {lang === 'bn' ? 'আনুমানিক' : 'Estimated'}
                        </p>
                        <p className="text-base font-bold text-[#246B45] font-mono-tabular">
                          {activePickup.estimatedKg} kg · +{activePickup.pointsEarned} pts
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs text-[#253B2D]">
                      {activePickup.categories.map((cat) => (
                        <span
                          key={cat}
                          className="px-2.5 py-1 rounded-lg bg-[#F3F7ED] border border-[#253B2D]/10 font-medium"
                        >
                          {categoryLabel(cat)}
                        </span>
                      ))}
                    </div>

                    {activePickup.collectorName && (
                      <div className="p-3.5 rounded-xl bg-[#F3F7ED] flex items-center gap-3">
                        <AnimatedCollectorAvatar className="w-11 h-11 rounded-xl" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-[#68766B]">
                            {lang === 'bn' ? 'নির্ধারিত সংগ্রাহক' : 'Assigned Collector'}
                          </p>
                          <p className="text-sm font-bold text-[#253B2D] truncate">
                            {lang === 'bn' ? activePickup.collectorNameBn : activePickup.collectorName}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-[#68766B] py-6">
                    {lang === 'bn' ? 'কোনো সক্রিয় পিকআপ নেই।' : 'No pending pickups scheduled.'}
                  </p>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-[#253B2D]/10 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onSelectScreen('tracking')}
                  className="px-4 py-2 rounded-lg bg-[#246B45] text-white text-xs sm:text-sm font-semibold hover:bg-[#1d5738] cursor-pointer"
                >
                  {lang === 'bn' ? 'ট্র্যাকিং দেখুন' : 'Track Pickup'}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectScreen('history')}
                  className="text-xs sm:text-sm font-semibold text-[#246B45] hover:underline cursor-pointer"
                >
                  {lang === 'bn' ? 'সকল ইতিহাস' : 'View Full History'}
                </button>
              </div>
            </div>

            {/* Waste Recycling Statistics */}
            <div className="lg:col-span-6 bg-white rounded-2xl border border-[#253B2D]/10 p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#253B2D]/10">
                <h2 className="text-lg font-bold text-[#253B2D]">
                  {lang === 'bn' ? 'বর্জ্য রিসাইক্লিং পরিসংখ্যান' : 'Waste Recycling Statistics'}
                </h2>
                <span className="text-xs text-[#68766B]">
                  {lang === 'bn' ? 'ধারা অনুযায়ী (নমুনা)' : 'By stream (Sample)'}
                </span>
              </div>

              <div className="mt-5 space-y-4">
                {streamStats.map((row) => (
                  <div key={row.key}>
                    <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                      <span className="font-medium text-[#253B2D]">{categoryLabel(row.key)}</span>
                      <span className="font-mono-tabular text-[#68766B]">
                        {row.kg.toFixed(1)} kg ({row.pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#F3F7ED] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${row.color}`}
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Activities */}
          <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6">
            <h2 className="text-lg font-bold text-[#253B2D] mb-4">
              {lang === 'bn' ? 'সাম্প্রতিক কার্যক্রম' : 'Recent Activities'}
            </h2>
            <div className="divide-y divide-[#253B2D]/10">
              {householdPickups.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                >
                  <div>
                    <span className="font-mono-tabular font-semibold text-[#253B2D]">{item.id}</span>
                    <span className="mx-2 text-[#68766B]">·</span>
                    <span className="text-[#253B2D]">
                      {item.categories.map((c) => categoryLabel(c)).join(', ')}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs sm:text-sm">
                    <span className="font-mono-tabular text-[#68766B]">
                      {item.verifiedKg || item.estimatedKg} kg
                    </span>
                    <span className="font-mono-tabular font-semibold text-[#B88628]">
                      +{item.pointsEarned} pts
                    </span>
                    <span className="text-[#246B45] font-medium">{statusLabel(item.status)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SCREEN 2: REQUEST PICKUP (ENTRY & OVERVIEW) */}
      {activeScreen === 'request-pickup' && (
        <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6 sm:p-8 max-w-3xl space-y-6">
          <div>
            <p className="text-xs font-semibold text-[#246B45]">
              {lang === 'bn' ? 'ধাপ ১ / ৩ · পিকআপ শুরু' : 'Step 1 of 3 · Pickup Initialization'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#253B2D] mt-1">
              {lang === 'bn' ? 'নতুন বর্জ্য পিকআপ অনুরোধ' : 'Request a Doorstep Pickup'}
            </h1>
            <p className="text-sm text-[#68766B] mt-2 leading-relaxed">
              {lang === 'bn'
                ? 'আপনার নিবন্ধিত ঠিকানার জন্য সংগ্রাহক নির্ধারণ করতে বর্জ্যের ধরন ও সময় নির্বাচন করুন।'
                : 'Select your sorted waste streams and preferred collection window for your registered Dhaka address.'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F3F7ED] border border-[#253B2D]/10 space-y-1.5">
            <p className="text-xs font-semibold text-[#246B45]">
              {lang === 'bn' ? 'সংগ্রহের ঠিকানা' : 'Collection Address'}
            </p>
            <p className="text-sm font-bold text-[#253B2D]">
              {lang === 'bn' ? profile.addressBn : profile.address}
            </p>
            <p className="text-xs text-[#68766B]">{profile.ward} · {profile.phone}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => onSelectScreen('waste-categories')}
              className="text-left p-5 rounded-2xl border border-[#246B45] bg-[#DCEEDD]/35 hover:bg-[#DCEEDD]/55 transition-colors cursor-pointer"
            >
              <Layers className="w-6 h-6 text-[#246B45] mb-3" />
              <p className="text-base font-bold text-[#253B2D]">
                {lang === 'bn' ? 'কাস্টম বর্জ্য নির্বাচন করুন' : 'Select Waste Categories'}
              </p>
              <p className="text-xs text-[#68766B] mt-1">
                {lang === 'bn'
                  ? 'জৈব, প্লাস্টিক, কাগজ, কাঁচ বা ধাতুর ওজন নির্ধারণ করুন'
                  : 'Choose exact streams and estimated kilograms'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onSelectScreen('ai-classifier')}
              className="text-left p-5 rounded-2xl border border-[#253B2D]/15 bg-white hover:border-[#246B45] transition-colors cursor-pointer"
            >
              <Camera className="w-6 h-6 text-[#3D8B5B] mb-3" />
              <p className="text-base font-bold text-[#253B2D]">
                {lang === 'bn' ? 'আগে AI দিয়ে শনাক্ত করুন' : 'Verify Items with AI First'}
              </p>
              <p className="text-xs text-[#68766B] mt-1">
                {lang === 'bn'
                  ? 'সঠিক ক্যাটাগরি জানতে বর্জ্যের ছবি স্ক্যান করুন'
                  : 'Unsure about an item? Scan a photo before scheduling'}
              </p>
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 3: WASTE CATEGORY SELECTION */}
      {activeScreen === 'waste-categories' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6">
            <p className="text-xs font-semibold text-[#246B45]">
              {lang === 'bn' ? 'ধাপ ২ / ৩ · বর্জ্য ক্যাটাগরি নির্বাচন' : 'Step 2 of 3 · Waste Category Selection'}
            </p>
            <h1 className="text-2xl font-bold text-[#253B2D] mt-1">
              {lang === 'bn' ? 'আলাদা করা বর্জ্যের ধরন ও ওজন দিন' : 'Select Sorted Streams & Estimated Weight'}
            </h1>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {WASTE_CATEGORIES.map((cat) => {
                const kg = categoryWeights[cat.key];
                const selected = kg > 0;
                return (
                  <div
                    key={cat.key}
                    className={`rounded-2xl border p-5 transition-colors ${
                      selected
                        ? 'border-[#246B45] bg-[#DCEEDD]/30'
                        : 'border-[#253B2D]/10 bg-[#F3F7ED]/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-[#253B2D]">
                          {lang === 'bn' ? cat.nameBn : cat.name}
                        </h3>
                        <p className="text-xs text-[#246B45] font-mono-tabular font-semibold mt-0.5">
                          +{cat.pointsPerKg} {lang === 'bn' ? 'পয়েন্ট/কেজি' : 'pts/kg'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setCategoryWeights((prev) => ({
                            ...prev,
                            [cat.key]: prev[cat.key] > 0 ? 0 : 2,
                          }))
                        }
                        className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                          selected
                            ? 'bg-[#246B45] text-white'
                            : 'bg-white border border-[#253B2D]/15 text-[#253B2D]'
                        }`}
                      >
                        {selected
                          ? lang === 'bn'
                            ? 'নির্বাচিত'
                            : 'Selected'
                          : lang === 'bn'
                            ? 'যোগ করুন'
                            : 'Select'}
                      </button>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3 pt-4 border-t border-[#253B2D]/10">
                      <span className="text-xs text-[#68766B]">
                        {lang === 'bn' ? 'আনুমানিক ওজন (কেজি)' : 'Est. weight (kg)'}
                      </span>
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setCategoryWeights((prev) => ({
                              ...prev,
                              [cat.key]: Math.max(0, Number((prev[cat.key] - 0.5).toFixed(1))),
                            }))
                          }
                          className="w-7 h-7 rounded-lg bg-white border border-[#253B2D]/15 text-sm font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-12 text-center font-mono-tabular text-sm font-bold text-[#253B2D]">
                          {kg.toFixed(1)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setCategoryWeights((prev) => ({
                              ...prev,
                              [cat.key]: Number((prev[cat.key] + 0.5).toFixed(1)),
                            }))
                          }
                          className="w-7 h-7 rounded-lg bg-white border border-[#253B2D]/15 text-sm font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 pt-5 border-t border-[#253B2D]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-6">
                <div>
                  <p className="text-xs text-[#68766B]">
                    {lang === 'bn' ? 'মোট ওজন' : 'Total Estimated'}
                  </p>
                  <p className="text-xl font-bold text-[#253B2D] font-mono-tabular">
                    {draftEstimatedKg.toFixed(1)} kg
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#68766B]">
                    {lang === 'bn' ? 'সম্ভাব্য পয়েন্ট' : 'Estimated Earth Gold'}
                  </p>
                  <p className="text-xl font-bold text-[#B88628] font-mono-tabular">
                    +{draftEstimatedPoints} pts
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={selectedCategories.length === 0}
                onClick={() => onSelectScreen('schedule-pickup')}
                className="px-6 py-3 rounded-xl bg-[#246B45] text-white text-sm font-semibold hover:bg-[#1d5738] disabled:opacity-45 cursor-pointer"
              >
                {lang === 'bn' ? 'সময় নির্ধারণে যান →' : 'Continue to Scheduling →'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SCREEN 4: PICKUP SCHEDULING */}
      {activeScreen === 'schedule-pickup' && (
        <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6 sm:p-8 max-w-3xl">
          <p className="text-xs font-semibold text-[#246B45]">
            {lang === 'bn' ? 'ধাপ ৩ / ৩ · সময় ও নিশ্চিতকরণ' : 'Step 3 of 3 · Pickup Scheduling'}
          </p>
          <h1 className="text-2xl font-bold text-[#253B2D] mt-1">
            {lang === 'bn' ? 'সংগ্রহের তারিখ ও সময় নির্ধারণ করুন' : 'Choose Collection Date & Time Window'}
          </h1>

          <form onSubmit={handleConfirmSchedule} className="mt-6 space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[#253B2D] mb-2">
                {lang === 'bn' ? 'তারিখ নির্বাচন করুন' : 'Preferred Date'}
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {['Today', 'Tomorrow', 'In 2 Days'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setScheduleDate(d)}
                    className={`py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer ${
                      scheduleDate === d
                        ? 'border-[#246B45] bg-[#DCEEDD] text-[#246B45]'
                        : 'border-[#253B2D]/15 bg-white text-[#253B2D]'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#253B2D] mb-2">
                {lang === 'bn' ? 'সময়সূচি' : 'Collection Slot'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  '08:00 AM – 09:30 AM',
                  '09:30 AM – 11:00 AM',
                  '03:30 PM – 05:00 PM',
                ].map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTimeSlot(slot)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold font-mono-tabular cursor-pointer ${
                      timeSlot === slot
                        ? 'border-[#246B45] bg-[#DCEEDD] text-[#246B45]'
                        : 'border-[#253B2D]/15 bg-white text-[#253B2D]'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#253B2D] mb-1.5">
                {lang === 'bn' ? 'সংগ্রাহকের জন্য নির্দেশনা' : 'Gate / Collection Notes'}
              </label>
              <textarea
                rows={2}
                value={pickupNotes}
                onChange={(e) => setPickupNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm text-[#253B2D] focus:outline-none focus:border-[#246B45]"
              />
            </div>

            <div className="p-4 rounded-xl bg-[#F3F7ED] border border-[#253B2D]/10 flex flex-wrap items-center justify-between gap-3 text-sm">
              <div>
                <p className="text-xs text-[#68766B]">
                  {lang === 'bn' ? 'নির্বাচিত বর্জ্য' : 'Selected Streams'}
                </p>
                <p className="font-semibold text-[#253B2D]">
                  {selectedCategories.length > 0
                    ? selectedCategories.map((c) => categoryLabel(c)).join(', ')
                    : lang === 'bn'
                      ? 'কোনো ক্যাটাগরি নেই'
                      : 'None selected'}
                </p>
              </div>
              <div className="text-right font-mono-tabular">
                <p className="font-bold text-[#246B45]">
                  {draftEstimatedKg.toFixed(1)} kg · +{draftEstimatedPoints} pts
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => onSelectScreen('waste-categories')}
                className="px-4 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm font-semibold text-[#253B2D] cursor-pointer"
              >
                {lang === 'bn' ? '← ক্যাটাগরি পরিবর্তন' : '← Edit Categories'}
              </button>
              <button
                type="submit"
                disabled={selectedCategories.length === 0}
                className="px-6 py-3 rounded-xl bg-[#246B45] text-white text-sm font-semibold hover:bg-[#1d5738] disabled:opacity-45 cursor-pointer"
              >
                {lang === 'bn' ? 'পিকআপ নিশ্চিত করুন' : 'Confirm Pickup Request'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SCREEN 5: PICKUP TRACKING */}
      {activeScreen === 'tracking' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#253B2D]/10">
              <div>
                <p className="text-xs font-semibold text-[#246B45]">
                  {lang === 'bn' ? 'লাইভ পিকআপ ট্র্যাকার' : 'Real-Time Pickup Progress'}
                </p>
                <h1 className="text-2xl font-bold text-[#253B2D] mt-1">
                  {activePickup
                    ? `${activePickup.id} · ${activePickup.scheduledDate}`
                    : lang === 'bn'
                      ? 'সক্রিয় ট্র্যাকিং'
                      : 'Active Tracking'}
                </h1>
              </div>

              {activePickup && activePickup.status !== 'completed' && (
                <button
                  type="button"
                  onClick={() => onAdvanceTracking(activePickup.id)}
                  className="px-4 py-2 rounded-xl bg-[#DCEEDD] text-[#246B45] text-xs sm:text-sm font-semibold hover:bg-[#cde5cf] cursor-pointer"
                >
                  {lang === 'bn' ? 'পরবর্তী ধাপ সিমুলেট করুন' : 'Simulate Next Stage'}
                </button>
              )}
            </div>

            {activePickup ? (
              <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 space-y-5">
                  {[
                    {
                      key: 'pending',
                      title: lang === 'bn' ? 'অনুরোধ গৃহীত হয়েছে' : 'Pickup Requested',
                      desc: lang === 'bn'
                        ? 'আপনার ওয়ার্ডের সংগ্রাহকদের কাছে অনুরোধ পাঠানো হয়েছে।'
                        : 'Request broadcasted to verified collectors in your ward.',
                    },
                    {
                      key: 'accepted',
                      title: lang === 'bn' ? 'সংগ্রাহক নির্ধারিত' : 'Collector Assigned',
                      desc: lang === 'bn'
                        ? 'যাচাইকৃত সংগ্রাহক আপনার পিকআপ নিশ্চিত করেছেন।'
                        : 'Verified ward collector confirmed your collection slot.',
                    },
                    {
                      key: 'collecting',
                      title: lang === 'bn' ? 'সংগ্রাহক পথে / ওজন চলছে' : 'Collector En Route & Weighing',
                      desc: lang === 'bn'
                        ? 'ডিজিটাল স্কেলে প্রতিটি বর্জ্য ধারা পরিমাপ করা হচ্ছে।'
                        : 'Digital scale verification of sorted streams at your gate.',
                    },
                    {
                      key: 'completed',
                      title: lang === 'bn' ? 'সম্পন্ন ও পয়েন্ট যুক্ত' : 'Verified & Points Credited',
                      desc: lang === 'bn'
                        ? 'আপনার ওয়ালেটে আর্থ গোল্ড পয়েন্ট যোগ করা হয়েছে।'
                        : 'Earth Gold points added to your household wallet.',
                    },
                  ].map((step, idx) => {
                    const order = ['pending', 'accepted', 'collecting', 'completed'];
                    const currentIdx = order.indexOf(activePickup.status);
                    const done = idx <= currentIdx;
                    return (
                      <div key={step.key} className="flex items-start gap-4">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            done
                              ? 'bg-[#246B45] text-white'
                              : 'bg-[#F3F7ED] text-[#68766B] border border-[#253B2D]/15'
                          }`}
                        >
                          {done ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                        </div>
                        <div className="pt-0.5">
                          <p className={`text-sm font-bold ${done ? 'text-[#253B2D]' : 'text-[#68766B]'}`}>
                            {step.title}
                          </p>
                          <p className="text-xs text-[#68766B] mt-0.5">{step.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="lg:col-span-5 bg-[#F3F7ED] rounded-2xl border border-[#253B2D]/10 p-5 space-y-4">
                  <div className="flex items-center gap-3.5">
                    <AnimatedCollectorAvatar className="w-14 h-14 rounded-xl" />
                    <div>
                      <p className="text-xs text-[#246B45] font-semibold">
                        {lang === 'bn' ? 'যাচাইকৃত সংগ্রাহক' : 'Verified Ward Collector'}
                      </p>
                      <p className="text-base font-bold text-[#253B2D]">
                        {lang === 'bn'
                          ? activePickup.collectorNameBn || 'রফিকুল ইসলাম'
                          : activePickup.collectorName || 'Rafiqul Islam'}
                      </p>
                      <p className="text-xs text-[#68766B] font-mono-tabular">EV-04 · 4.9 ★</p>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-[#253B2D]/10 text-xs space-y-2 text-[#253B2D]">
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#246B45]" />
                      <span>{lang === 'bn' ? activePickup.addressBn : activePickup.address}</span>
                    </p>
                    <p className="flex items-center gap-2 font-mono-tabular">
                      <Phone className="w-4 h-4 text-[#246B45]" />
                      <span>+8801819442190</span>
                    </p>
                    <a
                      href="tel:+8801819442190"
                      className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#246B45] text-white font-semibold hover:bg-[#1d5738]"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>{lang === 'bn' ? 'সরাসরি কল করুন' : 'Call Collector Now'}</span>
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <p className="py-8 text-sm text-[#68766B]">
                {lang === 'bn' ? 'কোনো পিকআপ পাওয়া যায়নি।' : 'No pickups available to track.'}
              </p>
            )}
          </div>

          <CollectorLiveMap
            lang={lang}
            mode="household-view"
            collectors={collectors}
            userLocation={{
              lat: profile.lat,
              lng: profile.lng,
              label: `${profile.name} · ${profile.ward}`,
              labelBn: `${profile.nameBn} · ${profile.ward}`,
            }}
          />
        </div>
      )}

      {/* SCREEN 5B: NEARBY COLLECTORS GOOGLE MAP */}
      {activeScreen === 'nearby-map' && (
        <CollectorLiveMap
          lang={lang}
          mode="household-view"
          collectors={collectors}
          userLocation={{
            lat: profile.lat,
            lng: profile.lng,
            label: `${profile.name} · ${profile.ward}`,
            labelBn: `${profile.nameBn} · ${profile.ward}`,
          }}
        />
      )}

      {/* SCREEN 6: PICKUP HISTORY */}
      {activeScreen === 'history' && (
        <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#253B2D]/10">
            <h1 className="text-xl font-bold text-[#253B2D]">
              {lang === 'bn' ? 'পিকআপ ইতিহাস' : 'Pickup History'}
            </h1>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F3F7ED] border border-[#253B2D]/10">
                {(['all', 'active', 'completed'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setHistoryFilter(f)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      historyFilter === f ? 'bg-white text-[#246B45]' : 'text-[#68766B]'
                    }`}
                  >
                    {f === 'all'
                      ? lang === 'bn'
                        ? 'সব'
                        : 'All'
                      : f === 'active'
                        ? lang === 'bn'
                          ? 'চলমান'
                          : 'Active'
                        : lang === 'bn'
                          ? 'সম্পন্ন'
                          : 'Completed'}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#68766B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder={lang === 'bn' ? 'খুঁজুন...' : 'Search ID or date...'}
                  className="pl-8 pr-3 py-1.5 rounded-lg border border-[#253B2D]/15 text-xs focus:outline-none focus:border-[#246B45]"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#253B2D]/10 text-xs text-[#68766B]">
                  <th className="py-3 pr-4 font-semibold">ID</th>
                  <th className="py-3 pr-4 font-semibold">{lang === 'bn' ? 'তারিখ' : 'Date'}</th>
                  <th className="py-3 pr-4 font-semibold">{lang === 'bn' ? 'বর্জ্যের ধরন' : 'Streams'}</th>
                  <th className="py-3 pr-4 font-semibold text-right">{lang === 'bn' ? 'ওজন' : 'Weight'}</th>
                  <th className="py-3 pr-4 font-semibold text-right">{lang === 'bn' ? 'পয়েন্ট' : 'Points'}</th>
                  <th className="py-3 font-semibold">{lang === 'bn' ? 'অবস্থা' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#253B2D]/10">
                {filteredHistory.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F3F7ED]/50">
                    <td className="py-3.5 pr-4 font-mono-tabular font-semibold text-[#253B2D]">
                      {row.id}
                    </td>
                    <td className="py-3.5 pr-4 text-xs sm:text-sm text-[#68766B]">
                      {row.scheduledDate}
                    </td>
                    <td className="py-3.5 pr-4 text-xs sm:text-sm text-[#253B2D]">
                      {row.categories.map((c) => categoryLabel(c)).join(', ')}
                    </td>
                    <td className="py-3.5 pr-4 text-right font-mono-tabular text-[#253B2D]">
                      {(row.verifiedKg || row.estimatedKg).toFixed(1)} kg
                    </td>
                    <td className="py-3.5 pr-4 text-right font-mono-tabular font-semibold text-[#B88628]">
                      +{row.pointsEarned}
                    </td>
                    <td className="py-3.5 text-xs font-semibold text-[#246B45]">
                      {statusLabel(row.status)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SCREEN 7: REWARDS DASHBOARD */}
      {activeScreen === 'rewards' && (
        <div className="space-y-6">
          <div className="bg-[#253B2D] text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold text-[#E7B85A]">
                {lang === 'bn' ? 'আর্থ গোল্ড রিওয়ার্ড ওয়ালেট' : 'Earth Gold Rewards Wallet'}
              </p>
              <p className="text-4xl sm:text-5xl font-extrabold font-mono-tabular mt-2">
                {rewardPoints.toLocaleString()}{' '}
                <span className="text-lg font-semibold text-[#DCEEDD]">pts</span>
              </p>
              <p className="text-xs sm:text-sm text-[#DCEEDD] mt-2">
                {lang === 'bn'
                  ? 'গোল্ড নেইবার স্তর · প্রতি যাচাইকৃত পিকআপে ১০% বোনাস প্রযোজ্য'
                  : 'Neighborhood Steward Tier · 10% bonus active on verified dry recyclables'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectScreen('redeem')}
              className="px-5 py-3 rounded-xl bg-[#E7B85A] text-[#253B2D] text-sm font-bold hover:bg-[#ddb04f] cursor-pointer whitespace-nowrap"
            >
              {lang === 'bn' ? 'রিওয়ার্ড ভাউচার দেখুন' : 'Browse Redeemable Rewards'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6">
              <h2 className="text-lg font-bold text-[#253B2D] mb-4">
                {lang === 'bn' ? 'পয়েন্ট অর্জনের হার' : 'Points Rate by Waste Stream'}
              </h2>
              <div className="divide-y divide-[#253B2D]/10">
                {WASTE_CATEGORIES.map((c) => (
                  <div key={c.key} className="py-3 flex items-center justify-between text-sm">
                    <span className="font-medium text-[#253B2D]">
                      {lang === 'bn' ? c.nameBn : c.name}
                    </span>
                    <span className="font-mono-tabular font-bold text-[#246B45]">
                      +{c.pointsPerKg} {lang === 'bn' ? 'পয়েন্ট/কেজি' : 'pts/kg'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6">
              <h2 className="text-lg font-bold text-[#253B2D] mb-4">
                {lang === 'bn' ? 'ভাঙানো রিওয়ার্ডসমূহ' : 'Redemption History'}
              </h2>
              {redemptions.length === 0 ? (
                <p className="text-sm text-[#68766B]">
                  {lang === 'bn' ? 'এখনো কোনো রিওয়ার্ড ভাঙানো হয়নি।' : 'No rewards redeemed yet.'}
                </p>
              ) : (
                <div className="divide-y divide-[#253B2D]/10">
                  {redemptions.map((r) => (
                    <div key={r.id} className="py-3 flex items-center justify-between gap-2 text-sm">
                      <div>
                        <p className="font-semibold text-[#253B2D]">
                          {lang === 'bn' ? r.rewardTitleBn : r.rewardTitle}
                        </p>
                        <p className="text-xs text-[#68766B] font-mono-tabular">
                          {r.code} · {r.date}
                        </p>
                      </div>
                      <span className="font-mono-tabular font-semibold text-[#246B45]">
                        -{r.pointsSpent} pts
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SCREEN 8: REWARD REDEMPTION */}
      {activeScreen === 'redeem' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[#253B2D]">
                {lang === 'bn' ? 'রিওয়ার্ড রিডেম্পশন ক্যাটালগ' : 'Reward Redemption Catalog'}
              </h1>
              <p className="text-sm text-[#68766B] mt-1">
                {lang === 'bn'
                  ? 'আপনার অর্জিত পয়েন্ট দিয়ে স্থানীয় পার্টনার সুবিধা সংগ্রহ করুন।'
                  : 'Convert your Earth Gold points into digital cashback, groceries, or neighborhood saplings.'}
              </p>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-[#F3F7ED] border border-[#253B2D]/10">
              <span className="text-xs text-[#68766B] block">
                {lang === 'bn' ? 'বর্তমান ব্যালেন্স' : 'Available Balance'}
              </span>
              <span className="text-xl font-bold text-[#B88628] font-mono-tabular">
                {rewardPoints.toLocaleString()} pts
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {REWARD_OPTIONS.map((item) => {
              const affordable = rewardPoints >= item.pointsCost;
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-[#253B2D]/10 p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-3">
                      <span className="font-semibold text-[#246B45]">
                        {lang === 'bn' ? item.partnerBn : item.partner}
                      </span>
                      <span className="font-mono-tabular font-bold text-[#B88628]">
                        {item.pointsCost} pts
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#253B2D]">
                      {lang === 'bn' ? item.titleBn : item.title}
                    </h3>
                    <p className="text-xs font-semibold text-[#3D8B5B] mt-1">
                      {lang === 'bn' ? item.valueLabelBn : item.valueLabel}
                    </p>
                    <p className="text-sm text-[#68766B] mt-2.5 leading-relaxed">
                      {lang === 'bn' ? item.descriptionBn : item.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!affordable}
                    onClick={() => {
                      setSelectedReward(item);
                      setRedeemResult(null);
                    }}
                    className="mt-6 w-full py-2.5 rounded-xl bg-[#246B45] text-white text-sm font-semibold hover:bg-[#1d5738] disabled:bg-[#F3F7ED] disabled:text-[#68766B] transition-colors cursor-pointer"
                  >
                    {affordable
                      ? lang === 'bn'
                        ? 'রিওয়ার্ড সংগ্রহ করুন'
                        : 'Redeem Reward'
                      : lang === 'bn'
                        ? 'পর্যাপ্ত পয়েন্ট নেই'
                        : 'Need More Points'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SCREEN 9: AI WASTE CLASSIFIER */}
      {activeScreen === 'ai-classifier' && (
        <AiWasteClassifierWidget
          lang={lang}
          onScheduleCategory={(cat) => {
            setCategoryWeights((prev) => ({ ...prev, [cat]: Math.max(prev[cat], 2.5) }));
            onSelectScreen('waste-categories');
          }}
        />
      )}

      {/* SCREEN 10: AI SORTING CHATBOT */}
      {activeScreen === 'ai-chatbot' && (
        <div className="max-w-3xl">
          <AiSortingChatbotWidget
            lang={lang}
            onOpenGuide={() => onNavigateApp('guide')}
          />
        </div>
      )}

      {/* SCREEN 11: HOUSEHOLD PROFILE */}
      {activeScreen === 'profile' && (
        <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6 sm:p-8 max-w-2xl">
          <h1 className="text-2xl font-bold text-[#253B2D]">
            {lang === 'bn' ? 'হাউসহোল্ড প্রোফাইল ও ঠিকানা' : 'Household Profile & Address'}
          </h1>
          <p className="text-sm text-[#68766B] mt-1">
            {lang === 'bn'
              ? 'পিকআপ ও রিওয়ার্ড নোটিফিকেশনের জন্য আপনার তথ্য হালনাগাদ রাখুন।'
              : 'Keep your Dhaka ward address and contact details updated for reliable doorstep pickups.'}
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateProfile(profileForm);
              setProfileSaved(true);
              window.setTimeout(() => setProfileSaved(false), 2500);
            }}
            className="mt-6 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#253B2D] mb-1">
                  {lang === 'bn' ? 'নাম (ইংরেজি)' : 'Full Name'}
                </label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#253B2D] mb-1">
                  {lang === 'bn' ? 'মোবাইল নম্বর' : 'Phone Number'}
                </label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm font-mono-tabular"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#253B2D] mb-1">
                  {lang === 'bn' ? 'ইমেইল' : 'Email'}
                </label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#253B2D] mb-1">
                  {lang === 'bn' ? 'ওয়ার্ড / এলাকা' : 'Ward / Neighborhood'}
                </label>
                <input
                  type="text"
                  value={profileForm.ward}
                  onChange={(e) => setProfileForm({ ...profileForm, ward: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#253B2D] mb-1">
                {lang === 'bn' ? 'বিস্তারিত ঠিকানা' : 'Street Address'}
              </label>
              <input
                type="text"
                value={profileForm.address}
                onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm"
              />
            </div>

            <div className="pt-2 flex items-center gap-4">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#246B45] text-white text-sm font-semibold hover:bg-[#1d5738] cursor-pointer"
              >
                {lang === 'bn' ? 'তথ্য সংরক্ষণ করুন' : 'Save Changes'}
              </button>
              {profileSaved && (
                <span className="text-xs font-semibold text-[#246B45] inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{lang === 'bn' ? 'প্রোফাইল হালনাগাদ হয়েছে' : 'Profile updated'}</span>
                </span>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Confirmation Modal after Scheduling Pickup */}
      {confirmedPickup && (
        <div className="fixed inset-0 z-50 bg-[#253B2D]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#253B2D]/15 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-xl bg-[#DCEEDD] text-[#246B45] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <button
                type="button"
                onClick={() => setConfirmedPickup(null)}
                className="p-1.5 rounded-lg text-[#68766B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#253B2D]">
                {lang === 'bn' ? 'পিকআপ অনুরোধ নিশ্চিত হয়েছে' : 'Pickup Request Confirmed'}
              </h3>
              <p className="text-sm text-[#68766B] mt-1">
                {lang === 'bn'
                  ? 'আপনার অনুরোধ স্থানীয় সংগ্রাহকদের তালিকায় যুক্ত হয়েছে।'
                  : 'Your request is now visible to verified collectors in your ward.'}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F3F7ED] text-xs space-y-1.5 font-mono-tabular">
              <p>ID: {confirmedPickup.id}</p>
              <p>
                {confirmedPickup.scheduledDate} · {confirmedPickup.timeSlot}
              </p>
              <p className="text-[#246B45] font-semibold">
                {confirmedPickup.estimatedKg} kg · +{confirmedPickup.pointsEarned} pts
              </p>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmedPickup(null);
                  onSelectScreen('tracking');
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#246B45] text-white text-sm font-semibold cursor-pointer"
              >
                {lang === 'bn' ? 'ট্র্যাকিং দেখুন' : 'Track Request'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmedPickup(null);
                  onSelectScreen('overview');
                }}
                className="flex-1 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm font-semibold cursor-pointer"
              >
                {lang === 'bn' ? 'ড্যাশবোর্ড' : 'Overview'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reward Redemption Confirmation Modal */}
      {selectedReward && (
        <div className="fixed inset-0 z-50 bg-[#253B2D]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#253B2D]/15 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#246B45]">
                {lang === 'bn' ? selectedReward.partnerBn : selectedReward.partner}
              </span>
              <button
                type="button"
                onClick={() => setSelectedReward(null)}
                className="p-1 rounded-lg text-[#68766B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!redeemResult ? (
              <>
                <h3 className="text-xl font-bold text-[#253B2D]">
                  {lang === 'bn' ? selectedReward.titleBn : selectedReward.title}
                </h3>
                <p className="text-sm text-[#68766B]">
                  {lang === 'bn'
                    ? `আপনার অ্যাকাউন্ট থেকে ${selectedReward.pointsCost} পয়েন্ট কেটে নেওয়া হবে।`
                    : `${selectedReward.pointsCost} Earth Gold points will be redeemed from your balance.`}
                </p>
                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedReward(null)}
                    className="flex-1 py-2.5 rounded-xl border border-[#253B2D]/15 text-sm font-semibold cursor-pointer"
                  >
                    {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const res = onRedeemReward(selectedReward);
                      if (res) setRedeemResult(res);
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-[#246B45] text-white text-sm font-semibold cursor-pointer"
                  >
                    {lang === 'bn' ? 'নিশ্চিত করুন' : 'Confirm Redeem'}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="w-11 h-11 rounded-xl bg-[#DCEEDD] text-[#246B45] flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[#253B2D]">
                  {lang === 'bn' ? 'রিওয়ার্ড সফলভাবে ভাঙানো হয়েছে' : 'Reward Redeemed!'}
                </h3>
                <div className="p-4 rounded-xl bg-[#F3F7ED] border border-[#253B2D]/10">
                  <p className="text-xs text-[#68766B]">
                    {lang === 'bn' ? 'ভাউচার কোড' : 'Voucher Reference Code'}
                  </p>
                  <p className="text-lg font-bold font-mono-tabular text-[#246B45] mt-1">
                    {redeemResult.code}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedReward(null)}
                  className="w-full py-2.5 rounded-xl bg-[#246B45] text-white text-sm font-semibold cursor-pointer"
                >
                  {lang === 'bn' ? 'সম্পন্ন' : 'Done'}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
