/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { CollectorDashboard } from './components/CollectorDashboard';
import { HouseholdDashboard } from './components/HouseholdDashboard';
import { LandingPage } from './components/LandingPage';
import { PortalAuthPage } from './components/PortalAuthPage';
import { WasteGuidePage } from './components/WasteGuidePage';
import {
  INITIAL_COLLECTORS,
  INITIAL_DISPUTES,
  INITIAL_HOUSEHOLD_PROFILE,
  INITIAL_HOUSEHOLDS,
  INITIAL_PICKUPS,
  INITIAL_REDEMPTIONS,
} from './data/mockData';
import {
  AdminScreen,
  AppView,
  CollectorRecord,
  CollectorScreen,
  DisputeRecord,
  HouseholdLocation,
  HouseholdProfileData,
  HouseholdScreen,
  Language,
  PickupRequest,
  RedemptionRecord,
  RewardOption,
  UserRole,
  WasteCategoryKey,
} from './types';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [view, setView] = useState<AppView>('landing');
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  // Portal screen states
  const [householdScreen, setHouseholdScreen] = useState<HouseholdScreen>('overview');
  const [collectorScreen, setCollectorScreen] = useState<CollectorScreen>('overview');
  const [adminScreen, setAdminScreen] = useState<AdminScreen>('overview');

  // Portal chooser modal state
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Shared interactive prototype state
  const [profile, setProfile] = useState<HouseholdProfileData>(INITIAL_HOUSEHOLD_PROFILE);
  const [pickups, setPickups] = useState<PickupRequest[]>(INITIAL_PICKUPS);
  const [rewardPoints, setRewardPoints] = useState<number>(1240);
  const [redemptions, setRedemptions] = useState<RedemptionRecord[]>(INITIAL_REDEMPTIONS);
  const [collectors, setCollectors] = useState<CollectorRecord[]>(INITIAL_COLLECTORS);
  const [disputes, setDisputes] = useState<DisputeRecord[]>(INITIAL_DISPUTES);
  const [preselectedCategory, setPreselectedCategory] = useState<WasteCategoryKey | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
  }, [lang]);

  useEffect(() => {
    const handleQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  const navigateView = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuth = (
    _mode: 'register-household' | 'login',
    defaultRole: UserRole = 'household',
  ) => {
    if (_mode === 'register-household' && defaultRole === 'household') {
      navigateView('auth-household');
      return;
    }
    if (defaultRole === 'collector') {
      navigateView('auth-collector');
      return;
    }
    if (defaultRole === 'admin') {
      navigateView('auth-admin');
      return;
    }
    setAuthModalOpen(true);
  };

  const handlePortalAuthenticate = (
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
  ) => {
    if (role === 'household') {
      if (mode === 'signup') {
        setProfile((prev) => ({
          ...prev,
          name: payload.name || prev.name,
          nameBn: payload.name || prev.nameBn,
          ward: payload.ward || prev.ward,
          phone: payload.phoneOrEmail || prev.phone,
          address: payload.address || prev.address,
        }));
      }
      setHouseholdScreen('overview');
      navigateView('household');
      return;
    }

    if (role === 'collector') {
      if (mode === 'signup') {
        const newCollector: CollectorRecord = {
          id: `COL-${106 + collectors.length}`,
          name: payload.name,
          nameBn: payload.name,
          phone: payload.phoneOrEmail,
          ward: payload.ward,
          vehicle: payload.vehicle || 'Electric Cargo Trike',
          vehicleBn: payload.vehicle || 'ইলেকট্রিক কার্গো ভ্যান',
          nidLast4: payload.nidLast4 || '0000',
          completedPickups: 0,
          totalKg: 0,
          rating: 5.0,
          verificationStatus: 'pending',
          joinedDate: 'Today',
          lat: 23.7478,
          lng: 90.3745,
          etaMin: 6,
          availability: 'available',
        };
        setCollectors((prev) => [newCollector, ...prev]);
      }
      setCollectorScreen('available');
      navigateView('collector');
      return;
    }

    setAdminScreen('overview');
    navigateView('admin');
  };

  const handleScheduleWithCategory = (category: WasteCategoryKey) => {
    setPreselectedCategory(category);
    setHouseholdScreen('waste-categories');
    navigateView('household');
  };

  const handleCreatePickup = (draft: Omit<PickupRequest, 'id'>): PickupRequest => {
    const nextNumber = 4835 + pickups.length;
    const newPickup: PickupRequest = {
      ...draft,
      id: `PB-${nextNumber}`,
    };
    setPickups((prev) => [newPickup, ...prev]);
    return newPickup;
  };

  const handleAdvanceTracking = (pickupId: string) => {
    setPickups((prev) =>
      prev.map((p) => {
        if (p.id !== pickupId) return p;
        if (p.status === 'pending') {
          return {
            ...p,
            status: 'accepted',
            collectorId: 'COL-101',
            collectorName: 'Rafiqul Islam',
            collectorNameBn: 'রফিকুল ইসলাম',
          };
        }
        if (p.status === 'accepted') {
          return { ...p, status: 'collecting' };
        }
        if (p.status === 'collecting') {
          setRewardPoints((pts) => pts + p.pointsEarned);
          return { ...p, status: 'completed', verifiedKg: p.estimatedKg };
        }
        return p;
      }),
    );
  };

  const handleAcceptPickup = (pickupId: string) => {
    setPickups((prev) =>
      prev.map((p) =>
        p.id === pickupId
          ? {
              ...p,
              status: 'accepted',
              collectorId: 'COL-101',
              collectorName: 'Rafiqul Islam',
              collectorNameBn: 'রফিকুল ইসলাম',
            }
          : p,
      ),
    );
  };

  const handleStartCollecting = (pickupId: string) => {
    setPickups((prev) =>
      prev.map((p) => (p.id === pickupId ? { ...p, status: 'collecting' } : p)),
    );
  };

  const handleCompletePickup = (pickupId: string, verifiedKg: number) => {
    const target = pickups.find((p) => p.id === pickupId);
    const updatedPoints = target
      ? Math.round(target.pointsEarned * (verifiedKg / Math.max(target.estimatedKg, 1)))
      : 120;

    setPickups((prev) =>
      prev.map((p) =>
        p.id === pickupId
          ? {
              ...p,
              status: 'completed',
              verifiedKg,
              pointsEarned: updatedPoints,
            }
          : p,
      ),
    );
    if (target && (target.householdName === profile.name || target.householdName === 'Nusrat Jahan')) {
      setRewardPoints((pts) => pts + updatedPoints);
    }
  };

  const handleRedeemReward = (reward: RewardOption): RedemptionRecord | null => {
    if (rewardPoints < reward.pointsCost) return null;
    const record: RedemptionRecord = {
      id: `RED-${Math.floor(100 + Math.random() * 899)}`,
      rewardTitle: reward.title,
      rewardTitleBn: reward.titleBn,
      pointsSpent: reward.pointsCost,
      code: `PB-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.floor(
        1000 + Math.random() * 8999,
      )}`,
      date: 'Today',
    };
    setRewardPoints((pts) => pts - reward.pointsCost);
    setRedemptions((prev) => [record, ...prev]);
    return record;
  };

  const handleVerifyCollector = (
    collectorId: string,
    status: CollectorRecord['verificationStatus'],
  ) => {
    setCollectors((prev) =>
      prev.map((c) => (c.id === collectorId ? { ...c, verificationStatus: status } : c)),
    );
  };

  const handleResolveDispute = (disputeId: string, note: string) => {
    setDisputes((prev) =>
      prev.map((d) =>
        d.id === disputeId ? { ...d, status: 'resolved', resolutionNote: note } : d,
      ),
    );
  };

  // Keep live household locations synced with profile edits and latest pickup statuses
  const householdLocations: HouseholdLocation[] = INITIAL_HOUSEHOLDS.map((hh, idx) => {
    const isCurrentUser = hh.id === 'HH-201';
    const matchingPickup = pickups.find(
      (p) => p.householdName === (isCurrentUser ? profile.name : hh.name),
    );
    return {
      ...hh,
      name: isCurrentUser ? profile.name : hh.name,
      nameBn: isCurrentUser ? profile.nameBn : hh.nameBn,
      phone: isCurrentUser ? profile.phone : hh.phone,
      address: isCurrentUser ? profile.address : hh.address,
      addressBn: isCurrentUser ? profile.addressBn : hh.addressBn,
      ward: isCurrentUser ? profile.ward : hh.ward,
      lat: isCurrentUser ? profile.lat : hh.lat,
      lng: isCurrentUser ? profile.lng : hh.lng,
      activePickupId: matchingPickup?.id || hh.activePickupId,
      pickupStatus: matchingPickup?.status || (idx < 3 ? hh.pickupStatus : 'completed'),
      estimatedKg: matchingPickup?.estimatedKg ?? hh.estimatedKg,
      categories: matchingPickup?.categories ?? hh.categories,
    };
  });

  return (
    <div className={lang === 'bn' ? 'font-bn' : ''}>
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {view === 'landing' && (
        <LandingPage
          lang={lang}
          onToggleLang={setLang}
          onNavigate={navigateView}
          onOpenAuth={handleOpenAuth}
          onScheduleWithCategory={handleScheduleWithCategory}
        />
      )}

      {view === 'guide' && (
        <WasteGuidePage
          lang={lang}
          onToggleLang={setLang}
          onNavigate={navigateView}
          onScheduleWithCategory={handleScheduleWithCategory}
        />
      )}

      {view === 'auth-household' && (
        <PortalAuthPage
          role="household"
          lang={lang}
          onToggleLang={setLang}
          onNavigate={navigateView}
          onAuthenticate={handlePortalAuthenticate}
        />
      )}

      {view === 'auth-collector' && (
        <PortalAuthPage
          role="collector"
          lang={lang}
          onToggleLang={setLang}
          onNavigate={navigateView}
          onAuthenticate={handlePortalAuthenticate}
        />
      )}

      {view === 'auth-admin' && (
        <PortalAuthPage
          role="admin"
          lang={lang}
          onToggleLang={setLang}
          onNavigate={navigateView}
          onAuthenticate={handlePortalAuthenticate}
        />
      )}

      {view === 'household' && (
        <HouseholdDashboard
          lang={lang}
          onToggleLang={setLang}
          onNavigateApp={navigateView}
          activeScreen={householdScreen}
          onSelectScreen={setHouseholdScreen}
          profile={profile}
          onUpdateProfile={setProfile}
          pickups={pickups}
          collectors={collectors}
          onCreatePickup={handleCreatePickup}
          onAdvanceTracking={handleAdvanceTracking}
          rewardPoints={rewardPoints}
          redemptions={redemptions}
          onRedeemReward={handleRedeemReward}
          preselectedCategory={preselectedCategory}
        />
      )}

      {view === 'collector' && (
        <CollectorDashboard
          lang={lang}
          onToggleLang={setLang}
          onNavigateApp={navigateView}
          activeScreen={collectorScreen}
          onSelectScreen={setCollectorScreen}
          pickups={pickups}
          collectors={collectors}
          households={householdLocations}
          onAcceptPickup={handleAcceptPickup}
          onStartCollecting={handleStartCollecting}
          onCompletePickup={handleCompletePickup}
        />
      )}

      {view === 'admin' && (
        <AdminDashboard
          lang={lang}
          onToggleLang={setLang}
          onNavigateApp={navigateView}
          activeScreen={adminScreen}
          onSelectScreen={setAdminScreen}
          collectors={collectors}
          households={householdLocations}
          onVerifyCollector={handleVerifyCollector}
          pickups={pickups}
          disputes={disputes}
          onResolveDispute={handleResolveDispute}
        />
      )}

      <AuthModal
        isOpen={authModalOpen}
        lang={lang}
        onClose={() => setAuthModalOpen(false)}
        onSelectPortal={(portalView) => navigateView(portalView)}
      />
    </div>
  );
}
