import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiIsLoaded,
  useApiLoadingStatus,
} from '@vis.gl/react-google-maps';
import {
  AlertCircle,
  CheckCircle2,
  Home,
  MapPin,
  Navigation,
  Phone,
  PhoneCall,
  Radio,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { CollectorRecord, HouseholdLocation, Language } from '../types';

export type MapRoleMode = 'household-view' | 'collector-view' | 'admin-view';

interface CollectorLiveMapProps {
  lang: Language;
  mode?: MapRoleMode;
  collectors: CollectorRecord[];
  households?: HouseholdLocation[];
  userLocation?: { lat: number; lng: number; label: string; labelBn: string };
  collectorLocation?: {
    id: string;
    lat: number;
    lng: number;
    label: string;
    labelBn: string;
  };
  title?: string;
  subtitle?: string;
}

type AdvancedMarkerInstance = NonNullable<ReturnType<typeof useAdvancedMarkerRef>[1]>;

type MapEntity =
  | { kind: 'collector'; key: string; data: CollectorRecord }
  | { kind: 'household'; key: string; data: HouseholdLocation };

interface EntityMarkerProps {
  entityKey: string;
  lat: number;
  lng: number;
  title: string;
  background: string;
  borderColor: string;
  glyphColor: string;
  glyphText?: string;
  scale?: number;
  zIndex: number;
  onSelect: (key: string, marker: AdvancedMarkerInstance) => void;
}

const EntityMarker: React.FC<EntityMarkerProps> = ({
  entityKey,
  lat,
  lng,
  title,
  background,
  borderColor,
  glyphColor,
  glyphText,
  scale = 1,
  zIndex,
  onSelect,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <AdvancedMarker
      ref={markerRef}
      position={{ lat, lng }}
      zIndex={zIndex}
      title={title}
      onClick={() => {
        if (marker) {
          onSelect(entityKey, marker);
        }
      }}
    >
      <Pin
        background={background}
        borderColor={borderColor}
        glyphColor={glyphColor}
        glyphText={glyphText}
        scale={scale}
      />
    </AdvancedMarker>
  );
};

function MapLoadingBanner({ lang }: { lang: Language }) {
  const isLoaded = useApiIsLoaded();
  const status = useApiLoadingStatus();

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="p-4 bg-amber-50 border-b border-amber-200 text-xs text-amber-900">
        {lang === 'bn'
          ? 'গুগল ম্যাপ লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে API কী বা নেটওয়ার্ক যাচাই করুন।'
          : 'Unable to load Google Maps view. Please check your network or API key configuration.'}
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="px-4 py-2 bg-[#F3F7ED] border-b border-[#253B2D]/10 text-xs text-[#68766B]">
        {lang === 'bn' ? 'গুগল ম্যাপ লোড হচ্ছে...' : 'Loading interactive Google Map...'}
      </div>
    );
  }

  return null;
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const CollectorLiveMap: React.FC<CollectorLiveMapProps> = ({
  lang,
  mode = 'household-view',
  collectors,
  households = [],
  userLocation = {
    lat: 23.7465,
    lng: 90.376,
    label: 'Your Household · Dhanmondi Rd 9/A',
    labelBn: 'আপনার বাসা · ধানমন্ডি রোড ৯/এ',
  },
  collectorLocation = {
    id: 'COL-101',
    lat: 23.7488,
    lng: 90.3782,
    label: 'Your Vehicle (EV-04) · Rafiqul Islam',
    labelBn: 'আপনার গাড়ি (EV-04) · রফিকুল ইসলাম',
  },
  title,
  subtitle,
}) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const [liveDrift, setLiveDrift] = useState(true);
  const [liveCollectors, setLiveCollectors] = useState<CollectorRecord[]>(collectors);
  const [adminLayerFilter, setAdminLayerFilter] = useState<'all' | 'collectors' | 'households'>('all');
  const [selectedKey, setSelectedKey] = useState<string>(() => {
    if (mode === 'collector-view' && households[0]) return `household:${households[0].id}`;
    return collectors[0] ? `collector:${collectors[0].id}` : '';
  });
  const [anchorMarker, setAnchorMarker] = useState<AdvancedMarkerInstance | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [actionToast, setActionToast] = useState<{
    name: string;
    phone: string;
    targetKind: 'collector' | 'household';
  } | null>(null);

  useEffect(() => {
    setLiveCollectors(collectors);
  }, [collectors]);

  // Simulate gentle live collector movement across nearby Dhaka streets
  useEffect(() => {
    if (!liveDrift) return;
    const timer = window.setInterval(() => {
      setLiveCollectors((prev) =>
        prev.map((col, idx) => {
          const step = idx % 2 === 0 ? 0.00022 : -0.00018;
          const latDelta = Math.sin(Date.now() / 4000 + idx) * step;
          const lngDelta = Math.cos(Date.now() / 4500 + idx) * step;
          return {
            ...col,
            lat: Number((col.lat + latDelta).toFixed(5)),
            lng: Number((col.lng + lngDelta).toFixed(5)),
          };
        }),
      );
    }, 3500);
    return () => window.clearInterval(timer);
  }, [liveDrift]);

  const activeCollectorPosition = useMemo(() => {
    const matched = liveCollectors.find((c) => c.id === collectorLocation.id);
    return matched
      ? { lat: matched.lat, lng: matched.lng }
      : { lat: collectorLocation.lat, lng: collectorLocation.lng };
  }, [liveCollectors, collectorLocation]);

  const referenceOrigin =
    mode === 'collector-view'
      ? activeCollectorPosition
      : { lat: userLocation.lat, lng: userLocation.lng };

  const sortedCollectors = useMemo(
    () =>
      [...liveCollectors].sort(
        (a, b) =>
          haversineKm(referenceOrigin.lat, referenceOrigin.lng, a.lat, a.lng) -
          haversineKm(referenceOrigin.lat, referenceOrigin.lng, b.lat, b.lng),
      ),
    [liveCollectors, referenceOrigin.lat, referenceOrigin.lng],
  );

  const sortedHouseholds = useMemo(
    () =>
      [...households].sort(
        (a, b) =>
          haversineKm(referenceOrigin.lat, referenceOrigin.lng, a.lat, a.lng) -
          haversineKm(referenceOrigin.lat, referenceOrigin.lng, b.lat, b.lng),
      ),
    [households, referenceOrigin.lat, referenceOrigin.lng],
  );

  // Entities shown on map and in right directory depending on view mode
  const visibleEntities: MapEntity[] = useMemo(() => {
    if (mode === 'household-view') {
      return sortedCollectors.map((data) => ({
        kind: 'collector',
        key: `collector:${data.id}`,
        data,
      }));
    }
    if (mode === 'collector-view') {
      return sortedHouseholds.map((data) => ({
        kind: 'household',
        key: `household:${data.id}`,
        data,
      }));
    }
    // admin-view: tracks both households and collectors
    const colItems: MapEntity[] =
      adminLayerFilter === 'households'
        ? []
        : sortedCollectors.map((data) => ({
            kind: 'collector',
            key: `collector:${data.id}`,
            data,
          }));
    const hhItems: MapEntity[] =
      adminLayerFilter === 'collectors'
        ? []
        : sortedHouseholds.map((data) => ({
            kind: 'household',
            key: `household:${data.id}`,
            data,
          }));
    return [...colItems, ...hhItems];
  }, [mode, adminLayerFilter, sortedCollectors, sortedHouseholds]);

  const selectedEntity =
    visibleEntities.find((e) => e.key === selectedKey) || visibleEntities[0] || null;

  const handleMarkerSelect = useCallback(
    (key: string, marker: AdvancedMarkerInstance) => {
      setSelectedKey(key);
      setAnchorMarker(marker);
      setInfoOpen(true);
    },
    [],
  );

  const triggerCallToast = (
    name: string,
    phone: string,
    targetKind: 'collector' | 'household',
  ) => {
    setActionToast({ name, phone, targetKind });
  };

  const availabilityLabel = (a: CollectorRecord['availability']) => {
    if (lang === 'bn') {
      if (a === 'available') return 'উপলব্ধ';
      if (a === 'en-route') return 'পথে আছেন';
      return 'কাজে ব্যস্ত';
    }
    if (a === 'available') return 'Available';
    if (a === 'en-route') return 'En Route';
    return 'On Pickup';
  };

  const pickupStatusLabel = (s?: HouseholdLocation['pickupStatus']) => {
    if (!s) return lang === 'bn' ? 'নিবন্ধিত পরিবার' : 'Registered';
    if (lang === 'bn') {
      if (s === 'pending') return 'অপেক্ষমাণ অনুরোধ';
      if (s === 'accepted') return 'গৃহীত পিকআপ';
      if (s === 'collecting') return 'সংগ্রহ চলছে';
      return 'সম্পন্ন';
    }
    if (s === 'pending') return 'Pending Pickup';
    if (s === 'accepted') return 'Accepted';
    if (s === 'collecting') return 'Collecting';
    return 'Completed';
  };

  const defaultMapTitle = () => {
    if (title) return title;
    if (mode === 'collector-view') {
      return lang === 'bn'
        ? 'নিকটস্থ পরিবার ও পিকআপ লোকেশন ম্যাপ'
        : 'Nearest Households & Pickup Locations Map';
    }
    if (mode === 'admin-view') {
      return lang === 'bn'
        ? 'সকল পরিবার ও সংগ্রাহকের লাইভ লোকেশন ম্যাপ'
        : 'Live Fleet Map: Households & Collectors';
    }
    return lang === 'bn'
      ? 'নিকটস্থ বর্জ্য সংগ্রাহক ট্র্যাকিং ও সরাসরি কল'
      : 'Nearby Collector Tracking & Direct Call';
  };

  const defaultEyebrow = () => {
    if (mode === 'collector-view') {
      return lang === 'bn'
        ? 'লাইভ গুগল ম্যাপ · সংগ্রাহক রুট ও নিকটস্থ পরিবার'
        : 'Live Google Map · Nearest Households for Collector';
    }
    if (mode === 'admin-view') {
      return lang === 'bn'
        ? 'লাইভ গুগল ম্যাপ · সমন্বিত পরিবার ও সংগ্রাহক মনিটরিং'
        : 'Live Google Map · Admin Multi-Entity Tracking';
    }
    return lang === 'bn'
      ? 'লাইভ গুগল ম্যাপ · নিকটস্থ সংগ্রাহক ও জরুরি কল'
      : 'Live Google Map · Nearby Collectors & Urgent Call';
  };

  const nearestTargetForHeaderButton = () => {
    if (mode === 'collector-view' && sortedHouseholds[0]) {
      return {
        name: lang === 'bn' ? sortedHouseholds[0].nameBn : sortedHouseholds[0].name,
        phone: sortedHouseholds[0].phone,
        kind: 'household' as const,
        label: lang === 'bn' ? 'নিকটস্থ পরিবারে কল' : 'Call Nearest Household',
      };
    }
    if (sortedCollectors[0]) {
      return {
        name: lang === 'bn' ? sortedCollectors[0].nameBn : sortedCollectors[0].name,
        phone: sortedCollectors[0].phone,
        kind: 'collector' as const,
        label:
          mode === 'admin-view'
            ? lang === 'bn'
              ? 'সংগ্রাহকে কল করুন'
              : 'Call Nearest Collector'
            : lang === 'bn'
              ? 'জরুরি নিকটস্থ কল'
              : 'Urgent Call Nearest',
      };
    }
    return null;
  };

  const headerCta = nearestTargetForHeaderButton();

  return (
    <div className="bg-white rounded-2xl border border-[#253B2D]/10 overflow-hidden">
      {/* Header Bar */}
      <div className="px-6 py-5 border-b border-[#253B2D]/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#F3F7ED]/60">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#246B45]">
            <MapPin className="w-4 h-4" />
            <span>{defaultEyebrow()}</span>
          </div>
          <h2 className="text-xl font-bold text-[#253B2D] mt-1">{defaultMapTitle()}</h2>
          {subtitle && <p className="text-xs text-[#68766B] mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {mode === 'admin-view' && (
            <div
              role="group"
              aria-label="Filter map entities"
              className="flex items-center gap-1 p-1 rounded-lg bg-white border border-[#253B2D]/12"
            >
              {(
                [
                  { id: 'all', label: lang === 'bn' ? 'উভয়ই' : 'All' },
                  { id: 'collectors', label: lang === 'bn' ? 'সংগ্রাহক' : 'Collectors' },
                  { id: 'households', label: lang === 'bn' ? 'পরিবার' : 'Households' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setAdminLayerFilter(tab.id);
                    setInfoOpen(false);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    adminLayerFilter === tab.id
                      ? 'bg-[#246B45] text-white'
                      : 'text-[#68766B] hover:text-[#253B2D]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setLiveDrift((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
              liveDrift
                ? 'bg-[#DCEEDD] border-[#246B45]/25 text-[#246B45]'
                : 'bg-white border-[#253B2D]/15 text-[#68766B]'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>
              {liveDrift
                ? lang === 'bn'
                  ? 'লাইভ জিপিএস সক্রিয়'
                  : 'Live GPS Active'
                : lang === 'bn'
                  ? 'জিপিএস বিরতি'
                  : 'GPS Paused'}
            </span>
          </button>

          {headerCta && (
            <a
              href={`tel:${headerCta.phone}`}
              onClick={() =>
                triggerCallToast(headerCta.name, headerCta.phone, headerCta.kind)
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-white text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === 'household-view'
                  ? 'bg-[#DC2626] hover:bg-[#b91c1c]'
                  : 'bg-[#246B45] hover:bg-[#1d5738]'
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>{headerCta.label}</span>
            </a>
          )}
        </div>
      </div>

      {/* Compact Pin Legend Strip */}
      <div className="px-6 py-2.5 bg-white border-b border-[#253B2D]/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#68766B]">
        <div className="flex flex-wrap items-center gap-4">
          {mode === 'household-view' && (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#253B2D]" />
                <span>{lang === 'bn' ? 'আপনার বাসা' : 'Your Household'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#246B45]" />
                <span>{lang === 'bn' ? 'উপলব্ধ সংগ্রাহক' : 'Available Collector'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#3D8B5B]" />
                <span>{lang === 'bn' ? 'পথে থাকা সংগ্রাহক' : 'En-Route Collector'}</span>
              </span>
            </>
          )}

          {mode === 'collector-view' && (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#246B45]" />
                <span>{lang === 'bn' ? 'আপনার গাড়ি (EV-04)' : 'Your Vehicle'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E7B85A]" />
                <span>{lang === 'bn' ? 'অপেক্ষমাণ পরিবার পিকআপ' : 'Pending Household Pickup'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#253B2D]" />
                <span>{lang === 'bn' ? 'অন্যান্য নিবন্ধিত পরিবার' : 'Registered Household'}</span>
              </span>
            </>
          )}

          {mode === 'admin-view' && (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#246B45]" />
                <span>
                  {lang === 'bn'
                    ? `সংগ্রাহক (${collectors.length})`
                    : `Collectors (${collectors.length})`}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E7B85A]" />
                <span>
                  {lang === 'bn'
                    ? `পরিবার (${households.length})`
                    : `Households (${households.length})`}
                </span>
              </span>
            </>
          )}
        </div>
        <span className="text-[11px] font-mono-tabular">
          {lang === 'bn' ? 'পিন ক্লিক করে বিস্তারিত দেখুন' : 'Click any map pin for live details & direct call'}
        </span>
      </div>

      {actionToast && (
        <div className="px-6 py-3 bg-[#DCEEDD]/70 border-b border-[#246B45]/20 flex flex-wrap items-center justify-between gap-2 text-xs text-[#253B2D]">
          <span className="inline-flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-[#246B45]" />
            <span>
              {actionToast.targetKind === 'household'
                ? lang === 'bn'
                  ? `পরিবারের সাথে যোগাযোগ: ${actionToast.name} (${actionToast.phone})।`
                  : `Contacting household ${actionToast.name} (${actionToast.phone}) for pickup coordination.`
                : lang === 'bn'
                  ? `জরুরি পিকআপ সহায়তার জন্য ${actionToast.name} (${actionToast.phone})-কে কল ও সতর্কতা পাঠানো হয়েছে।`
                  : `Calling & alerting ${actionToast.name} (${actionToast.phone}) for urgent neighborhood waste support.`}
            </span>
          </span>
          <button
            type="button"
            onClick={() => setActionToast(null)}
            className="text-xs font-semibold text-[#246B45] hover:underline cursor-pointer"
          >
            {lang === 'bn' ? 'বন্ধ করুন' : 'Dismiss'}
          </button>
        </div>
      )}

      {/* Map + Directory Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Google Map Viewport */}
        <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-[#253B2D]/10">
          {!apiKey ? (
            <div className="h-[440px] flex flex-col items-center justify-center p-6 text-center bg-[#F3F7ED]">
              <AlertCircle className="w-8 h-8 text-[#B88628] mb-2" />
              <p className="text-sm font-bold text-[#253B2D]">
                {lang === 'bn'
                  ? 'গুগল ম্যাপস API কী পাওয়া যায়নি'
                  : 'Google Maps API Key Not Configured'}
              </p>
              <p className="text-xs text-[#68766B] mt-1 max-w-sm">
                {lang === 'bn'
                  ? 'লাইভ ম্যাপ দেখতে পরিবেশ সেটিংসে VITE_GOOGLE_MAPS_API_KEY যোগ করুন।'
                  : 'Set VITE_GOOGLE_MAPS_API_KEY in environment secrets to enable live interactive mapping.'}
              </p>
            </div>
          ) : (
            <APIProvider
              apiKey={apiKey}
              libraries={['marker']}
              language={lang === 'bn' ? 'bn' : 'en'}
              region="BD"
            >
              <MapLoadingBanner lang={lang} />
              <div className="w-full h-[440px]">
                <GoogleMap
                  mapId="DEMO_MAP_ID"
                  defaultCenter={{ lat: referenceOrigin.lat, lng: referenceOrigin.lng }}
                  defaultZoom={14}
                  gestureHandling="greedy"
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  style={{ width: '100%', height: '100%' }}
                >
                  {/* Reference Anchor Pin for Household-View (your home) or Collector-View (your vehicle) */}
                  {mode === 'household-view' && (
                    <AdvancedMarker
                      position={{ lat: userLocation.lat, lng: userLocation.lng }}
                      title={lang === 'bn' ? userLocation.labelBn : userLocation.label}
                      zIndex={900}
                    >
                      <Pin
                        background="#253B2D"
                        borderColor="#E7B85A"
                        glyphColor="#E7B85A"
                        glyphText="H"
                        scale={1.1}
                      />
                    </AdvancedMarker>
                  )}

                  {mode === 'collector-view' && (
                    <AdvancedMarker
                      position={activeCollectorPosition}
                      title={lang === 'bn' ? collectorLocation.labelBn : collectorLocation.label}
                      zIndex={900}
                    >
                      <Pin
                        background="#246B45"
                        borderColor="#FFFFFF"
                        glyphColor="#FFFFFF"
                        glyphText="C"
                        scale={1.15}
                      />
                    </AdvancedMarker>
                  )}

                  {/* Dynamic Markers */}
                  {visibleEntities.map((entity) => {
                    const isSelected = selectedEntity?.key === entity.key;

                    if (entity.kind === 'collector') {
                      const col = entity.data;
                      const bg = isSelected
                        ? '#184A2F'
                        : col.availability === 'available'
                          ? '#246B45'
                          : col.availability === 'en-route'
                            ? '#3D8B5B'
                            : '#68766B';
                      return (
                        <EntityMarker
                          key={entity.key}
                          entityKey={entity.key}
                          lat={col.lat}
                          lng={col.lng}
                          title={lang === 'bn' ? col.nameBn : col.name}
                          background={bg}
                          borderColor="#FFFFFF"
                          glyphColor="#FFFFFF"
                          glyphText="C"
                          scale={isSelected ? 1.15 : 1}
                          zIndex={isSelected ? 1000 : 20}
                          onSelect={handleMarkerSelect}
                        />
                      );
                    }

                    const hh = entity.data;
                    const bg = isSelected
                      ? '#C9962B'
                      : hh.pickupStatus === 'pending'
                        ? '#E7B85A'
                        : hh.pickupStatus === 'accepted' || hh.pickupStatus === 'collecting'
                          ? '#3D8B5B'
                          : '#253B2D';
                    const glyphCol =
                      hh.pickupStatus === 'pending' && !isSelected ? '#253B2D' : '#FFFFFF';
                    return (
                      <EntityMarker
                        key={entity.key}
                        entityKey={entity.key}
                        lat={hh.lat}
                        lng={hh.lng}
                        title={lang === 'bn' ? hh.nameBn : hh.name}
                        background={bg}
                        borderColor="#253B2D"
                        glyphColor={glyphCol}
                        glyphText="H"
                        scale={isSelected ? 1.15 : 1}
                        zIndex={isSelected ? 1000 : 15}
                        onSelect={handleMarkerSelect}
                      />
                    );
                  })}

                  {/* Interactive Marker InfoWindow */}
                  {infoOpen && anchorMarker && selectedEntity && (
                    <InfoWindow
                      anchor={anchorMarker}
                      pixelOffset={[0, -4]}
                      onCloseClick={() => setInfoOpen(false)}
                    >
                      {selectedEntity.kind === 'collector' ? (
                        <div className="p-1 min-w-[205px] text-[#253B2D]">
                          <p className="text-xs font-semibold text-[#246B45]">
                            {lang === 'bn' ? 'সংগ্রাহক' : 'Collector'} · {selectedEntity.data.ward}
                          </p>
                          <p className="text-sm font-bold mt-0.5">
                            {lang === 'bn' ? selectedEntity.data.nameBn : selectedEntity.data.name}
                          </p>
                          <p className="text-xs text-[#68766B] mt-0.5">
                            {lang === 'bn'
                              ? selectedEntity.data.vehicleBn
                              : selectedEntity.data.vehicle}
                          </p>
                          <p className="text-xs font-mono-tabular mt-1">
                            {haversineKm(
                              referenceOrigin.lat,
                              referenceOrigin.lng,
                              selectedEntity.data.lat,
                              selectedEntity.data.lng,
                            ).toFixed(2)}{' '}
                            km · ~{selectedEntity.data.etaMin} min
                          </p>
                          <div className="mt-2.5 flex items-center gap-2">
                            <a
                              href={`tel:${selectedEntity.data.phone}`}
                              onClick={() =>
                                triggerCallToast(
                                  lang === 'bn'
                                    ? selectedEntity.data.nameBn
                                    : selectedEntity.data.name,
                                  selectedEntity.data.phone,
                                  'collector',
                                )
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#246B45] text-white text-xs font-semibold"
                            >
                              <Phone className="w-3 h-3" />
                              <span>{lang === 'bn' ? 'কল করুন' : 'Call Now'}</span>
                            </a>
                          </div>
                        </div>
                      ) : (
                        <div className="p-1 min-w-[215px] text-[#253B2D]">
                          <p className="text-xs font-semibold text-[#B88628]">
                            {lang === 'bn' ? 'পরিবার' : 'Household'} · {selectedEntity.data.ward}
                          </p>
                          <p className="text-sm font-bold mt-0.5">
                            {lang === 'bn' ? selectedEntity.data.nameBn : selectedEntity.data.name}
                          </p>
                          <p className="text-xs text-[#68766B] mt-0.5">
                            {lang === 'bn'
                              ? selectedEntity.data.addressBn
                              : selectedEntity.data.address}
                          </p>
                          <p className="text-xs font-mono-tabular mt-1">
                            {haversineKm(
                              referenceOrigin.lat,
                              referenceOrigin.lng,
                              selectedEntity.data.lat,
                              selectedEntity.data.lng,
                            ).toFixed(2)}{' '}
                            km · {pickupStatusLabel(selectedEntity.data.pickupStatus)}
                            {selectedEntity.data.estimatedKg
                              ? ` (${selectedEntity.data.estimatedKg} kg)`
                              : ''}
                          </p>
                          <div className="mt-2.5 flex items-center gap-2">
                            <a
                              href={`tel:${selectedEntity.data.phone}`}
                              onClick={() =>
                                triggerCallToast(
                                  lang === 'bn'
                                    ? selectedEntity.data.nameBn
                                    : selectedEntity.data.name,
                                  selectedEntity.data.phone,
                                  'household',
                                )
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#246B45] text-white text-xs font-semibold"
                            >
                              <Phone className="w-3 h-3" />
                              <span>{lang === 'bn' ? 'পরিবারে কল করুন' : 'Call Household'}</span>
                            </a>
                          </div>
                        </div>
                      )}
                    </InfoWindow>
                  )}
                </GoogleMap>
              </div>
            </APIProvider>
          )}
        </div>

        {/* Right Directory Panel */}
        <div className="lg:col-span-5 p-5 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#253B2D]/10">
              <h3 className="text-sm font-bold text-[#253B2D]">
                {mode === 'collector-view'
                  ? lang === 'bn'
                    ? 'দূরত্ব অনুযায়ী নিকটস্থ পরিবার'
                    : 'Nearest Households by Distance'
                  : mode === 'admin-view'
                    ? lang === 'bn'
                      ? 'লাইভ পরিবার ও সংগ্রাহক ডিরেক্টরি'
                      : 'Active Households & Collectors'
                    : lang === 'bn'
                      ? 'দূরত্ব অনুযায়ী নিকটস্থ সংগ্রাহক'
                      : 'Nearest Collectors by Distance'}
              </h3>
              <span className="text-xs text-[#68766B] font-mono-tabular">
                {visibleEntities.length} {lang === 'bn' ? 'টি অবস্থান' : 'tracked'}
              </span>
            </div>

            <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
              {visibleEntities.map((entity) => {
                const isSelected = selectedEntity?.key === entity.key;

                if (entity.kind === 'collector') {
                  const col = entity.data;
                  const distKm = haversineKm(
                    referenceOrigin.lat,
                    referenceOrigin.lng,
                    col.lat,
                    col.lng,
                  );
                  return (
                    <div
                      key={entity.key}
                      onClick={() => setSelectedKey(entity.key)}
                      className={`p-3.5 rounded-xl border transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#246B45] bg-[#DCEEDD]/40'
                          : 'border-[#253B2D]/10 bg-[#F3F7ED]/40 hover:border-[#246B45]/40'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <Truck className="w-3.5 h-3.5 text-[#246B45] shrink-0" />
                            <span className="text-sm font-bold text-[#253B2D] truncate">
                              {lang === 'bn' ? col.nameBn : col.name}
                            </span>
                            {col.verificationStatus === 'verified' && (
                              <ShieldCheck className="w-3.5 h-3.5 text-[#246B45] shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-[#68766B] truncate mt-0.5">
                            {mode === 'admin-view'
                              ? `${lang === 'bn' ? 'সংগ্রাহক' : 'Collector'} · `
                              : ''}
                            {col.ward} · {lang === 'bn' ? col.vehicleBn : col.vehicle}
                          </p>
                        </div>
                        <span className="text-[11px] font-semibold text-[#246B45] shrink-0">
                          {availabilityLabel(col.availability)}
                        </span>
                      </div>

                      <div className="mt-2.5 pt-2.5 border-t border-[#253B2D]/10 flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs font-mono-tabular text-[#253B2D] flex items-center gap-1.5">
                          <Navigation className="w-3.5 h-3.5 text-[#246B45]" />
                          <span>
                            {distKm.toFixed(2)} km · ~{col.etaMin} min
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href={`tel:${col.phone}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              triggerCallToast(
                                lang === 'bn' ? col.nameBn : col.name,
                                col.phone,
                                'collector',
                              );
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#246B45] text-white text-xs font-semibold hover:bg-[#1d5738] whitespace-nowrap"
                          >
                            <Phone className="w-3 h-3" />
                            <span>{lang === 'bn' ? 'কল করুন' : 'Call'}</span>
                          </a>
                          {mode === 'household-view' && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                triggerCallToast(
                                  lang === 'bn' ? col.nameBn : col.name,
                                  col.phone,
                                  'collector',
                                );
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DC2626]/30 text-[#DC2626] bg-white text-xs font-semibold hover:bg-red-50 cursor-pointer whitespace-nowrap"
                            >
                              <Truck className="w-3 h-3" />
                              <span>{lang === 'bn' ? 'জরুরি অনুরোধ' : 'Urgent Alert'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                }

                const hh = entity.data;
                const distKm = haversineKm(
                  referenceOrigin.lat,
                  referenceOrigin.lng,
                  hh.lat,
                  hh.lng,
                );
                const estMin = Math.max(2, Math.round(distKm * 6));
                return (
                  <div
                    key={entity.key}
                    onClick={() => setSelectedKey(entity.key)}
                    className={`p-3.5 rounded-xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#B88628] bg-[#E7B85A]/15'
                        : 'border-[#253B2D]/10 bg-[#F3F7ED]/40 hover:border-[#B88628]/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Home className="w-3.5 h-3.5 text-[#B88628] shrink-0" />
                          <span className="text-sm font-bold text-[#253B2D] truncate">
                            {lang === 'bn' ? hh.nameBn : hh.name}
                          </span>
                        </div>
                        <p className="text-xs text-[#68766B] truncate mt-0.5">
                          {mode === 'admin-view'
                            ? `${lang === 'bn' ? 'পরিবার' : 'Household'} · `
                            : ''}
                          {lang === 'bn' ? hh.addressBn : hh.address}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-semibold shrink-0 ${
                          hh.pickupStatus === 'pending'
                            ? 'text-[#B88628]'
                            : 'text-[#246B45]'
                        }`}
                      >
                        {pickupStatusLabel(hh.pickupStatus)}
                      </span>
                    </div>

                    <div className="mt-2.5 pt-2.5 border-t border-[#253B2D]/10 flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-mono-tabular text-[#253B2D] flex items-center gap-1.5">
                        <Navigation className="w-3.5 h-3.5 text-[#B88628]" />
                        <span>
                          {distKm.toFixed(2)} km · ~{estMin} min
                          {hh.estimatedKg ? ` · ${hh.estimatedKg} kg` : ''}
                        </span>
                      </div>
                      <a
                        href={`tel:${hh.phone}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerCallToast(
                            lang === 'bn' ? hh.nameBn : hh.name,
                            hh.phone,
                            'household',
                          );
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#253B2D] text-white text-xs font-semibold hover:bg-[#19281f] whitespace-nowrap"
                      >
                        <Phone className="w-3 h-3" />
                        <span>{lang === 'bn' ? 'কল করুন' : 'Call Household'}</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-3 pt-3 border-t border-[#253B2D]/10 text-[11px] text-[#68766B]">
            {mode === 'collector-view'
              ? lang === 'bn'
                ? 'নিকটস্থ পরিবারের লোকেশন দেখে দ্রুত রুট নির্ধারণ করুন এবং দরজায় পৌঁছালে সরাসরি কল করুন।'
                : 'View nearby household pickup pins sorted by distance and call directly upon gate arrival.'
              : mode === 'admin-view'
                ? lang === 'bn'
                  ? 'উপরের ফিল্টার ব্যবহার করে একই ম্যাপে সকল পরিবার ও সংগ্রাহকের অবস্থান পর্যবেক্ষণ করুন।'
                  : 'Monitor active collector fleet and household pickup locations across Dhaka wards in one live map.'
                : lang === 'bn'
                  ? 'জরুরি বর্জ্য উপচে পড়া বা তাৎক্ষণিক সংগ্রহের জন্য যেকোনো নিকটস্থ সংগ্রাহককে সরাসরি কল করুন।'
                  : 'Tap Call on any nearby collector for urgent waste overflow, spill cleanup, or immediate pickup coordination.'}
          </p>
        </div>
      </div>
    </div>
  );
};
