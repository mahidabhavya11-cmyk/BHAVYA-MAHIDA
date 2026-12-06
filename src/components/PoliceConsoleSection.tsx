import {
  AlertCircle,
  Camera,
  Check,
  ClipboardCheck,
  FileSearch,
  Lock,
  ShieldAlert,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import {
  AuditTrailEntry,
  CctvHazardAlert,
  CctvLead,
  CITY_SECTORS,
  getClassificationForScore,
  HazardObjectType,
  PRIORITY_TIERS,
  WantedNotice,
} from '../data/crimeguardData';

interface PoliceConsoleSectionProps {
  notices: WantedNotice[];
  leads: CctvLead[];
  hazardAlerts: CctvHazardAlert[];
  auditTrail: AuditTrailEntry[];
  onResolveLead: (
    leadId: string,
    decision: 'Confirmed for Investigation' | 'Dismissed (No Match)',
    note: string
  ) => void;
  onResolveHazardAlert: (
    hazardId: string,
    status: 'Human Verified · Urgent Alert Active' | 'Cleared / False Alarm',
    note: string
  ) => void;
  onTriggerHazardAlert: (
    sectorId: string,
    detectedObject: HazardObjectType,
    summary: string,
    verifyImmediately: boolean
  ) => void;
  onUpdateNoticePriority: (noticeId: string, newScore: number, legalReason: string) => void;
}

export function PoliceConsoleSection({
  notices,
  leads,
  hazardAlerts,
  auditTrail,
  onResolveLead,
  onResolveHazardAlert,
  onTriggerHazardAlert,
  onUpdateNoticePriority,
}: PoliceConsoleSectionProps) {
  const [selectedLeadId, setSelectedLeadId] = useState<string>(leads[0]?.id ?? '');
  const [reviewNote, setReviewNote] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [brokenFrames, setBrokenFrames] = useState<Record<string, boolean>>({});

  // CCTV Weapon / Hazard dispatch state
  const [hazardSectorId, setHazardSectorId] = useState<string>(CITY_SECTORS[0].id);
  const [hazardObject, setHazardObject] = useState<HazardObjectType>('Firearm / Gun');
  const [hazardSummary, setHazardSummary] = useState('');

  // Priority management state
  const [selectedNoticeId, setSelectedNoticeId] = useState<string>(notices[0]?.id ?? '');
  const [draftPriority, setDraftPriority] = useState<number>(notices[0]?.priorityScore ?? 5);
  const [legalReason, setLegalReason] = useState('');
  const [priorityFeedback, setPriorityFeedback] = useState<string | null>(null);

  const selectedLead = leads.find((l) => l.id === selectedLeadId) ?? leads[0];
  const selectedNoticeForPriority =
    notices.find((n) => n.id === selectedNoticeId) ?? notices[0];

  const handleSelectNoticeForPriority = (id: string) => {
    setSelectedNoticeId(id);
    const found = notices.find((n) => n.id === id);
    if (found) {
      setDraftPriority(found.priorityScore);
    }
    setPriorityFeedback(null);
  };

  const handleLeadAction = (decision: 'Confirmed for Investigation' | 'Dismissed (No Match)') => {
    if (!selectedLead) return;
    if (reviewNote.trim().length < 6) {
      setReviewError('Enter a brief verification rationale (at least 6 characters) for the audit trail.');
      return;
    }
    setReviewError(null);
    onResolveLead(selectedLead.id, decision, reviewNote.trim());
    setReviewNote('');
  };

  const handlePrioritySave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNoticeForPriority) return;
    if (legalReason.trim().length < 8) {
      setPriorityFeedback('Documented legal or operational criteria (min 8 characters) is required.');
      return;
    }
    onUpdateNoticePriority(selectedNoticeForPriority.id, draftPriority, legalReason.trim());
    setLegalReason('');
    setPriorityFeedback(
      `Updated ${selectedNoticeForPriority.caseReference} to Priority ${draftPriority} (${
        getClassificationForScore(draftPriority).classification
      }) and recorded in audit trail.`
    );
  };

  const pendingCount = leads.filter((l) => l.reviewStatus === 'Pending Human Review').length;

  return (
    <section id="police-console" className="py-14 lg:py-16 bg-white border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-12">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-1">
              03. Authorized Police Investigation Dashboard
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              CCTV Integration &amp; Human-Reviewed Identification Support
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
              Accessible exclusively to authorized investigators. AI observations assist human review of
              participating CCTV feeds and never trigger automated enforcement.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-slate-700 tabular-nums shrink-0">
            <span>{pendingCount} Pending Review</span>
            <span aria-hidden="true">·</span>
            <span>{auditTrail.length} Audit Entries</span>
          </div>
        </div>

        {/* CCTV Lead Queue + Side-by-Side Verification */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Queue Column */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 px-1">
              <span>Participating CCTV Lead Queue</span>
              <span className="font-mono tabular-nums">{leads.length} Clips</span>
            </div>

            {leads.map((lead) => {
              const isSelected = lead.id === selectedLead?.id;
              return (
                <button
                  key={lead.id}
                  type="button"
                  onClick={() => {
                    setSelectedLeadId(lead.id);
                    setReviewError(null);
                  }}
                  className={`w-full text-left p-4 rounded-xl border transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-900 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs mb-1">
                    <span
                      className={`font-mono font-semibold ${
                        isSelected ? 'text-blue-300' : 'text-blue-700'
                      }`}
                    >
                      {lead.cameraId}
                    </span>
                    <span
                      className={`font-mono tabular-nums ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {lead.capturedAt}
                    </span>
                  </div>
                  <p className="font-display font-semibold text-sm leading-snug">{lead.linkedName}</p>
                  <p className={`text-xs mt-1 ${isSelected ? 'text-slate-300' : 'text-slate-600'}`}>
                    {lead.cameraLocation}
                  </p>
                  <p
                    className={`text-xs font-medium mt-2.5 pt-2 border-t ${
                      isSelected
                        ? 'border-slate-700 text-slate-200'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    Status: {lead.reviewStatus}
                  </p>
                </button>
              );
            })}

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <Lock className="w-3.5 h-3.5 text-blue-700" />
                <span>Access &amp; Retention Boundary</span>
              </div>
              <p className="leading-relaxed">
                CCTV streams are ingested only from participating transit and municipal corridors under
                documented police authorization.
              </p>
            </div>
          </div>

          {/* Right Comparison & Human Verification Panel */}
          {selectedLead && (
            <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div>
                  <p className="text-xs font-mono text-slate-500 tabular-nums">
                    Case {selectedLead.linkedCaseRef} · {selectedLead.cameraId} · {selectedLead.capturedAt}
                  </p>
                  <h3 className="font-display text-lg font-bold text-slate-900 mt-0.5">
                    {selectedLead.cameraLocation}
                  </h3>
                </div>
                <span className="text-xs font-semibold text-slate-800">
                  {selectedLead.reviewStatus}
                </span>
              </div>

              {/* Frame + Authorized Reference Photo Split */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                <div className="md:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
                  <div className="px-3.5 py-2 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                      <Camera className="w-3.5 h-3.5 text-blue-700" />
                      Authorized CCTV Frame
                    </span>
                    <span className="font-mono tabular-nums">{selectedLead.cameraId}</span>
                  </div>
                  <div className="aspect-video bg-slate-900 overflow-hidden">
                    {!brokenFrames[selectedLead.id] ? (
                      <img
                        src={selectedLead.frameUrl}
                        alt={`Authorized CCTV view from ${selectedLead.cameraLocation}`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenFrames((prev) => ({ ...prev, [selectedLead.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300 text-xs">
                        Authorized CCTV frame preview unavailable
                      </div>
                    )}
                  </div>
                </div>

                <div className="md:col-span-4 bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
                  <div className="px-3.5 py-2 border-b border-slate-200 text-xs font-medium text-slate-800">
                    Authorized Reference Photo
                  </div>
                  <div className="flex-1 min-h-[160px] bg-slate-100 overflow-hidden">
                    {selectedLead.referencePhotoUrl ? (
                      <img
                        src={selectedLead.referencePhotoUrl}
                        alt={`Authorized reference portrait for ${selectedLead.linkedName}`}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full object-cover object-top ${
                          selectedLead.cropBottomCaption ? 'scale-125 origin-top' : ''
                        }`}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-slate-500 p-4 text-center">
                        Restricted Reference Record
                      </div>
                    )}
                  </div>
                  <div className="p-3 border-t border-slate-200 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Doc. Height</span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {selectedLead.documentedHeight}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Frame Est.</span>
                      <span className="font-mono text-slate-800 tabular-nums text-right">
                        {selectedLead.estimatedFrameHeight}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI-Assisted Identification Observations & Bias Check */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                    <FileSearch className="w-4 h-4 text-blue-700" />
                    <span>AI-Assisted Identification Observations</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4 leading-relaxed">
                    {selectedLead.aiObservations.map((obs) => (
                      <li key={obs}>{obs}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                    <UserCheck className="w-4 h-4 text-blue-700" />
                    <span>Accuracy, Bias &amp; Human Review Rule</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{selectedLead.biasAuditNote}</p>
                </div>
              </div>

              {/* Human Verification Decision Form */}
              <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
                <label
                  htmlFor="officer-review-note"
                  className="block text-xs font-semibold text-slate-900"
                >
                  Investigator Verification Rationale (Logged to Evidence Audit Trail)
                </label>
                <textarea
                  id="officer-review-note"
                  rows={2}
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder="Record corroborating camera angles, physical markers, or reason for dismissal..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />

                {reviewError && (
                  <div className="flex items-center gap-2 text-xs text-red-700">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{reviewError}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-slate-500">
                    No automated dispatch occurs without explicit investigator sign-off.
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleLeadAction('Dismissed (No Match)')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Dismiss Lead
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLeadAction('Confirmed for Investigation')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Confirm Investigative Lead
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* CCTV Weapon & Harmful Object Detection & Broadcast Monitor */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-red-800 mb-1">
                <ShieldAlert className="w-4 h-4 text-red-700" />
                <span>CCTV Weapon &amp; Harmful Object Detection</span>
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Nearby Hazard Verification &amp; 3–5 km Public Alert Broadcast
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                When participating CCTV flags a gun, bladed weapon, or harmful object, duty officers
                verify the frame and immediately alert citizens within the surrounding 3–5 km zone.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums shrink-0">
              {
                hazardAlerts.filter(
                  (h) => h.verificationStatus === 'Human Verified · Urgent Alert Active'
                ).length
              }{' '}
              Active Broadcasts
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              {hazardAlerts.map((hazard) => {
                const isActive = hazard.verificationStatus === 'Human Verified · Urgent Alert Active';
                const isCleared = hazard.verificationStatus === 'Cleared / False Alarm';
                return (
                  <div
                    key={hazard.id}
                    className={`bg-white border rounded-lg p-4 space-y-2.5 ${
                      isActive ? 'border-red-300' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span
                        className={`font-semibold ${
                          isActive
                            ? 'text-red-800'
                            : isCleared
                              ? 'text-slate-500'
                              : 'text-amber-800'
                        }`}
                      >
                        {hazard.detectedObject} · {hazard.verificationStatus}
                      </span>
                      <span className="font-mono text-slate-500 tabular-nums">
                        {hazard.cameraId} · {hazard.detectedAt}
                      </span>
                    </div>

                    <p className="font-display font-semibold text-sm text-slate-900">
                      {hazard.cameraLocation}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">{hazard.summary}</p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <span className="text-xs text-slate-500">{hazard.issuingAuthority}</span>
                      <div className="flex items-center gap-2">
                        {!isActive && (
                          <button
                            type="button"
                            onClick={() =>
                              onResolveHazardAlert(
                                hazard.id,
                                'Human Verified · Urgent Alert Active',
                                `Verified ${hazard.detectedObject} on ${hazard.cameraId}; urgent alert broadcast to 3–5 km zone.`
                              )
                            }
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg cursor-pointer"
                          >
                            Verify &amp; Broadcast Alert
                          </button>
                        )}
                        {!isCleared && (
                          <button
                            type="button"
                            onClick={() =>
                              onResolveHazardAlert(
                                hazard.id,
                                'Cleared / False Alarm',
                                `Duty officer cleared ${hazard.cameraId} detection after visual frame inspection.`
                              )
                            }
                            className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
                          >
                            Clear / False Alarm
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                onTriggerHazardAlert(hazardSectorId, hazardObject, hazardSummary, true);
                setHazardSummary('');
              }}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-4 space-y-3"
            >
              <p className="text-xs font-semibold text-slate-900">
                Log &amp; Broadcast New CCTV Weapon / Harmful Object Alert
              </p>
              <div>
                <label
                  htmlFor="police-hazard-sector"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Camera Sector
                </label>
                <select
                  id="police-hazard-sector"
                  value={hazardSectorId}
                  onChange={(e) => setHazardSectorId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                >
                  {CITY_SECTORS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="police-hazard-object"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Detected Harmful Item
                </label>
                <select
                  id="police-hazard-object"
                  value={hazardObject}
                  onChange={(e) => setHazardObject(e.target.value as HazardObjectType)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                >
                  <option value="Firearm / Gun">Firearm / Gun</option>
                  <option value="Bladed / Sharp Weapon">Bladed / Sharp Weapon</option>
                  <option value="Suspicious Harmful Object">Suspicious Harmful Object</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="police-hazard-summary"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Operator Observation Note
                </label>
                <textarea
                  id="police-hazard-summary"
                  rows={2}
                  value={hazardSummary}
                  onChange={(e) => setHazardSummary(e.target.value)}
                  placeholder="Describe visible weapon/object location and movement direction..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
              <button
                type="submit"
                className="w-full px-4 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg cursor-pointer"
              >
                Verify &amp; Alert Nearby Citizens (3–5 km)
              </button>
            </form>
          </div>
        </div>

        {/* Priority Classification Scale (Slide 10) + Evidence Audit Trail */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4">
          {/* Authority-Controlled Priority Classification Matrix */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <p className="text-xs font-medium text-slate-500 mb-1">
                Authority-Controlled Notice Scale
              </p>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Wanted Priority Classification (1–10)
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Rather than publicly ranking people by criminality, police authorities determine and review
                notice priority using documented, legally relevant criteria.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 px-4 whitespace-nowrap">Priority</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Classification</th>
                    <th className="py-2.5 px-4">Criteria &amp; Protocol</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {PRIORITY_TIERS.map((tier) => (
                    <tr key={tier.range} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4 font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {tier.range}
                      </td>
                      <td className={`py-3 px-4 font-semibold whitespace-nowrap ${tier.textColor}`}>
                        {tier.classification}
                      </td>
                      <td className="py-3 px-4 text-slate-600 leading-relaxed">
                        <span className="text-slate-800 font-medium">{tier.criteria}</span>{' '}
                        {tier.responseProtocol}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Interactive Priority Adjustment Tool */}
            <form
              onSubmit={handlePrioritySave}
              className="p-5 bg-slate-50 border-t border-slate-200 space-y-3"
            >
              <p className="text-xs font-semibold text-slate-900">
                Review &amp; Update Notice Priority (Updates Citizen Portal Live)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-5">
                  <label htmlFor="priority-notice-select" className="sr-only">
                    Select Notice
                  </label>
                  <select
                    id="priority-notice-select"
                    value={selectedNoticeId}
                    onChange={(e) => handleSelectNoticeForPriority(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                  >
                    {notices.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.caseReference} — {n.displayName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label htmlFor="priority-score-select" className="sr-only">
                    Priority Score
                  </label>
                  <select
                    id="priority-score-select"
                    value={draftPriority}
                    onChange={(e) => setDraftPriority(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                      <option key={num} value={num}>
                        {num} — {getClassificationForScore(num).classification}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-4">
                  <button
                    type="submit"
                    className="w-full px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    Apply &amp; Log Priority
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="legal-reason-input" className="sr-only">
                  Documented legal criteria
                </label>
                <input
                  id="legal-reason-input"
                  type="text"
                  value={legalReason}
                  onChange={(e) => setLegalReason(e.target.value)}
                  placeholder="Documented legal / operational reason for priority review..."
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                />
              </div>

              {priorityFeedback && (
                <p className="text-xs font-medium text-blue-800">{priorityFeedback}</p>
              )}
            </form>
          </div>

          {/* Evidence Management & Audit Trail */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1">Immutable Governance Log</p>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Evidence &amp; Audit Trail
                </h3>
              </div>
              <ClipboardCheck className="w-5 h-5 text-blue-700 shrink-0" />
            </div>

            <div className="divide-y divide-slate-200 max-h-[460px] overflow-y-auto">
              {auditTrail.map((entry) => (
                <div key={entry.id} className="p-4 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2 text-slate-500 font-mono tabular-nums">
                    <span>{entry.timestamp}</span>
                    <span>{entry.caseReference}</span>
                  </div>
                  <p className="font-semibold text-slate-900">{entry.action}</p>
                  <p className="text-slate-600 leading-relaxed">{entry.decisionNote}</p>
                  <p className="text-slate-500 font-mono">Reviewer: {entry.officerId}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
