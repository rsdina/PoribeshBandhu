export type Language = 'en' | 'bn';

export type AppView =
  | 'landing'
  | 'guide'
  | 'auth-household'
  | 'auth-collector'
  | 'auth-admin'
  | 'household'
  | 'collector'
  | 'admin';

export type UserRole = 'household' | 'collector' | 'admin';

export type HouseholdScreen =
  | 'overview'
  | 'request-pickup'
  | 'waste-categories'
  | 'schedule-pickup'
  | 'tracking'
  | 'nearby-map'
  | 'history'
  | 'rewards'
  | 'redeem'
  | 'ai-classifier'
  | 'ai-chatbot'
  | 'profile';

export type CollectorScreen =
  | 'overview'
  | 'available'
  | 'active'
  | 'nearby-map'
  | 'history'
  | 'profile';

export type AdminScreen =
  | 'overview'
  | 'collectors'
  | 'pickups'
  | 'live-map'
  | 'disputes';

export type WasteCategoryKey = 'organic' | 'plastic' | 'paper' | 'glass' | 'metal';

export type PickupStatus =
  | 'pending'
  | 'accepted'
  | 'collecting'
  | 'completed';

export interface PickupRequest {
  id: string;
  householdName: string;
  householdNameBn: string;
  address: string;
  addressBn: string;
  ward: string;
  phone?: string;
  lat?: number;
  lng?: number;
  distanceKm: number;
  categories: WasteCategoryKey[];
  estimatedKg: number;
  verifiedKg?: number;
  scheduledDate: string;
  timeSlot: string;
  timeSlotBn: string;
  status: PickupStatus;
  collectorId?: string;
  collectorName?: string;
  collectorNameBn?: string;
  pointsEarned: number;
  payoutBdt: number;
  notes?: string;
}

export interface HouseholdLocation {
  id: string;
  name: string;
  nameBn: string;
  phone: string;
  address: string;
  addressBn: string;
  ward: string;
  lat: number;
  lng: number;
  activePickupId?: string;
  pickupStatus?: PickupStatus;
  estimatedKg?: number;
  categories?: WasteCategoryKey[];
}

export interface RewardOption {
  id: string;
  title: string;
  titleBn: string;
  partner: string;
  partnerBn: string;
  category: 'voucher' | 'eco-kit' | 'community' | 'utility';
  pointsCost: number;
  valueLabel: string;
  valueLabelBn: string;
  description: string;
  descriptionBn: string;
}

export interface RedemptionRecord {
  id: string;
  rewardTitle: string;
  rewardTitleBn: string;
  pointsSpent: number;
  code: string;
  date: string;
}

export interface CollectorRecord {
  id: string;
  name: string;
  nameBn: string;
  phone: string;
  ward: string;
  vehicle: string;
  vehicleBn: string;
  nidLast4: string;
  completedPickups: number;
  totalKg: number;
  rating: number;
  verificationStatus: 'verified' | 'pending' | 'review';
  joinedDate: string;
  lat: number;
  lng: number;
  etaMin: number;
  availability: 'available' | 'en-route' | 'busy';
}

export interface DisputeRecord {
  id: string;
  pickupId: string;
  householdName: string;
  collectorName: string;
  ward: string;
  issue: string;
  issueBn: string;
  reportedDate: string;
  status: 'open' | 'resolved';
  resolutionNote?: string;
}

export interface HouseholdProfileData {
  name: string;
  nameBn: string;
  phone: string;
  email: string;
  ward: string;
  address: string;
  addressBn: string;
  householdSize: number;
  memberSince: string;
  lat: number;
  lng: number;
}
