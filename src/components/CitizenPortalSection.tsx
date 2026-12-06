import {
  AlertTriangle,
  CheckCircle2,
  EyeOff,
  MapPin,
  Phone,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CctvHazardAlert,
  CITY_SECTORS,
  CitySector,
  getClassificationForScore,
  HazardObjectType,
  PriorityClassification,
  WantedNotice,
} from '../data/crimeguardData';

interface CitizenPortalSectionProps {
  notices: WantedNotice[];
  hazardAlerts: CctvHazardAlert[];
  activeWorkspace: 'citizen' | 'police';
  onSwitchWorkspace: (mode: 'citizen' | 'police') => void;
  onTriggerHazardAlert: (
    sectorId: string,
    detectedObject: HazardObjectType,
    summary: string,
    verifyImmediately: boolean
  ) => void;
}

const PRIORITY_FILTERS: Array<'All' | PriorityClassification> = [
  'All',
  'Urgent',
  'High',
  'Elevated',
  'Standard',
  'Routine',
];

function calcDistanceKm(a: { xKm: number; yKm: number }, b: { xKm: number; yKm: number }): number {
  const dx = a.xKm - b.xKm;
  const dy = a.yKm - b.yKm;
  return Math.sqrt(dx * dx + dy * dy);
}

export function CitizenPortalSection({
  notices,
  hazardAlerts,
  activeWorkspace,
  onSwitchWorkspace,
  onTriggerHazardAlert,
}: CitizenPortalSectionProps) {
  const [locationEnabled, setLocationEnabled] = useState(true);
  const [selectedSectorId, setSelectedSectorId] = useState<string>(CITY_SECTORS[0].id);
  const [radiusKm, setRadiusKm] = useState<number>(3.5);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'All' | PriorityClassification>('All');
  const [selectedNotice, setSelectedNotice] = useState<WantedNotice | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [dismissedHazardIds, setDismissedHazardIds] = useState<Record<string, boolean>>({});

  // Quick CCTV hazard simulation controls
  const [simSectorId, setSimSectorId] = useState<string>(CITY_SECTORS[0].id);
  const [simObject, setSimObject] = useState<HazardObjectType>('Firearm / Gun');
  const [simFeedback, setSimFeedback] = useState<string | null>(null);

  // Tip submission state inside modal
  const [tipLocation, setTipLocation] = useState('');
  const [tipDetails, setTipDetails] = useState('');
  const [tipContact, setTipContact] = useState('');
  const [tipSubmittedRef, setTipSubmittedRef] = useState<string | null>(null);
  const [tipError, setTipError] = useState<string | null>(null);

  const activeSector: CitySector =
    CITY_SECTORS.find((s) => s.id === selectedSectorId) ?? CITY_SECTORS[0];

  const noticesWithDistance = useMemo(() => {
    return notices.map((notice) => {
      const distanceKm = calcDistanceKm(activeSector, notice);
      const insideZone = locationEnabled && distanceKm <= radiusKm;
      const tier = getClassificationForScore(notice.priorityScore);
      return { notice, distanceKm, insideZone, tier };
    });
  }, [notices, activeSector, locationEnabled, radiusKm]);

  const activeZoneAlerts = useMemo(() => {
    return noticesWithDistance
      .filter((item) => item.insideZone)
      .sort((a, b) => b.notice.priorityScore - a.notice.priorityScore);
  }, [noticesWithDistance]);

  const nearbyCctvHazards = useMemo(() => {
    return hazardAlerts
      .filter((h) => h.verificationStatus === 'Human Verified · Urgent Alert Active')
      .map((hazard) => {
        const distanceKm = calcDistanceKm(activeSector, hazard);
        const insideZone = locationEnabled && distanceKm <= radiusKm;
        return { hazard, distanceKm, insideZone };
      })
      .filter((item) => item.insideZone);
  }, [hazardAlerts, activeSector, locationEnabled, radiusKm]);

  const visibleBannerHazards = nearbyCctvHazards.filter(
    ({ hazard }) => !dismissedHazardIds[hazard.id]
  );

  const filteredNotices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return noticesWithDistance
      .filter(({ notice, tier }) => {
        const matchesTier = priorityFilter === 'All' || tier.classification === priorityFilter;
        const matchesQuery =
          !q ||
          notice.displayName.toLowerCase().includes(q) ||
          notice.caseReference.toLowerCase().includes(q) ||
          notice.sectorName.toLowerCase().includes(q) ||
          notice.issuingAuthority.toLowerCase().includes(q);
        return matchesTier && matchesQuery;
      })
      .sort((a, b) => b.notice.priorityScore - a.notice.priorityScore);
  }, [noticesWithDistance, priorityFilter, searchQuery]);

  const handleOpenNotice = (notice: WantedNotice) => {
    setSelectedNotice(notice);
    setTipLocation(notice.sectorName);
    setTipDetails('');
    setTipContact('');
    setTipSubmittedRef(null);
    setTipError(null);
  };

  const handleTipSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tipLocation.trim() || tipDetails.trim().length < 10) {
      setTipError('Please provide the sighting location and at least 10 characters of observation detail.');
      return;
    }
    setTipError(null);
    const receipt = `TIP-${Math.floor(100000 + Math.random() * 900000)}`;
    setTipSubmittedRef(receipt);
  };

  return (
    <section id="citizen-portal" className="py-14 lg:py-16 bg-slate-50 border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-14">
        {/* Workspace Role Switcher Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-1">01. Citizen Safety Experience</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              3–5 km Safety Alerts &amp; Wanted Persons Database
            </h2>
          </div>

          <div
            role="group"
            aria-label="Platform perspective switcher"
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg self-start sm:self-auto"
          >
            <button
              type="button"
              onClick={() => onSwitchWorkspace('citizen')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                activeWorkspace === 'citizen'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Citizen Application View
            </button>
            <button
              type="button"
              onClick={() => {
                onSwitchWorkspace('police');
                document.getElementById('police-console')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                activeWorkspace === 'police'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Police Investigation View
            </button>
          </div>
        </div>

        {/* Immediate Nearby CCTV Weapon / Harmful Object Alert Banner */}
        {visibleBannerHazards.length > 0 && (
          <div
            role="alert"
            className="bg-red-50 border border-red-300 rounded-xl p-5 space-y-3"
          >
            {visibleBannerHazards.map(({ hazard, distanceKm }) => (
              <div
                key={hazard.id}
                className="flex flex-col md:flex-row md:items-start justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-red-900">
                    <ShieldAlert className="w-4 h-4 text-red-700 shrink-0" />
                    <span>Urgent Nearby CCTV Hazard Alert · {hazard.detectedObject}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{distanceKm.toFixed(1)} km from your area</span>
                  </div>
                  <p className="font-display text-base font-bold text-slate-900">
                    {hazard.cameraLocation} ({hazard.cameraId})
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed">{hazard.summary}</p>
                  <p className="text-xs text-red-900 font-medium">
                    Precaution: {hazard.precautions[0]} Emergency helpline: 112 ·{' '}
                    {hazard.issuingAuthority}.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setDismissedHazardIds((prev) => ({ ...prev, [hazard.id]: true }))
                  }
                  className="self-start px-3 py-1.5 text-xs font-semibold text-red-900 bg-white border border-red-200 hover:bg-red-100 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Acknowledge Alert
                </button>
              </div>
            ))}
          </div>
        )}

        {/* 3–5 km Safety Alert Zone Interactive Simulator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Interactive Map Grid */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Interactive 3–5 km Alert Zone Map
                </h3>
                <p className="text-sm text-slate-600">
                  Select an approximate city sector to preview location-scoped safety notifications.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setLocationEnabled((prev) => !prev)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  locationEnabled
                    ? 'bg-blue-700 text-white border-blue-700 hover:bg-blue-800'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {locationEnabled ? 'Location Permission: Enabled' : 'Location Permission: Paused'}
              </button>
            </div>

            {/* Interactive SVG City Sector Map (10km x 8km grid) */}
            <div className="relative bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
              <svg
                viewBox="0 0 1000 760"
                className="w-full h-auto block"
                role="img"
                aria-label="City safety sector map with configurable 3 to 5 kilometer notification radius"
              >
                {/* Grid lines representing 1 km intervals */}
                <defs>
                  <pattern id="kmGrid" width="100" height="95" patternUnits="userSpaceOnUse">
                    <path
                      d="M 100 0 L 0 0 0 95"
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="1000" height="760" fill="url(#kmGrid)" />

                {/* Civic transit corridors (roads / rail lines) */}
                <path
                  d="M 80 420 Q 460 360 920 510"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <path
                  d="M 510 60 L 490 400 L 310 700"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <path
                  d="M 220 430 L 530 180 L 820 260"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="4"
                  strokeDasharray="8 8"
                />

                {/* Active 3–5 km Radius Circle centered on selected sector */}
                {locationEnabled && (
                  <g>
                    <circle
                      cx={activeSector.xKm * 100}
                      cy={activeSector.yKm * 95}
                      r={radiusKm * 98}
                      fill="rgba(29, 78, 216, 0.08)"
                      stroke="#1D4ED8"
                      strokeWidth="2"
                      strokeDasharray="8 6"
                    />
                    <text
                      x={activeSector.xKm * 100}
                      y={activeSector.yKm * 95 - radiusKm * 98 + 22}
                      textAnchor="middle"
                      className="fill-blue-800 text-[18px] font-mono font-semibold"
                    >
                      {radiusKm.toFixed(1)} km alert zone
                    </text>
                  </g>
                )}

                {/* City Sectors (clickable nodes) */}
                {CITY_SECTORS.map((sector) => {
                  const isSelected = sector.id === activeSector.id;
                  const cx = sector.xKm * 100;
                  const cy = sector.yKm * 95;
                  const sectorNotice = noticesWithDistance.find((n) => n.notice.sectorId === sector.id);
                  const sectorHazard = nearbyCctvHazards.find((h) => h.hazard.sectorId === sector.id);
                  const isInside = sectorNotice?.insideZone ?? false;

                  return (
                    <g
                      key={sector.id}
                      onClick={() => setSelectedSectorId(sector.id)}
                      className="cursor-pointer"
                    >
                      {sectorHazard && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={30}
                          fill="rgba(220, 38, 38, 0.14)"
                          stroke="#DC2626"
                          strokeWidth="2.5"
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isSelected ? 18 : 13}
                        fill={
                          sectorHazard
                            ? '#DC2626'
                            : isSelected
                              ? '#1D4ED8'
                              : isInside
                                ? '#D97706'
                                : '#64748B'
                        }
                        stroke="#FFFFFF"
                        strokeWidth="3"
                      />
                      <rect
                        x={cx - 88}
                        y={cy + 22}
                        width="176"
                        height="26"
                        rx="6"
                        fill={isSelected ? '#0F172A' : '#FFFFFF'}
                        stroke={isSelected ? '#0F172A' : '#CBD5E1'}
                        strokeWidth="1"
                      />
                      <text
                        x={cx}
                        y={cy + 39}
                        textAnchor="middle"
                        className={`text-[14px] font-medium ${
                          isSelected ? 'fill-white' : 'fill-slate-800'
                        }`}
                      >
                        {sector.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Radius Slider & Sector Quick Selector */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <label htmlFor="radius-slider" className="font-semibold text-slate-800">
                    Notification Radius
                  </label>
                  <span className="font-mono font-semibold text-blue-700 tabular-nums">
                    {radiusKm.toFixed(1)} km
                  </span>
                </div>
                <input
                  id="radius-slider"
                  type="range"
                  min={3.0}
                  max={5.0}
                  step={0.5}
                  disabled={!locationEnabled}
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(parseFloat(e.target.value))}
                  className="w-full accent-blue-700 cursor-pointer disabled:opacity-40"
                />
                <div className="flex justify-between text-xs text-slate-500 font-mono tabular-nums mt-1">
                  <span>3.0 km</span>
                  <span>4.0 km</span>
                  <span>5.0 km</span>
                </div>
              </div>

              <div>
                <label htmlFor="sector-select" className="block text-sm font-semibold text-slate-800 mb-2">
                  Approximate User Area
                </label>
                <select
                  id="sector-select"
                  value={selectedSectorId}
                  onChange={(e) => setSelectedSectorId(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                >
                  {CITY_SECTORS.map((sector) => (
                    <option key={sector.id} value={sector.id}>
                      {sector.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Right: Active Zone Alerts & Emergency Precautions */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1">
                  Active Sector · {activeSector.name}
                </p>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Local Safety Notifications
                </h3>
              </div>
              <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {locationEnabled
                  ? `${activeZoneAlerts.length + nearbyCctvHazards.length} Active`
                  : 'Paused'}
              </span>
            </div>

            {!locationEnabled ? (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-600 space-y-2">
                <p className="font-semibold text-slate-900">Location alerts are currently paused.</p>
                <p>
                  Enable location permission to calculate official alerts within your 3–5 km zone. You can
                  still browse the verified notices below at any time.
                </p>
              </div>
            ) : activeZoneAlerts.length === 0 && nearbyCctvHazards.length === 0 ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-900 space-y-1">
                <p className="font-semibold">No elevated notices inside {radiusKm.toFixed(1)} km.</p>
                <p>
                  Increase radius up to 5.0 km or select another sector on the map to inspect nearby notices.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {nearbyCctvHazards.map(({ hazard, distanceKm }) => (
                  <div
                    key={hazard.id}
                    className="p-4 rounded-lg border border-red-300 bg-red-50/80 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-red-900">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <ShieldAlert className="w-3.5 h-3.5 text-red-700 shrink-0" />
                        CCTV Alert · {hazard.detectedObject}
                      </span>
                      <span className="font-mono tabular-nums">{distanceKm.toFixed(1)} km away</span>
                    </div>
                    <p className="font-display font-semibold text-slate-900">{hazard.cameraLocation}</p>
                    <p className="text-xs text-slate-700 leading-relaxed">{hazard.summary}</p>
                    <p className="text-xs font-medium text-red-900 pt-1">
                      {hazard.issuingAuthority} · Priority {hazard.priorityScore}/10 Urgent
                    </p>
                  </div>
                ))}

                {activeZoneAlerts.map(({ notice, distanceKm, tier }) => (
                  <button
                    key={notice.id}
                    type="button"
                    onClick={() => handleOpenNotice(notice)}
                    className="w-full text-left p-4 rounded-lg border border-slate-200 hover:border-blue-700 bg-slate-50/70 hover:bg-white transition-colors duration-150 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-600 mb-1">
                      <span className={`font-semibold ${tier.textColor}`}>
                        Priority {notice.priorityScore}/10 · {tier.classification}
                      </span>
                      <span className="font-mono tabular-nums">{distanceKm.toFixed(1)} km away</span>
                    </div>
                    <p className="font-display font-semibold text-slate-900">{notice.displayName}</p>
                    <p className="text-xs text-slate-600 mt-1">
                      {notice.sectorName} · {notice.issuingAuthority}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {/* Quick CCTV Weapon / Harmful Object Alert Test */}
            <div className="pt-4 border-t border-slate-200 space-y-2.5">
              <p className="text-xs font-semibold text-slate-900">
                Simulate Nearby CCTV Weapon / Hazard Detection
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  aria-label="Select camera sector for hazard simulation"
                  value={simSectorId}
                  onChange={(e) => setSimSectorId(e.target.value)}
                  className="px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                >
                  {CITY_SECTORS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Select detected harmful object"
                  value={simObject}
                  onChange={(e) => setSimObject(e.target.value as HazardObjectType)}
                  className="px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                >
                  <option value="Firearm / Gun">Firearm / Gun</option>
                  <option value="Bladed / Sharp Weapon">Bladed / Sharp Weapon</option>
                  <option value="Suspicious Harmful Object">Suspicious Harmful Object</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  onTriggerHazardAlert(simSectorId, simObject, '', true);
                  const sectorName =
                    CITY_SECTORS.find((s) => s.id === simSectorId)?.name ?? 'Selected sector';
                  setSimFeedback(
                    `Verified CCTV alert (${simObject}) broadcast for ${sectorName}. Citizens within 3–5 km receive the warning.`
                  );
                }}
                className="w-full px-3.5 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors duration-150 cursor-pointer"
              >
                Trigger CCTV Hazard Alert
              </button>
              {simFeedback && <p className="text-xs text-slate-600">{simFeedback}</p>}
            </div>

            {/* Precautions & Emergency Contacts */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Phone className="w-4 h-4 text-blue-700" />
                <span>Emergency Contacts &amp; Guidance</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <p className="text-slate-500">National Emergency</p>
                  <p className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-0.5">
                    112
                  </p>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <p className="text-slate-500 truncate">{activeSector.stationDesk}</p>
                  <p className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-0.5">
                    {activeSector.emergencyPhone}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Citizens are advised never to confront or pursue any listed individual. Forward verified
                observations directly to the issuing authority desk.
              </p>
            </div>
          </div>
        </div>

        {/* Wanted Persons Database */}
        <div id="wanted-database" className="space-y-6 pt-4">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1">02. Authorized Public Registry</p>
              <h3 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                Verified Wanted Persons Database
              </h3>
              <p className="text-sm text-slate-600 mt-1 max-w-2xl">
                Displays only police-authorized photographs, physical descriptions where disclosure is
                permitted, issuing authority, verification dates, and notice expiry.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, case ref, or sector..."
                aria-label="Search verified wanted notices"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          {/* Priority Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Priority Classification:
            </span>
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-lg">
              {PRIORITY_FILTERS.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setPriorityFilter(filter)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    priorityFilter === filter
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Notice Cards Grid */}
          {filteredNotices.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
              <p className="font-display text-lg font-semibold text-slate-900">
                No verified notices match your current filter
              </p>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Try clearing the search query or switching the authority priority classification filter back to
                All.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setPriorityFilter('All');
                }}
                className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredNotices.map(({ notice, distanceKm, insideZone, tier }) => {
                const imgBroken = failedImages[notice.id];
                return (
                  <article
                    key={notice.id}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors duration-150"
                  >
                    <div>
                      {/* Photo or Restricted Disclosure Frame */}
                      <div className="aspect-[4/3] bg-slate-100 border-b border-slate-200 overflow-hidden relative">
                        {notice.photoUrl && !notice.disclosureRestricted && !imgBroken ? (
                          <img
                            src={notice.photoUrl}
                            alt={`Official authorized photograph for ${notice.displayName}`}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [notice.id]: true }))
                            }
                            className={`w-full h-full object-cover object-top ${
                              notice.cropBottomCaption ? 'scale-125 origin-top' : ''
                            }`}
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-100 text-slate-600">
                            <EyeOff className="w-8 h-8 text-slate-400 mb-2" />
                            <p className="text-xs font-semibold text-slate-800">
                              Photograph Withheld by Authority
                            </p>
                            <p className="text-xs text-slate-500 mt-1 max-w-[26ch]">
                              Restricted under judicial privacy &amp; data-minimization rules
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="p-5 space-y-3">
                        {/* Quiet 1-line unboxed metadata (Zero-Pill Discipline) */}
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
                          <span className={`font-semibold ${tier.textColor}`}>
                            Priority {notice.priorityScore}/10 ({tier.classification})
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{notice.caseReference}</span>
                        </div>

                        <h4 className="font-display text-lg font-bold text-slate-900 leading-snug">
                          {notice.displayName}
                        </h4>

                        <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                          {notice.physicalDescription}
                        </p>

                        <dl className="pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                          <div className="flex justify-between gap-3">
                            <dt className="text-slate-500">Issuing Authority</dt>
                            <dd className="text-slate-800 font-medium text-right">
                              {notice.issuingAuthority}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-3">
                            <dt className="text-slate-500">Area / Distance</dt>
                            <dd className="text-slate-800 font-mono tabular-nums text-right">
                              {notice.sectorName} ({distanceKm.toFixed(1)} km
                              {insideZone ? ' · In Zone' : ''})
                            </dd>
                          </div>
                          <div className="flex justify-between gap-3">
                            <dt className="text-slate-500">Verified / Expiry</dt>
                            <dd className="text-slate-800 font-mono tabular-nums text-right">
                              {notice.lastVerified} · Exp {notice.expiryDate}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-500 truncate">{notice.wantedStatus}</span>
                      <button
                        type="button"
                        onClick={() => handleOpenNotice(notice)}
                        className="text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Inspect Notice
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Notice Detail & Verified Tip Modal */}
      {selectedNotice && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-notice-title"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-slate-500 tabular-nums">
                  {selectedNotice.caseReference} · {selectedNotice.issuingAuthority}
                </p>
                <h3 id="modal-notice-title" className="font-display text-xl font-bold text-slate-900">
                  {selectedNotice.displayName}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close notice detail"
                onClick={() => setSelectedNotice(null)}
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6">
                <div className="sm:col-span-5 aspect-square bg-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                  {selectedNotice.photoUrl &&
                  !selectedNotice.disclosureRestricted &&
                  !failedImages[selectedNotice.id] ? (
                    <img
                      src={selectedNotice.photoUrl}
                      alt={`Authorized portrait for ${selectedNotice.displayName}`}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover object-top ${
                        selectedNotice.cropBottomCaption ? 'scale-125 origin-top' : ''
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-slate-500">
                      <EyeOff className="w-8 h-8 mb-2 text-slate-400" />
                      <p className="text-xs font-semibold text-slate-700">Disclosure Restricted</p>
                    </div>
                  )}
                </div>

                <div className="sm:col-span-7 space-y-3 text-sm">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="text-xs text-slate-500">Authority Priority Classification</p>
                    <p className="font-display font-bold text-slate-900 tabular-nums mt-0.5">
                      Priority {selectedNotice.priorityScore}/10 —{' '}
                      {getClassificationForScore(selectedNotice.priorityScore).classification}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-500">Physical Description</p>
                    <p className="text-slate-800 mt-0.5">{selectedNotice.physicalDescription}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <p className="text-xs font-semibold text-slate-500">Height</p>
                      <p className="text-slate-900 font-mono text-xs tabular-nums mt-0.5">
                        {selectedNotice.heightCm}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500">Last Verified / Expiry</p>
                      <p className="text-slate-900 font-mono text-xs tabular-nums mt-0.5">
                        {selectedNotice.lastVerified} / {selectedNotice.expiryDate}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-500">Distinguishing Features</p>
                    <p className="text-slate-800 mt-0.5">{selectedNotice.distinguishingFeatures}</p>
                  </div>
                </div>
              </div>

              {/* Precautions */}
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Citizen Precaution Guidance</span>
                </div>
                <ul className="space-y-1.5 text-xs text-amber-900 list-disc pl-4">
                  {selectedNotice.precautions.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>

              {/* Submit Verified Observation to Police Desk */}
              <div className="pt-4 border-t border-slate-200">
                <h4 className="font-display text-base font-bold text-slate-900 mb-1">
                  Submit Observation to Issuing Police Authority
                </h4>
                <p className="text-xs text-slate-600 mb-4">
                  Reports route directly to {selectedNotice.issuingAuthority}. Do not attach citizen-recorded
                  facial recognition queries.
                </p>

                {tipSubmittedRef ? (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-start gap-3 text-sm text-emerald-900">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Observation logged with police desk</p>
                      <p className="text-xs mt-1">
                        Reference ID: <span className="font-mono font-semibold">{tipSubmittedRef}</span>. For
                        urgent emergencies, always dial 112 directly.
                      </p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleTipSubmit} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="tip-location"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Observed Sector / Landmark
                        </label>
                        <div className="relative">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            id="tip-location"
                            type="text"
                            value={tipLocation}
                            onChange={(e) => setTipLocation(e.target.value)}
                            className="w-full pl-8 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                            placeholder="e.g. Gate 2, Central Transit Hub"
                          />
                        </div>
                      </div>
                      <div>
                        <label
                          htmlFor="tip-contact"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Optional Callback Number
                        </label>
                        <input
                          id="tip-contact"
                          type="tel"
                          value={tipContact}
                          onChange={(e) => setTipContact(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                          placeholder="Optional for follow-up"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="tip-details"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Factual Observation (Date, Time, Attire, Direction)
                      </label>
                      <textarea
                        id="tip-details"
                        rows={3}
                        value={tipDetails}
                        onChange={(e) => setTipDetails(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                        placeholder="Describe date, approximate time, and observable details..."
                      />
                    </div>

                    {tipError && (
                      <div className="flex items-center gap-2 text-xs text-red-700">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>{tipError}</span>
                      </div>
                    )}

                    <div className="flex justify-end gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedNotice(null)}
                        className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                      >
                        Submit Observation
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
