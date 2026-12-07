import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ClipboardCheck,
  LayoutDashboard,
  MapPin,
  Search,
  ShieldCheck,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { WEEKLY_WASTE_ANALYTICS } from '../data/mockData';
import {
  AdminScreen,
  AppView,
  CollectorRecord,
  DisputeRecord,
  HouseholdLocation,
  Language,
  PickupRequest,
} from '../types';
import { CollectorLiveMap } from './CollectorLiveMap';
import { DashboardShell, NavItem } from './DashboardShell';

interface AdminDashboardProps {
  lang: Language;
  onToggleLang: (lang: Language) => void;
  onNavigateApp: (view: AppView) => void;
  activeScreen: AdminScreen;
  onSelectScreen: (screen: AdminScreen) => void;
  collectors: CollectorRecord[];
  households: HouseholdLocation[];
  onVerifyCollector: (collectorId: string, status: CollectorRecord['verificationStatus']) => void;
  pickups: PickupRequest[];
  disputes: DisputeRecord[];
  onResolveDispute: (disputeId: string, note: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  lang,
  onToggleLang,
  onNavigateApp,
  activeScreen,
  onSelectScreen,
  collectors,
  households,
  onVerifyCollector,
  pickups,
  disputes,
  onResolveDispute,
}) => {
  const [collectorFilter, setCollectorFilter] = useState<'all' | 'pending' | 'verified' | 'review'>('all');
  const [collectorSearch, setCollectorSearch] = useState('');
  const [inspectCollector, setInspectCollector] = useState<CollectorRecord | null>(null);

  const [pickupStatusFilter, setPickupStatusFilter] = useState<'all' | PickupRequest['status']>('all');
  const [pickupSearch, setPickupSearch] = useState('');

  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  const pendingVerificationCount = collectors.filter(
    (c) => c.verificationStatus === 'pending' || c.verificationStatus === 'review',
  ).length;
  const completedPickupsCount = pickups.filter((p) => p.status === 'completed').length;
  const openDisputesCount = disputes.filter((d) => d.status === 'open').length;
  const totalPointsIssued = pickups.reduce((sum, p) => sum + p.pointsEarned, 0) + 148200;

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Admin Overview', labelBn: 'অ্যাডমিন ওভারভিউ', icon: LayoutDashboard },
    {
      id: 'collectors',
      label: 'Collector Verification',
      labelBn: 'সংগ্রাহক যাচাই',
      icon: ShieldCheck,
      badge: pendingVerificationCount,
    },
    {
      id: 'pickups',
      label: 'Pickup Monitoring',
      labelBn: 'পিকআপ মনিটরিং',
      icon: Truck,
      badge: pickups.length,
    },
    {
      id: 'live-map',
      label: 'Live Network Map',
      labelBn: 'পরিবার ও সংগ্রাহক ম্যাপ',
      icon: MapPin,
      badge: collectors.length + households.length,
    },
    {
      id: 'disputes',
      label: 'Dispute Management',
      labelBn: 'অভিযোগ সমাধান',
      icon: AlertTriangle,
      badge: openDisputesCount,
    },
  ];

  const currentNav = navItems.find((n) => n.id === activeScreen) || navItems[0];

  const filteredCollectors = collectors.filter((c) => {
    if (collectorFilter !== 'all' && c.verificationStatus !== collectorFilter) return false;
    if (!collectorSearch.trim()) return true;
    const q = collectorSearch.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.ward.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q)
    );
  });

  const filteredPickups = pickups.filter((p) => {
    if (pickupStatusFilter !== 'all' && p.status !== pickupStatusFilter) return false;
    if (!pickupSearch.trim()) return true;
    const q = pickupSearch.toLowerCase();
    return (
      p.id.toLowerCase().includes(q) ||
      p.householdName.toLowerCase().includes(q) ||
      p.ward.toLowerCase().includes(q)
    );
  });

  const verificationLabel = (status: CollectorRecord['verificationStatus']) => {
    if (lang === 'bn') {
      if (status === 'verified') return 'অনুমোদিত';
      if (status === 'pending') return 'অপেক্ষমাণ';
      return 'পর্যালোচনাধীন';
    }
    if (status === 'verified') return 'Verified';
    if (status === 'pending') return 'Pending NID';
    return 'Under Review';
  };

  return (
    <DashboardShell
      role="admin"
      lang={lang}
      onToggleLang={onToggleLang}
      onNavigateApp={onNavigateApp}
      navItems={navItems}
      activeScreen={activeScreen}
      onSelectScreen={(id) => onSelectScreen(id as AdminScreen)}
      breadcrumbTitle={lang === 'bn' ? currentNav.labelBn : currentNav.label}
      userName={lang === 'bn' ? 'নগর অপারেশনস ডেস্ক' : 'City Operations Lead'}
      userSubtitle="Dhaka Pilot · Municipal Console"
    >
      {/* ADMIN OVERVIEW */}
      {activeScreen === 'overview' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#246B45]">
                {lang === 'bn' ? 'পাইলট অপারেশনস মনিটরিং' : 'Municipal Operations Overview'}
              </p>
              <h1 className="text-2xl font-bold text-[#253B2D] mt-1">
                {lang === 'bn'
                  ? 'পরিবেশবন্ধু সিটি কর্পোরেশন ড্যাশবোর্ড'
                  : 'ParibeshBondhu Operations Console'}
              </h1>
            </div>
            <span className="text-xs text-[#68766B]">
              {lang === 'bn' ? 'নমুনা পাইলট তথ্য প্রদর্শিত হচ্ছে' : 'Sample Pilot Analytics'}
            </span>
          </div>

          {/* 6 KPI Analytics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-5">
              <div className="flex items-center justify-between text-xs text-[#68766B]">
                <span>{lang === 'bn' ? 'মোট নিবন্ধিত পরিবার' : 'Total Households'}</span>
                <Users className="w-4 h-4 text-[#246B45]" />
              </div>
              <p className="text-3xl font-bold text-[#253B2D] font-mono-tabular mt-2">1,240</p>
            </div>

            <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-5">
              <div className="flex items-center justify-between text-xs text-[#68766B]">
                <span>{lang === 'bn' ? 'নিবন্ধিত সংগ্রাহক' : 'Registered Collectors'}</span>
                <Truck className="w-4 h-4 text-[#3D8B5B]" />
              </div>
              <p className="text-3xl font-bold text-[#253B2D] font-mono-tabular mt-2">
                {collectors.length}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-5">
              <div className="flex items-center justify-between text-xs text-[#68766B]">
                <span>{lang === 'bn' ? 'যাচাই অপেক্ষমাণ সংগ্রাহক' : 'Pending Verification'}</span>
                <ShieldCheck className="w-4 h-4 text-[#B88628]" />
              </div>
              <p className="text-3xl font-bold text-[#B88628] font-mono-tabular mt-2">
                {pendingVerificationCount}
              </p>
              <button
                type="button"
                onClick={() => onSelectScreen('collectors')}
                className="text-xs font-semibold text-[#246B45] hover:underline mt-1 cursor-pointer"
              >
                {lang === 'bn' ? 'সংগ্রাহক যাচাই করুন →' : 'Review queue →'}
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-5">
              <div className="flex items-center justify-between text-xs text-[#68766B]">
                <span>{lang === 'bn' ? 'মোট পিকআপ অনুরোধ' : 'Total Pickup Requests'}</span>
                <ClipboardCheck className="w-4 h-4 text-[#246B45]" />
              </div>
              <p className="text-3xl font-bold text-[#253B2D] font-mono-tabular mt-2">
                {pickups.length}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-5">
              <div className="flex items-center justify-between text-xs text-[#68766B]">
                <span>{lang === 'bn' ? 'সম্পন্ন বনাম চলমান' : 'Completed / Pending'}</span>
                <CheckCircle2 className="w-4 h-4 text-[#3D8B5B]" />
              </div>
              <p className="text-3xl font-bold text-[#253B2D] font-mono-tabular mt-2">
                {completedPickupsCount} / {pickups.length - completedPickupsCount}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-5">
              <div className="flex items-center justify-between text-xs text-[#68766B]">
                <span>{lang === 'bn' ? 'প্রদানকৃত রিওয়ার্ড পয়েন্ট' : 'Reward Points Issued'}</span>
                <Award className="w-4 h-4 text-[#E7B85A]" />
              </div>
              <p className="text-3xl font-bold text-[#246B45] font-mono-tabular mt-2">
                {totalPointsIssued.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Waste Volume Analytics Stacked Bar Chart */}
          <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#253B2D]/10">
              <div>
                <h2 className="text-lg font-bold text-[#253B2D]">
                  {lang === 'bn'
                    ? 'সাপ্তাহিক বর্জ্য সংগ্রহ বিশ্লেষণ (কেজি)'
                    : 'Weekly Waste Volume Analytics (kg)'}
                </h2>
                <p className="text-xs text-[#68766B] mt-0.5">
                  {lang === 'bn'
                    ? 'জৈব, প্লাস্টিক, কাগজ এবং কাঁচ/ধাতু অনুযায়ী দৈনিক সংগ্রহ'
                    : 'Daily ward recovery split across Organic, Plastic, Paper, and Glass/Metal'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#246B45]" />
                  <span>{lang === 'bn' ? 'জৈব' : 'Organic'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#3D8B5B]" />
                  <span>{lang === 'bn' ? 'প্লাস্টিক' : 'Plastic'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#E7B85A]" />
                  <span>{lang === 'bn' ? 'কাগজ ও ধাতু' : 'Paper / Glass / Metal'}</span>
                </span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-7 gap-2 sm:gap-4 items-end h-56 pt-6">
              {WEEKLY_WASTE_ANALYTICS.map((d, idx) => {
                const total = d.organic + d.plastic + d.paper + d.glassMetal;
                const maxVal = 1600;
                const hOrg = Math.round((d.organic / maxVal) * 180);
                const hPla = Math.round((d.plastic / maxVal) * 180);
                const hRest = Math.round(((d.paper + d.glassMetal) / maxVal) * 180);

                return (
                  <div
                    key={d.day}
                    onMouseEnter={() => setHoveredDay(idx)}
                    onMouseLeave={() => setHoveredDay(null)}
                    className="flex flex-col items-center gap-2 relative cursor-pointer"
                  >
                    {hoveredDay === idx && (
                      <div className="absolute -top-9 bg-[#253B2D] text-white text-[11px] font-mono-tabular px-2 py-1 rounded-md whitespace-nowrap z-10">
                        {total} kg
                      </div>
                    )}
                    <div className="w-full max-w-[44px] flex flex-col-reverse rounded-lg overflow-hidden bg-[#F3F7ED]">
                      <div style={{ height: hOrg }} className="bg-[#246B45] w-full transition-all" />
                      <div style={{ height: hPla }} className="bg-[#3D8B5B] w-full transition-all" />
                      <div style={{ height: hRest }} className="bg-[#E7B85A] w-full transition-all" />
                    </div>
                    <span className="text-xs font-medium text-[#68766B]">
                      {lang === 'bn' ? d.dayBn : d.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* COLLECTOR VERIFICATION MANAGEMENT */}
      {activeScreen === 'collectors' && (
        <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#253B2D]/10">
            <div>
              <h1 className="text-xl font-bold text-[#253B2D]">
                {lang === 'bn' ? 'সংগ্রাহক যাচাই ও অনুমোদন' : 'Collector Verification Management'}
              </h1>
              <p className="text-xs text-[#68766B] mt-0.5">
                {lang === 'bn'
                  ? 'এনআইডি ও যানবাহনের তথ্য যাচাই করে নতুন সংগ্রাহকদের অনুমোদন দিন।'
                  : 'Inspect NID registration, vehicle records, and approve ward collectors.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F3F7ED] border border-[#253B2D]/10">
                {(['all', 'pending', 'review', 'verified'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setCollectorFilter(status)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      collectorFilter === status ? 'bg-white text-[#246B45]' : 'text-[#68766B]'
                    }`}
                  >
                    {status === 'all'
                      ? lang === 'bn'
                        ? 'সব'
                        : 'All'
                      : verificationLabel(status)}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#68766B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={collectorSearch}
                  onChange={(e) => setCollectorSearch(e.target.value)}
                  placeholder={lang === 'bn' ? 'নাম বা ওয়ার্ড...' : 'Search collector...'}
                  className="pl-8 pr-3 py-1.5 rounded-lg border border-[#253B2D]/15 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#253B2D]/10 text-xs text-[#68766B]">
                  <th className="py-3 pr-4 font-semibold">ID</th>
                  <th className="py-3 pr-4 font-semibold">{lang === 'bn' ? 'নাম' : 'Collector'}</th>
                  <th className="py-3 pr-4 font-semibold">{lang === 'bn' ? 'ওয়ার্ড' : 'Assigned Ward'}</th>
                  <th className="py-3 pr-4 font-semibold">{lang === 'bn' ? 'যানবাহন' : 'Vehicle'}</th>
                  <th className="py-3 pr-4 font-semibold text-right">{lang === 'bn' ? 'কাজ' : 'Jobs'}</th>
                  <th className="py-3 pr-4 font-semibold">{lang === 'bn' ? 'অবস্থা' : 'Status'}</th>
                  <th className="py-3 font-semibold text-right">{lang === 'bn' ? 'পদক্ষেপ' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#253B2D]/10">
                {filteredCollectors.map((col) => (
                  <tr key={col.id} className="hover:bg-[#F3F7ED]/50">
                    <td className="py-3.5 pr-4 font-mono-tabular font-semibold">{col.id}</td>
                    <td className="py-3.5 pr-4 font-medium">
                      {lang === 'bn' ? col.nameBn : col.name}
                    </td>
                    <td className="py-3.5 pr-4 text-xs sm:text-sm text-[#68766B]">{col.ward}</td>
                    <td className="py-3.5 pr-4 text-xs text-[#68766B]">
                      {lang === 'bn' ? col.vehicleBn : col.vehicle}
                    </td>
                    <td className="py-3.5 pr-4 text-right font-mono-tabular">{col.completedPickups}</td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`text-xs font-semibold ${
                          col.verificationStatus === 'verified'
                            ? 'text-[#246B45]'
                            : col.verificationStatus === 'pending'
                              ? 'text-[#B88628]'
                              : 'text-[#D97706]'
                        }`}
                      >
                        {verificationLabel(col.verificationStatus)}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setInspectCollector(col)}
                        className="px-3 py-1.5 rounded-lg bg-[#DCEEDD] text-[#246B45] text-xs font-semibold hover:bg-[#cde5cf] cursor-pointer"
                      >
                        {lang === 'bn' ? 'যাচাই করুন' : 'Inspect'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PICKUP MONITORING */}
      {activeScreen === 'pickups' && (
        <div className="space-y-6">
          <CollectorLiveMap
            lang={lang}
            mode="admin-view"
            collectors={collectors}
            households={households}
            title={
              lang === 'bn'
                ? 'সকল পরিবার ও সংগ্রাহকের লাইভ লোকেশন ম্যাপ'
                : 'Live Network Map: Households & Collectors'
            }
          />

          <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#253B2D]/10">
              <h1 className="text-xl font-bold text-[#253B2D]">
                {lang === 'bn' ? 'সকল পিকআপ মনিটরিং' : 'Real-Time Pickup Monitoring'}
              </h1>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F3F7ED] border border-[#253B2D]/10">
                  {(['all', 'pending', 'accepted', 'collecting', 'completed'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setPickupStatusFilter(s)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer capitalize ${
                        pickupStatusFilter === s ? 'bg-white text-[#246B45]' : 'text-[#68766B]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#68766B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={pickupSearch}
                    onChange={(e) => setPickupSearch(e.target.value)}
                    placeholder={lang === 'bn' ? 'পিকআপ খুঁজুন...' : 'Search ID or household...'}
                    className="pl-8 pr-3 py-1.5 rounded-lg border border-[#253B2D]/15 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#253B2D]/10 text-xs text-[#68766B]">
                    <th className="py-3 pr-4 font-semibold">ID</th>
                    <th className="py-3 pr-4 font-semibold">{lang === 'bn' ? 'পরিবার' : 'Household'}</th>
                    <th className="py-3 pr-4 font-semibold">{lang === 'bn' ? 'ওয়ার্ড' : 'Ward'}</th>
                    <th className="py-3 pr-4 font-semibold">{lang === 'bn' ? 'সংগ্রাহক' : 'Collector'}</th>
                    <th className="py-3 pr-4 font-semibold text-right">{lang === 'bn' ? 'ওজন' : 'Weight'}</th>
                    <th className="py-3 font-semibold">{lang === 'bn' ? 'অবস্থা' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#253B2D]/10">
                  {filteredPickups.map((p) => (
                    <tr key={p.id} className="hover:bg-[#F3F7ED]/50">
                      <td className="py-3.5 pr-4 font-mono-tabular font-semibold">{p.id}</td>
                      <td className="py-3.5 pr-4">
                        {lang === 'bn' ? p.householdNameBn : p.householdName}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#68766B]">{p.ward}</td>
                      <td className="py-3.5 pr-4 text-xs text-[#253B2D]">
                        {p.collectorName
                          ? lang === 'bn'
                            ? p.collectorNameBn
                            : p.collectorName
                          : '—'}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-mono-tabular">
                        {(p.verifiedKg || p.estimatedKg).toFixed(1)} kg
                      </td>
                      <td className="py-3.5 text-xs font-semibold text-[#246B45] capitalize">
                        {p.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* LIVE NETWORK MAP (BOTH HOUSEHOLDS & COLLECTORS) */}
      {activeScreen === 'live-map' && (
        <CollectorLiveMap
          lang={lang}
          mode="admin-view"
          collectors={collectors}
          households={households}
        />
      )}

      {/* DISPUTE MANAGEMENT */}
      {activeScreen === 'disputes' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#253B2D]/10 p-6">
            <h1 className="text-xl font-bold text-[#253B2D]">
              {lang === 'bn' ? 'অভিযোগ ও ডিসপিউট ব্যবস্থাপনা' : 'Dispute Management'}
            </h1>
            <p className="text-xs text-[#68766B] mt-1">
              {lang === 'bn'
                ? 'ওজন বা সময় সংক্রান্ত অভিযোগ পর্যালোচনা ও সমাধান করুন।'
                : 'Review reported weight or timing discrepancies and record resolutions.'}
            </p>
          </div>

          <div className="space-y-4">
            {disputes.map((d) => (
              <div
                key={d.id}
                className="bg-white rounded-2xl border border-[#253B2D]/10 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono-tabular font-bold text-[#246B45]">{d.id}</span>
                    <span className="text-[#68766B]">·</span>
                    <span className="font-mono-tabular text-[#68766B]">{d.pickupId}</span>
                    <span className="text-[#68766B]">·</span>
                    <span className="text-[#68766B]">{d.ward}</span>
                  </div>
                  <p className="text-base font-bold text-[#253B2D]">
                    {d.householdName} vs. {d.collectorName}
                  </p>
                  <p className="text-sm text-[#68766B]">{lang === 'bn' ? d.issueBn : d.issue}</p>
                  {d.resolutionNote && (
                    <p className="text-xs font-medium text-[#246B45] pt-1">
                      {d.resolutionNote}
                    </p>
                  )}
                </div>

                <div className="shrink-0">
                  {d.status === 'open' ? (
                    <button
                      type="button"
                      onClick={() =>
                        onResolveDispute(
                          d.id,
                          lang === 'bn'
                            ? 'পয়েন্ট সমন্বয় করে সমাধান করা হয়েছে (+৩০ পয়েন্ট)।'
                            : 'Resolved with verified scale adjustment (+30 pts credited).',
                        )
                      }
                      className="px-4 py-2 rounded-xl bg-[#246B45] text-white text-xs sm:text-sm font-semibold hover:bg-[#1d5738] cursor-pointer whitespace-nowrap"
                    >
                      {lang === 'bn' ? 'সমাধান ও পয়েন্ট সমন্বয়' : 'Resolve & Adjust Points'}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#246B45]">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{lang === 'bn' ? 'সমাধানকৃত' : 'Resolved'}</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Collector Verification Inspection Modal */}
      {inspectCollector && (
        <div className="fixed inset-0 z-50 bg-[#253B2D]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#253B2D]/15 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono-tabular text-xs font-bold text-[#246B45]">
                {inspectCollector.id}
              </span>
              <button
                type="button"
                onClick={() => setInspectCollector(null)}
                className="p-1 rounded-lg text-[#68766B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <h3 className="text-xl font-bold text-[#253B2D]">
              {lang === 'bn' ? inspectCollector.nameBn : inspectCollector.name}
            </h3>
            <div className="p-4 rounded-xl bg-[#F3F7ED] text-xs space-y-1.5">
              <p>
                <strong>Ward:</strong> {inspectCollector.ward}
              </p>
              <p>
                <strong>Vehicle:</strong> {inspectCollector.vehicle}
              </p>
              <p className="font-mono-tabular">
                <strong>Phone:</strong> {inspectCollector.phone}
              </p>
              <p className="font-mono-tabular">
                <strong>NID Ref:</strong> ****-{inspectCollector.nidLast4}
              </p>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  onVerifyCollector(inspectCollector.id, 'review');
                  setInspectCollector(null);
                }}
                className="flex-1 py-2.5 rounded-xl border border-[#253B2D]/15 text-xs font-semibold cursor-pointer"
              >
                {lang === 'bn' ? 'পর্যালোচনায় রাখুন' : 'Flag Review'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onVerifyCollector(inspectCollector.id, 'verified');
                  setInspectCollector(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#246B45] text-white text-xs font-semibold hover:bg-[#1d5738] cursor-pointer"
              >
                {lang === 'bn' ? 'যাচাই ও অনুমোদন' : 'Approve Collector'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
