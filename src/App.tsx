import { useState } from 'react';
import { CitizenPortalSection } from './components/CitizenPortalSection';
import { GovernanceSection } from './components/GovernanceSection';
import { HeroSection } from './components/HeroSection';
import { LiveCameraDetector } from './components/LiveCameraDetector';
import { Navbar } from './components/Navbar';
import { PoliceConsoleSection } from './components/PoliceConsoleSection';
import {
  AuditTrailEntry,
  CctvHazardAlert,
  CctvLead,
  CITY_SECTORS,
  getClassificationForScore,
  HazardObjectType,
  INITIAL_AUDIT_TRAIL,
  INITIAL_CCTV_HAZARDS,
  INITIAL_CCTV_LEADS,
  INITIAL_WANTED_NOTICES,
  WantedNotice,
} from './data/crimeguardData';

function formatCurrentTimestamp(): string {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[now.getMonth()];
  const year = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year} · ${hh}:${mm} IST`;
}

export default function App() {
  const [activeWorkspace, setActiveWorkspace] = useState<'citizen' | 'police'>('citizen');
  const [notices, setNotices] = useState<WantedNotice[]>(INITIAL_WANTED_NOTICES);
  const [leads, setLeads] = useState<CctvLead[]>(INITIAL_CCTV_LEADS);
  const [hazardAlerts, setHazardAlerts] = useState<CctvHazardAlert[]>(INITIAL_CCTV_HAZARDS);
  const [auditTrail, setAuditTrail] = useState<AuditTrailEntry[]>(INITIAL_AUDIT_TRAIL);

  const handleResolveLead = (
    leadId: string,
    decision: 'Confirmed for Investigation' | 'Dismissed (No Match)',
    note: string
  ) => {
    const targetLead = leads.find((l) => l.id === leadId);
    if (!targetLead) return;

    setLeads((prev) =>
      prev.map((lead) => (lead.id === leadId ? { ...lead, reviewStatus: decision } : lead))
    );

    const newEntry: AuditTrailEntry = {
      id: `aud-${Date.now()}`,
      timestamp: formatCurrentTimestamp(),
      caseReference: targetLead.linkedCaseRef,
      officerId: 'DUTY-INSP-109',
      action: `CCTV Lead ${targetLead.cameraId}: ${decision}`,
      decisionNote: note,
    };

    setAuditTrail((prev) => [newEntry, ...prev]);
  };

  const handleUpdateNoticePriority = (
    noticeId: string,
    newScore: number,
    legalReason: string
  ) => {
    const targetNotice = notices.find((n) => n.id === noticeId);
    if (!targetNotice) return;

    setNotices((prev) =>
      prev.map((notice) =>
        notice.id === noticeId
          ? {
              ...notice,
              priorityScore: newScore,
              lastVerified: '06 Dec 2026',
            }
          : notice
      )
    );

    const tier = getClassificationForScore(newScore);
    const newEntry: AuditTrailEntry = {
      id: `aud-${Date.now()}`,
      timestamp: formatCurrentTimestamp(),
      caseReference: targetNotice.caseReference,
      officerId: 'ACP-OVERSIGHT-04',
      action: `Priority Reclassified to ${newScore}/10 (${tier.classification})`,
      decisionNote: legalReason,
    };

    setAuditTrail((prev) => [newEntry, ...prev]);
  };

  const handleTriggerHazardAlert = (
    sectorId: string,
    detectedObject: HazardObjectType,
    summary: string,
    verifyImmediately: boolean,
    customPriority?: number
  ) => {
    const sector = CITY_SECTORS.find((s) => s.id === sectorId) ?? CITY_SECTORS[0];
    const timestamp = formatCurrentTimestamp();
    const camCode = `CAM-${sector.id.slice(0, 3).toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`;
    const newHazard: CctvHazardAlert = {
      id: `haz-${Date.now()}`,
      cameraId: camCode,
      cameraLocation: `${sector.name} · Primary Concourse`,
      sectorId: sector.id,
      sectorName: sector.name,
      xKm: sector.xKm,
      yKm: sector.yKm,
      detectedObject,
      summary:
        summary.trim() ||
        `CCTV node ${camCode} flagged a ${detectedObject.toLowerCase()} near ${sector.name}.`,
      detectedAt: timestamp,
      verificationStatus: verifyImmediately
        ? 'Human Verified · Urgent Alert Active'
        : 'Pending Officer Confirmation',
      priorityScore: customPriority ?? (detectedObject === 'Firearm / Gun' ? 10 : 9),
      issuingAuthority: sector.stationDesk,
      precautions: [
        `Avoid ${sector.name} primary concourse until police confirm area safety.`,
        'Follow instructions from nearby uniformed personnel.',
        'Call 112 immediately for emergencies.',
      ],
    };

    setHazardAlerts((prev) => [newHazard, ...prev]);

    const newEntry: AuditTrailEntry = {
      id: `aud-${Date.now() + 1}`,
      timestamp,
      caseReference: camCode,
      officerId: verifyImmediately ? 'VISION-AI + DUTY-DESK' : 'CCTV-INGEST-NODE',
      action: verifyImmediately
        ? `Urgent CCTV Hazard Alert Broadcast (${detectedObject})`
        : `CCTV Hazard Flagged for Review (${detectedObject})`,
      decisionNote: newHazard.summary,
    };

    setAuditTrail((prev) => [newEntry, ...prev]);
  };

  const handleResolveHazardAlert = (
    hazardId: string,
    status: 'Human Verified · Urgent Alert Active' | 'Cleared / False Alarm',
    note: string
  ) => {
    const target = hazardAlerts.find((h) => h.id === hazardId);
    if (!target) return;

    setHazardAlerts((prev) =>
      prev.map((h) => (h.id === hazardId ? { ...h, verificationStatus: status } : h))
    );

    const newEntry: AuditTrailEntry = {
      id: `aud-${Date.now()}`,
      timestamp: formatCurrentTimestamp(),
      caseReference: target.cameraId,
      officerId: 'DUTY-INSP-109',
      action: `CCTV Hazard ${target.cameraId}: ${status}`,
      decisionNote: note,
    };

    setAuditTrail((prev) => [newEntry, ...prev]);
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar onJumpToLiveCamera={() => scrollToSection('live-ai')} />

      <main className="flex-1">
        <HeroSection
          onJumpToLiveAI={() => scrollToSection('live-ai')}
          onJumpToMap={() => scrollToSection('citizen-portal')}
        />

        <LiveCameraDetector
          onAiHazardDetected={(sectorId, detectedObject, summary, priorityScore) => {
            handleTriggerHazardAlert(sectorId, detectedObject, summary, true, priorityScore);
          }}
        />

        <CitizenPortalSection
          notices={notices}
          hazardAlerts={hazardAlerts}
          activeWorkspace={activeWorkspace}
          onSwitchWorkspace={setActiveWorkspace}
          onTriggerHazardAlert={handleTriggerHazardAlert}
        />

        <PoliceConsoleSection
          notices={notices}
          leads={leads}
          hazardAlerts={hazardAlerts}
          auditTrail={auditTrail}
          onResolveLead={handleResolveLead}
          onResolveHazardAlert={handleResolveHazardAlert}
          onTriggerHazardAlert={handleTriggerHazardAlert}
          onUpdateNoticePriority={handleUpdateNoticePriority}
        />

        <GovernanceSection />
      </main>
    </div>
  );
}
