import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { HERO_IMAGE_URL } from '../data/crimeguardData';

interface HeroSectionProps {
  onJumpToLiveAI: () => void;
  onJumpToMap: () => void;
}

const KEY_METRICS = [
  { value: 'Live AI', label: 'Gemini Vision Triage', detail: 'Real-time firearm & hazard detection' },
  { value: '3–5 km', label: 'Geo-Scoped Alerts', detail: 'Instant citizen safety warnings' },
  { value: '₹2,150', label: 'Prototype BOM', detail: 'ESP32-CAM + buzzer under ₹5,000 cap' },
  { value: '100%', label: 'Human Sign-Off', detail: 'Zero automated enforcement' },
];

export function HeroSection({ onJumpToLiveAI, onJumpToMap }: HeroSectionProps) {
  const [heroImgError, setHeroImgError] = useState(false);

  return (
    <section id="overview" className="bg-white border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-12 lg:pt-12 lg:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div>
              <p className="text-xs font-medium text-slate-500 mb-3">
                IIT Bombay Techfest SparkX · CityMind Track · Nishad Shukla &amp; Bhavya Mahida (Class 9th B)
              </p>

              <h1
                className="font-display font-bold tracking-tight text-slate-900 leading-[1.08] mb-4"
                style={{ fontSize: 'clamp(2.15rem, 3.8vw, 3.25rem)', textWrap: 'balance' }}
              >
                Real-time AI civic safety &amp; alert network.
              </h1>

              <p className="text-base text-slate-600 leading-relaxed max-w-[56ch]">
                Detects firearms or harmful objects on authorized CCTV using real Vision AI, triggers
                local ESP32 buzzer/LED alerts, and warns citizens within 3–5 km—with mandatory police
                human verification.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onJumpToLiveAI}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Test Live AI Camera
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onJumpToMap}
                className="inline-flex items-center gap-2 py-2.5 text-sm font-semibold text-slate-700 hover:text-slate-900 border-b border-slate-300 hover:border-slate-900 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore 3–5 km Alert Map
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="relative w-full min-h-[260px] lg:h-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              {!heroImgError ? (
                <img
                  src={HERO_IMAGE_URL}
                  alt="Civic urban transit plaza and public safety coordination center"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-slate-100 text-slate-600">
                  <ShieldCheck className="w-10 h-10 text-blue-700 mb-2" />
                  <p className="font-display font-semibold text-slate-900">Crimeguard AI</p>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-5">
                <p className="text-xs font-mono text-slate-200">
                  ESP32-CAM · GEMINI VISION AI · 3–5 KM CIVIC ALERT
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-7 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-5">
          {KEY_METRICS.map((item) => (
            <div key={item.label} className="space-y-0.5">
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">{item.value}</p>
              <p className="text-sm font-semibold text-slate-800">{item.label}</p>
              <p className="text-xs text-slate-500">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
