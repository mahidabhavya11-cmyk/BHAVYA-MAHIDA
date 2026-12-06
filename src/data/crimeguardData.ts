export type PriorityClassification = 'Routine' | 'Standard' | 'Elevated' | 'High' | 'Urgent';

export interface PriorityTierSpec {
  range: string;
  min: number;
  max: number;
  classification: PriorityClassification;
  criteria: string;
  responseProtocol: string;
  textColor: string;
  bgColor: string;
  borderColor: string;
}

export interface CitySector {
  id: string;
  name: string;
  xKm: number;
  yKm: number;
  stationDesk: string;
  emergencyPhone: string;
}

export interface WantedNotice {
  id: string;
  caseReference: string;
  displayName: string;
  disclosureRestricted: boolean;
  photoUrl: string | null;
  cropBottomCaption?: boolean;
  physicalDescription: string;
  heightCm: string;
  distinguishingFeatures: string;
  wantedStatus: string;
  issuingAuthority: string;
  lastVerified: string;
  expiryDate: string;
  priorityScore: number;
  sectorId: string;
  sectorName: string;
  xKm: number;
  yKm: number;
  precautions: string[];
}

export interface CctvLead {
  id: string;
  cameraId: string;
  cameraLocation: string;
  capturedAt: string;
  frameUrl: string;
  linkedNoticeId: string;
  linkedCaseRef: string;
  linkedName: string;
  referencePhotoUrl: string | null;
  cropBottomCaption?: boolean;
  documentedHeight: string;
  estimatedFrameHeight: string;
  aiObservations: string[];
  biasAuditNote: string;
  reviewStatus: 'Pending Human Review' | 'Confirmed for Investigation' | 'Dismissed (No Match)';
}

export type HazardObjectType =
  | 'Firearm / Gun'
  | 'Bladed / Sharp Weapon'
  | 'Suspicious Harmful Object';

export interface CctvHazardAlert {
  id: string;
  cameraId: string;
  cameraLocation: string;
  sectorId: string;
  sectorName: string;
  xKm: number;
  yKm: number;
  detectedObject: HazardObjectType;
  summary: string;
  detectedAt: string;
  verificationStatus:
    | 'Human Verified · Urgent Alert Active'
    | 'Pending Officer Confirmation'
    | 'Cleared / False Alarm';
  priorityScore: number;
  issuingAuthority: string;
  precautions: string[];
}

export interface AuditTrailEntry {
  id: string;
  timestamp: string;
  caseReference: string;
  officerId: string;
  action: string;
  decisionNote: string;
}

export const HERO_IMAGE_URL = '/src/assets/images/hero_safety_ecosystem_1796563822199.jpg';
export const CCTV_TRANSIT_FRAME_URL = '/src/assets/images/cctv_transit_frame_1796563822110.jpg';

export const PRIORITY_TIERS: PriorityTierSpec[] = [
  {
    range: '1–2',
    min: 1,
    max: 2,
    classification: 'Routine',
    criteria: 'Administrative warrant verification or expired civic compliance notice under standard review.',
    responseProtocol: 'Logged in precinct registry; visible on citizen search without push alerts.',
    textColor: 'text-emerald-800',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
  },
  {
    range: '3–4',
    min: 3,
    max: 4,
    classification: 'Standard',
    criteria: 'Active local warrant with documented case reference and routine beat patrol awareness.',
    responseProtocol: 'Published to district notice board; periodic verification every 14 days.',
    textColor: 'text-slate-800',
    bgColor: 'bg-slate-100',
    borderColor: 'border-slate-200',
  },
  {
    range: '5–6',
    min: 5,
    max: 6,
    classification: 'Elevated',
    criteria: 'Verified regional sightings along public transit corridors or active inter-precinct inquiry.',
    responseProtocol: 'Included in configurable 3–5 km zone digests with commuter precaution guidance.',
    textColor: 'text-sky-800',
    bgColor: 'bg-sky-50',
    borderColor: 'border-sky-200',
  },
  {
    range: '7–8',
    min: 7,
    max: 8,
    classification: 'High',
    criteria: 'Court-authorized notice involving public safety risk; active multi-station coordination.',
    responseProtocol: 'Priority push notification to opted-in citizens within the 3–5 km zone.',
    textColor: 'text-amber-800',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
  },
  {
    range: '9–10',
    min: 9,
    max: 10,
    classification: 'Urgent',
    criteria: 'Immediate public safety alert authorized by Senior Superintendent or Duty Magistrate.',
    responseProtocol: 'Immediate 3–5 km safety alert with direct 112 escalation and station desk routing.',
    textColor: 'text-red-800',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
  },
];

export function getClassificationForScore(score: number): PriorityTierSpec {
  const found = PRIORITY_TIERS.find((tier) => score >= tier.min && score <= tier.max);
  return found ?? PRIORITY_TIERS[1];
}

export const CITY_SECTORS: CitySector[] = [
  {
    id: 'central-transit',
    name: 'Central Transit Hub',
    xKm: 4.8,
    yKm: 4.0,
    stationDesk: 'Central Terminus Police Outpost',
    emergencyPhone: '112 · Ext 401',
  },
  {
    id: 'metro-north',
    name: 'Metro North Concourse',
    xKm: 5.3,
    yKm: 1.8,
    stationDesk: 'Metro North Division Desk',
    emergencyPhone: '112 · Ext 218',
  },
  {
    id: 'market-square',
    name: 'Civic Market Square',
    xKm: 2.3,
    yKm: 4.4,
    stationDesk: 'West Precinct Beat Station',
    emergencyPhone: '112 · Ext 114',
  },
  {
    id: 'university-precinct',
    name: 'University Precinct',
    xKm: 7.4,
    yKm: 2.4,
    stationDesk: 'North-East Campus Safety Desk',
    emergencyPhone: '112 · Ext 309',
  },
  {
    id: 'east-rail',
    name: 'East Rail Junction',
    xKm: 8.1,
    yKm: 5.4,
    stationDesk: 'East Rail GRP Control Room',
    emergencyPhone: '112 · Ext 522',
  },
  {
    id: 'riverfront-gardens',
    name: 'Riverfront Gardens',
    xKm: 3.1,
    yKm: 6.7,
    stationDesk: 'South Riverfront Chowki',
    emergencyPhone: '112 · Ext 605',
  },
];

export const INITIAL_WANTED_NOTICES: WantedNotice[] = [
  {
    id: 'notice-1',
    caseReference: 'CG-MH-2026-0418',
    displayName: 'Vikramaditya Rao',
    disclosureRestricted: false,
    photoUrl: '/src/assets/images/notice_portrait_one_1796563822333.jpg',
    physicalDescription: 'Male, approx. 38 years, medium build, short black hair with light graying at temples, trimmed beard.',
    heightCm: '176 cm (5 ft 9 in)',
    distinguishingFeatures: 'Small linear scar near left eyebrow; last observed wearing a light blue collared shirt.',
    wantedStatus: 'Active Warrant — Public Advisory Authorized',
    issuingAuthority: 'Metropolitan Crime Branch · Zone IV',
    lastVerified: '04 Dec 2026',
    expiryDate: '18 Jan 2027',
    priorityScore: 9,
    sectorId: 'central-transit',
    sectorName: 'Central Transit Hub',
    xKm: 4.8,
    yKm: 4.0,
    precautions: [
      'Do not approach or attempt to detain the individual independently.',
      'Report verified sightings immediately via 112 or the Central Terminus Outpost desk.',
      'Use well-lit main concourse exits when commuting after 20:00.',
    ],
  },
  {
    id: 'notice-2',
    caseReference: 'CG-KA-2026-0392',
    displayName: 'Rohan Kulkarni',
    disclosureRestricted: false,
    photoUrl: '/src/assets/images/notice_portrait_two_1796563822450.jpg',
    cropBottomCaption: true,
    physicalDescription: 'Male, approx. 29 years, lean build, thick dark hair, full short beard.',
    heightCm: '172 cm (5 ft 8 in)',
    distinguishingFeatures: 'Silver bangle on right wrist; frequently carries a dark canvas backpack.',
    wantedStatus: 'Active Warrant — Transit Alert',
    issuingAuthority: 'City North Division Police',
    lastVerified: '05 Dec 2026',
    expiryDate: '12 Feb 2027',
    priorityScore: 7,
    sectorId: 'metro-north',
    sectorName: 'Metro North Concourse',
    xKm: 5.3,
    yKm: 1.8,
    precautions: [
      'Maintain normal vigilance around Metro North ticketing gates.',
      'Share exact platform number and timestamp if reporting a sighting to station staff.',
    ],
  },
  {
    id: 'notice-3',
    caseReference: 'CG-DL-2026-0511',
    displayName: 'Meera Nair',
    disclosureRestricted: false,
    photoUrl: '/src/assets/images/notice_portrait_three_1796563823925.jpg',
    physicalDescription: 'Female, approx. 34 years, medium build, dark hair tied back, small stud on left nostril.',
    heightCm: '163 cm (5 ft 4 in)',
    distinguishingFeatures: 'Small gold hoop earrings; routinely seen in navy or muted dark cotton attire.',
    wantedStatus: 'Proclaimed Notice — Financial & Identity Fraud Inquiry',
    issuingAuthority: 'Economic Offences Wing · West Precinct',
    lastVerified: '03 Dec 2026',
    expiryDate: '25 Jan 2027',
    priorityScore: 6,
    sectorId: 'market-square',
    sectorName: 'Civic Market Square',
    xKm: 2.3,
    yKm: 4.4,
    precautions: [
      'Verify official credentials before sharing commercial documents at Civic Market kiosks.',
      'Forward any relevant information directly to the West Precinct Beat Station.',
    ],
  },
  {
    id: 'notice-4',
    caseReference: 'CG-GJ-2026-0284',
    displayName: 'Restricted Disclosure Notice #409-B',
    disclosureRestricted: true,
    photoUrl: null,
    physicalDescription: 'Male, approx. 42 years, heavy build, clean-shaven; photograph withheld under judicial privacy order.',
    heightCm: '180 cm (5 ft 11 in)',
    distinguishingFeatures: 'Slight limp on right leg; public photograph withheld pending magistrate authorization.',
    wantedStatus: 'Active Inquiry — Limited Public Disclosure',
    issuingAuthority: 'East Rail Government Railway Police',
    lastVerified: '02 Dec 2026',
    expiryDate: '10 Jan 2027',
    priorityScore: 4,
    sectorId: 'east-rail',
    sectorName: 'East Rail Junction',
    xKm: 8.1,
    yKm: 5.4,
    precautions: [
      'Standard commuter awareness along East Rail platform overbridges.',
      'Contact East Rail GRP Control Room for any suspicious unattended baggage.',
    ],
  },
  {
    id: 'notice-5',
    caseReference: 'CG-MH-2026-0197',
    displayName: 'Suresh Patel',
    disclosureRestricted: true,
    photoUrl: null,
    physicalDescription: 'Male, approx. 46 years, medium build, wears rectangular prescription spectacles.',
    heightCm: '168 cm (5 ft 6 in)',
    distinguishingFeatures: 'Routinely wears light gray trousers; portrait archived for authorized patrol verification only.',
    wantedStatus: 'Routine Warrant Verification',
    issuingAuthority: 'South Riverfront Police Station',
    lastVerified: '01 Dec 2026',
    expiryDate: '30 Dec 2026',
    priorityScore: 2,
    sectorId: 'riverfront-gardens',
    sectorName: 'Riverfront Gardens',
    xKm: 3.1,
    yKm: 6.7,
    precautions: [
      'Routine administrative notice; no active public alert issued.',
    ],
  },
];

export const INITIAL_CCTV_LEADS: CctvLead[] = [
  {
    id: 'lead-101',
    cameraId: 'CAM-MTR-04',
    cameraLocation: 'Metro North Concourse · East Ticketing Corridor',
    capturedAt: '06 Dec 2026 · 11:34 IST',
    frameUrl: CCTV_TRANSIT_FRAME_URL,
    linkedNoticeId: 'notice-2',
    linkedCaseRef: 'CG-KA-2026-0392',
    linkedName: 'Rohan Kulkarni',
    referencePhotoUrl: '/src/assets/images/notice_portrait_two_1796563822450.jpg',
    cropBottomCaption: true,
    documentedHeight: '172 cm',
    estimatedFrameHeight: '171–174 cm (calibrated pillar scale)',
    aiObservations: [
      'Clothing & silhouette correlation: Dark jacket and backpack gait match documented profile.',
      'Height calibration against Gate M1 stanchion falls within ±2 cm tolerance.',
      'Facial angle partial (32 deg oblique); biometric confidence insufficient for standalone ID.',
    ],
    biasAuditNote: 'Model v2.4 passed Q4 demographic parity check (False Match Rate < 0.08% across South Asian cohorts). Mandatory human verification required.',
    reviewStatus: 'Pending Human Review',
  },
  {
    id: 'lead-102',
    cameraId: 'CAM-CTH-11',
    cameraLocation: 'Central Transit Hub · Platform 2 North Escalator',
    capturedAt: '06 Dec 2026 · 09:18 IST',
    frameUrl: HERO_IMAGE_URL,
    linkedNoticeId: 'notice-1',
    linkedCaseRef: 'CG-MH-2026-0418',
    linkedName: 'Vikramaditya Rao',
    referencePhotoUrl: '/src/assets/images/notice_portrait_one_1796563822333.jpg',
    documentedHeight: '176 cm',
    estimatedFrameHeight: '175–178 cm (reference curb height)',
    aiObservations: [
      'Physical stature and stride cadence align with authorized Zone IV dossier.',
      'Light blue collared shirt observed near transit plaza kiosk at 09:18 IST.',
      'Subject turned away from camera axis; requires duty officer frame-by-frame corroboration.',
    ],
    biasAuditNote: 'Lighting glare compensation active. Human investigator must cross-check adjacent gate camera CAM-CTH-12 before escalation.',
    reviewStatus: 'Pending Human Review',
  },
];

export const INITIAL_CCTV_HAZARDS: CctvHazardAlert[] = [
  {
    id: 'haz-201',
    cameraId: 'CAM-CTH-03',
    cameraLocation: 'Central Transit Hub · West Plaza Entry',
    sectorId: 'central-transit',
    sectorName: 'Central Transit Hub',
    xKm: 4.8,
    yKm: 4.0,
    detectedObject: 'Firearm / Gun',
    summary:
      'Authorized transit CCTV flagged an individual carrying a suspected firearm near West Plaza Entry; verified by Duty Control Room.',
    detectedAt: '06 Dec 2026 · 11:42 IST',
    verificationStatus: 'Human Verified · Urgent Alert Active',
    priorityScore: 10,
    issuingAuthority: 'Central Terminus Police Control · Zone IV',
    precautions: [
      'Avoid Central Transit Hub West Plaza Entry until police issue an all-clear.',
      'Follow uniformed transit officer directions and use East Concourse exits.',
      'Dial 112 immediately for emergency assistance or to report movement.',
    ],
  },
  {
    id: 'haz-202',
    cameraId: 'CAM-MTR-09',
    cameraLocation: 'Metro North Concourse · Gate B Corridor',
    sectorId: 'metro-north',
    sectorName: 'Metro North Concourse',
    xKm: 5.3,
    yKm: 1.8,
    detectedObject: 'Bladed / Sharp Weapon',
    summary:
      'Overhead concourse camera flagged a potential bladed object carried in open hand; awaiting station duty officer confirmation.',
    detectedAt: '06 Dec 2026 · 11:46 IST',
    verificationStatus: 'Pending Officer Confirmation',
    priorityScore: 8,
    issuingAuthority: 'Metro North Division Desk',
    precautions: [
      'Maintain awareness around Gate B ticketing corridor.',
      'Report any disturbance directly to station security or dial 112.',
    ],
  },
];

export const INITIAL_AUDIT_TRAIL: AuditTrailEntry[] = [
  {
    id: 'aud-01',
    timestamp: '06 Dec 2026 · 10:05 IST',
    caseReference: 'CG-MH-2026-0418',
    officerId: 'INSP-4418 (Zone IV)',
    action: 'Notice Verified & Expiry Extended',
    decisionNote: 'Confirmed active magistrate warrant; set Priority 9 (Urgent) for Central Transit Hub 3–5 km radius.',
  },
  {
    id: 'aud-02',
    timestamp: '05 Dec 2026 · 18:42 IST',
    caseReference: 'CG-KA-2026-0392',
    officerId: 'SI-2094 (Metro North)',
    action: 'CCTV Clip Linked to Dossier',
    decisionNote: 'Authorized clip request approved under Section 91 CrPC / BNSS digital evidence protocol.',
  },
];

export const RESPONSIBLE_AI_SAFEGUARDS = [
  {
    index: '01',
    title: 'No Public Facial Recognition Search',
    detail: 'Citizens never have access to facial recognition uploads or biometric lookup tools. Public interfaces display only police-authorized notices.',
  },
  {
    index: '02',
    title: 'No Automated Identification-Based Enforcement',
    detail: 'AI models never trigger automated warrants, fines, or field dispatches. Every investigative lead remains advisory until cleared by an authorized officer.',
  },
  {
    index: '03',
    title: 'Mandatory Human Review of Potential Matches',
    detail: 'Investigators compare authorized reference photographs, documented physical descriptions, and calibrated camera frames with logged written rationale.',
  },
  {
    index: '04',
    title: 'Continuous Testing for Accuracy & Demographic Bias',
    detail: 'Independent validation audits measure error rates across age, gender, lighting conditions, and regional demographics prior to deployment.',
  },
  {
    index: '05',
    title: 'Strict Biometric Retention & Access Controls',
    detail: 'Role-based authentication, encrypted storage, immutable access trails, and scheduled purging upon warrant expiry or case closure.',
  },
];

export const ARCHITECTURE_LAYERS = [
  {
    id: 'citizen-app',
    layer: 'Citizen Mobile Application',
    stack: 'Flutter · Android & iOS',
    purpose: 'Delivers verified wanted-person notices, configurable 3–5 km safety alerts, precaution checklists, and one-tap emergency contacts.',
    securityBoundary: 'Read-only access to publicly authorized notice data; approximate area matching happens with user-controlled location permissions.',
  },
  {
    id: 'api-backend',
    layer: 'Secure API & Access Controls',
    stack: 'Python FastAPI · RBAC & Audit Middleware',
    purpose: 'Enforces strict separation between citizen endpoints and police investigation routes with token authentication and request signing.',
    securityBoundary: 'Zero public exposure of biometric vectors or raw CCTV streams; every officer action generates an immutable audit record.',
  },
  {
    id: 'verified-data',
    layer: 'Verified Data & Notifications',
    stack: 'PostgreSQL · Firebase Cloud Messaging',
    purpose: 'Stores court-authorized notices, verification timestamps, expiry dates, and dispatches geo-scoped 3–5 km safety notifications.',
    securityBoundary: 'Automated notice expiry enforcement removes outdated records from citizen feeds on schedule.',
  },
  {
    id: 'police-dashboard',
    layer: 'Police Investigation Dashboard & CCTV',
    stack: 'React · Authorized CCTV Network Integrations',
    purpose: 'Enables authorized investigators to review participating CCTV clips, verify AI-assisted leads, and manage priority classifications.',
    securityBoundary: 'Operates exclusively inside verified police precincts with dual-custody evidence export logs.',
  },
];

export const DPDP_PILLARS = [
  {
    title: 'India DPDP Act Alignment',
    summary: 'Built around purpose limitation, explicit citizen location consent for safety alerts, and verifiable notice lifecycles.',
  },
  {
    title: 'Lawful Police Authorization',
    summary: 'Every published notice and CCTV clip ingestion requires an active case reference, issuing authority ID, and statutory basis.',
  },
  {
    title: 'Privacy-by-Design & Data Minimization',
    summary: 'Restricted-disclosure warrants suppress sensitive photographs and names from public feeds while retaining verified patrol records.',
  },
  {
    title: 'Human Oversight, Correction & Appeal',
    summary: 'Citizens and legal representatives can submit formal correction or takedown appeals directly to the supervising oversight board.',
  },
];
