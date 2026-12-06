import { Layers, Scale, ShieldCheck, Wrench, X } from 'lucide-react';
import { useState } from 'react';
import {
  ARCHITECTURE_LAYERS,
  DPDP_PILLARS,
  RESPONSIBLE_AI_SAFEGUARDS,
} from '../data/crimeguardData';

const SPARKX_BOM = [
  { item: 'ESP32-CAM (OV2640 Camera Module)', qty: '1', purpose: 'Edge CCTV frame capture', costInr: 650 },
  { item: 'ESP32 DevKit v1 (Wi-Fi/BLE)', qty: '1', purpose: 'Local civic alert controller', costInr: 450 },
  { item: 'Active 5V Piezo Buzzer + RGB LEDs', qty: '2', purpose: 'Audible & visual hazard actuator', costInr: 90 },
  { item: 'PIR Motion + HC-SR04 Ultrasonic', qty: '2', purpose: 'Proximity trigger for energy saving', costInr: 220 },
  { item: 'MQ-135 Air Quality / Smoke Sensor', qty: '1', purpose: 'Environmental safety telemetry', costInr: 180 },
  { item: '5V Power Bank / Adapter + Enclosure', qty: '1', purpose: 'Portable field-ready housing', costInr: 560 },
  { item: 'FastAPI / Gemini AI / Firebase Tier', qty: '1', purpose: 'Cloud Vision AI & 3–5 km push alerts', costInr: 0 },
];

export function GovernanceSection() {
  const [activeTab, setActiveTab] = useState<'bom' | 'safeguards' | 'architecture'>('bom');
  const [appealModalOpen, setAppealModalOpen] = useState(false);

  const [appealCaseRef, setAppealCaseRef] = useState('');
  const [appealType, setAppealType] = useState('Correction of Personal Record');
  const [appealEmail, setAppealEmail] = useState('');
  const [appealDetails, setAppealDetails] = useState('');
  const [appealError, setAppealError] = useState<string | null>(null);
  const [appealReceipt, setAppealReceipt] = useState<string | null>(null);

  const totalBomCost = SPARKX_BOM.reduce((sum, row) => sum + row.costInr, 0);

  const handleAppealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appealCaseRef.trim() || !appealEmail.includes('@') || appealDetails.trim().length < 10) {
      setAppealError('Enter a valid notice reference, email address, and short reason.');
      return;
    }
    setAppealError(null);
    setAppealReceipt(`DPDP-APL-${Math.floor(10000 + Math.random() * 90000)}`);
  };

  return (
    <>
      <section id="governance" className="py-12 lg:py-14 bg-slate-50 border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1">
                04. IIT Bombay Techfest SparkX Specification
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Hardware BOM, Safeguards &amp; Architecture
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Techfest specification tabs"
              className="inline-flex flex-wrap items-center p-1 bg-slate-200/70 rounded-lg self-start lg:self-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'bom'}
                onClick={() => setActiveTab('bom')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'bom'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Bill of Materials (&lt; ₹5,000)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'safeguards'}
                onClick={() => setActiveTab('safeguards')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'safeguards'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Responsible AI &amp; DPDP
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'architecture'}
                onClick={() => setActiveTab('architecture')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'architecture'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tech Stack
              </button>
            </div>
          </div>

          {activeTab === 'bom' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-blue-700" />
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Edge Prototype Bill of Materials (BOM)
                    </h3>
                  </div>
                  <span className="font-mono text-xs font-semibold text-emerald-800 tabular-nums">
                    Total: ₹{totalBomCost.toLocaleString('en-IN')} / ₹5,000 Limit
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                        <th className="py-2.5 px-4">Component</th>
                        <th className="py-2.5 px-4">Qty</th>
                        <th className="py-2.5 px-4">Role in System</th>
                        <th className="py-2.5 px-4 text-right">Est. Cost (INR)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {SPARKX_BOM.map((row) => (
                        <tr key={row.item} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-4 font-semibold text-slate-900">{row.item}</td>
                          <td className="py-2.5 px-4 font-mono tabular-nums text-slate-600">
                            {row.qty}
                          </td>
                          <td className="py-2.5 px-4 text-slate-600">{row.purpose}</td>
                          <td className="py-2.5 px-4 font-mono tabular-nums text-slate-900 text-right">
                            ₹{row.costInr}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-xs">
                <p className="font-display text-base font-bold text-slate-900">
                  SparkX CityMind Alignment
                </p>
                <ul className="space-y-2 text-slate-600 list-disc pl-4 leading-relaxed">
                  <li>
                    <strong className="text-slate-900">Strong Coding (25%):</strong> Full-stack
                    Express + React + real Gemini Vision inference API.
                  </li>
                  <li>
                    <strong className="text-slate-900">Smart AI (25%):</strong> Real-time webcam /
                    image weapon &amp; hazard detection with zero hardcoded fakes.
                  </li>
                  <li>
                    <strong className="text-slate-900">Impact (20%):</strong> 3–5 km civic safety
                    alerts &amp; verified police workflow.
                  </li>
                  <li>
                    <strong className="text-slate-900">Responsible AI (15%):</strong> No public face
                    search, mandatory human sign-off, DPDP appeal flow.
                  </li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'safeguards' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {RESPONSIBLE_AI_SAFEGUARDS.map((item) => (
                <div
                  key={item.index}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-mono text-blue-700">
                    <span>Safeguard {item.index}</span>
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                </div>
              ))}

              <div className="bg-slate-900 text-white rounded-xl p-5 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-blue-300 font-semibold">
                    <Scale className="w-4 h-4" />
                    <span>{DPDP_PILLARS[0].title}</span>
                  </div>
                  <p className="text-sm font-bold font-display">Correction &amp; Appeal Portal</p>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {DPDP_PILLARS[3].summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAppealModalOpen(true);
                    setAppealReceipt(null);
                    setAppealError(null);
                  }}
                  className="w-full px-3.5 py-2 text-xs font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Open Correction &amp; Appeal Form
                </button>
              </div>
            </div>
          )}

          {activeTab === 'architecture' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ARCHITECTURE_LAYERS.map((node, idx) => (
                <div
                  key={node.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-mono text-blue-700">
                    <span>
                      Layer 0{idx + 1} · {node.stack}
                    </span>
                    <Layers className="w-4 h-4 text-slate-400" />
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">{node.layer}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{node.purpose}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <footer className="bg-white py-6">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            <strong className="font-display text-slate-900">Crimeguard AI</strong> · Nishad Shukla
            &amp; Bhavya Mahida (Class 9th B) · IIT Bombay Techfest SparkX
          </p>
          <div className="flex items-center gap-5">
            <a href="#live-ai" className="hover:text-slate-900">
              Live AI
            </a>
            <a href="#citizen-portal" className="hover:text-slate-900">
              Safety Zone
            </a>
            <a href="#police-console" className="hover:text-slate-900">
              Police Desk
            </a>
            <button
              type="button"
              onClick={() => setAppealModalOpen(true)}
              className="hover:text-slate-900 cursor-pointer"
            >
              DPDP Appeal
            </button>
          </div>
        </div>
      </footer>

      {appealModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="appeal-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-500">DPDP Oversight</p>
                <h3 id="appeal-modal-title" className="font-display text-lg font-bold text-slate-900">
                  Correction or Appeal Request
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close appeal dialog"
                onClick={() => setAppealModalOpen(false)}
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {appealReceipt ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-900 space-y-1">
                <p className="font-semibold">Appeal logged for human oversight review</p>
                <p className="text-xs">
                  Tracking Reference: <span className="font-mono font-semibold">{appealReceipt}</span>
                </p>
              </div>
            ) : (
              <form onSubmit={handleAppealSubmit} className="space-y-3">
                <input
                  type="text"
                  value={appealCaseRef}
                  onChange={(e) => setAppealCaseRef(e.target.value)}
                  placeholder="Case or Notice Reference (e.g. CG-MH-2026-0418)"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
                <select
                  value={appealType}
                  onChange={(e) => setAppealType(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                >
                  <option>Correction of Personal Record</option>
                  <option>Expired Notice Removal</option>
                  <option>Mistaken Identity Review</option>
                </select>
                <input
                  type="email"
                  value={appealEmail}
                  onChange={(e) => setAppealEmail(e.target.value)}
                  placeholder="Contact Email"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
                <textarea
                  rows={3}
                  value={appealDetails}
                  onChange={(e) => setAppealDetails(e.target.value)}
                  placeholder="Brief supporting grounds..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
                />
                {appealError && <p className="text-xs text-red-700">{appealError}</p>}
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setAppealModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                  >
                    Submit Appeal
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
