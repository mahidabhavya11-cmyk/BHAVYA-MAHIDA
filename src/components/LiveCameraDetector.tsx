import {
  Camera,
  CheckCircle2,
  Loader2,
  Radio,
  ShieldAlert,
  Upload,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  CCTV_TRANSIT_FRAME_URL,
  CITY_SECTORS,
  HazardObjectType,
} from '../data/crimeguardData';

export interface LiveAiScanResult {
  hazardDetected: boolean;
  detectedCategory: string;
  confidencePercent: number;
  priorityScore: number;
  observedDetails: string;
  recommendedAction: string;
  latencyMs: number;
  safeguardNote: string;
}

interface LiveCameraDetectorProps {
  onAiHazardDetected: (
    sectorId: string,
    detectedObject: HazardObjectType,
    summary: string,
    priorityScore: number
  ) => void;
}

function playBuzzerChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(660, ctx.currentTime + 0.14);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.28);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.48);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.48);
  } catch {
    // Audio playback blocked by browser autoplay policy
  }
}

export function LiveCameraDetector({ onAiHazardDetected }: LiveCameraDetectorProps) {
  const [sourceMode, setSourceMode] = useState<'webcam' | 'upload' | 'transit'>('transit');
  const [sectorId, setSectorId] = useState<string>(CITY_SECTORS[0].id);
  const [webcamActive, setWebcamActive] = useState(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [buzzerEnabled, setBuzzerEnabled] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [result, setResult] = useState<LiveAiScanResult | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setWebcamActive(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const startWebcam = async () => {
    setWebcamError(null);
    setScanError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setWebcamActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch {
      setWebcamError('Camera permission denied or no camera detected. Use Upload Image or Transit CCTV Feed.');
      setWebcamActive(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanError(null);
    setResult(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const getFrameBase64 = async (): Promise<{ base64: string; mimeType: string } | null> => {
    if (sourceMode === 'webcam') {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || !webcamActive || video.videoWidth === 0) {
        setScanError('Start the live webcam first so a frame can be captured.');
        return null;
      }
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      return { base64: dataUrl, mimeType: 'image/jpeg' };
    }

    if (sourceMode === 'upload') {
      if (!uploadedPreview) {
        setScanError('Choose a photo or CCTV screenshot to scan.');
        return null;
      }
      const match = uploadedPreview.match(/^data:(image\/\w+);base64,/);
      return { base64: uploadedPreview, mimeType: match?.[1] ?? 'image/jpeg' };
    }

    // Transit CCTV sample image -> fetch & convert to base64
    const imgRes = await fetch(CCTV_TRANSIT_FRAME_URL);
    const blob = await imgRes.blob();
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    return { base64, mimeType: blob.type || 'image/jpeg' };
  };

  const handleAnalyzeFrame = async () => {
    setScanError(null);
    setScanning(true);

    try {
      const frame = await getFrameBase64();
      if (!frame) {
        setScanning(false);
        return;
      }

      const sectorName = CITY_SECTORS.find((s) => s.id === sectorId)?.name ?? 'Central Transit Hub';
      const response = await fetch('/api/analyze-frame', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: frame.base64,
          mimeType: frame.mimeType,
          sectorName,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setScanError(data.error || 'Vision AI analysis failed.');
        setScanning(false);
        return;
      }

      const scanResult = data as LiveAiScanResult;
      setResult(scanResult);

      if (scanResult.hazardDetected) {
        if (buzzerEnabled) {
          playBuzzerChime();
        }
        const mappedCategory: HazardObjectType =
          scanResult.detectedCategory === 'Firearm / Gun' ||
          scanResult.detectedCategory === 'Bladed / Sharp Weapon'
            ? scanResult.detectedCategory
            : 'Suspicious Harmful Object';

        onAiHazardDetected(
          sectorId,
          mappedCategory,
          scanResult.observedDetails,
          scanResult.priorityScore
        );
      }
    } catch (err: unknown) {
      setScanError(err instanceof Error ? err.message : 'Network error analyzing frame.');
    } finally {
      setScanning(false);
    }
  };

  return (
    <section id="live-ai" className="py-12 bg-slate-900 text-white border-b border-slate-800">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-blue-300 mb-1">
              01. Live Edge &amp; Vision AI Engine (Real Inference)
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Live CCTV Weapon &amp; Hazard Scanner
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex p-1 bg-slate-800 rounded-lg border border-slate-700">
              <button
                type="button"
                onClick={() => {
                  setSourceMode('webcam');
                  setScanError(null);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  sourceMode === 'webcam'
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Live Webcam
              </button>
              <button
                type="button"
                onClick={() => {
                  stopWebcam();
                  setSourceMode('upload');
                  setScanError(null);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  sourceMode === 'upload'
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Upload Photo
              </button>
              <button
                type="button"
                onClick={() => {
                  stopWebcam();
                  setSourceMode('transit');
                  setScanError(null);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  sourceMode === 'transit'
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Transit CCTV Feed
              </button>
            </div>

            <button
              type="button"
              onClick={() => setBuzzerEnabled((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-200 cursor-pointer whitespace-nowrap"
            >
              {buzzerEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              {buzzerEnabled ? 'Buzzer: On' : 'Buzzer: Muted'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Camera Viewport */}
          <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between">
            <div className="aspect-video bg-slate-950 relative flex items-center justify-center overflow-hidden">
              {sourceMode === 'webcam' && (
                <>
                  {webcamActive ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="p-6 text-center space-y-3">
                      <Video className="w-10 h-10 text-slate-500 mx-auto" />
                      <p className="text-sm text-slate-300">
                        Start your device camera to scan live scenes with Vision AI.
                      </p>
                      <button
                        type="button"
                        onClick={startWebcam}
                        className="px-4 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-600 text-white rounded-lg cursor-pointer"
                      >
                        Start Camera
                      </button>
                      {webcamError && <p className="text-xs text-red-400 max-w-sm mx-auto">{webcamError}</p>}
                    </div>
                  )}
                </>
              )}

              {sourceMode === 'upload' && (
                <>
                  {uploadedPreview ? (
                    <img
                      src={uploadedPreview}
                      alt="Uploaded camera frame for AI weapon and hazard inspection"
                      className="w-full h-full object-contain bg-slate-950"
                    />
                  ) : (
                    <label className="p-8 text-center space-y-2 cursor-pointer block w-full">
                      <Upload className="w-10 h-10 text-slate-500 mx-auto" />
                      <p className="text-sm font-semibold text-white">
                        Choose a CCTV frame or test image
                      </p>
                      <p className="text-xs text-slate-400">
                        Supports JPG, PNG, or WebP from your laptop or phone
                      </p>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                  )}
                </>
              )}

              {sourceMode === 'transit' && (
                <img
                  src={CCTV_TRANSIT_FRAME_URL}
                  alt="Metro North Concourse authorized transit camera view"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              )}
              <canvas ref={canvasRef} className="hidden" />
            </div>

            {/* Bottom Controls */}
            <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label="Select monitoring sector"
                  value={sectorId}
                  onChange={(e) => setSectorId(e.target.value)}
                  className="px-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                >
                  {CITY_SECTORS.map((s) => (
                    <option key={s.id} value={s.id}>
                      Camera Node: {s.name}
                    </option>
                  ))}
                </select>

                {sourceMode === 'webcam' && webcamActive && (
                  <button
                    type="button"
                    onClick={stopWebcam}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg cursor-pointer"
                  >
                    <VideoOff className="w-3.5 h-3.5" />
                    Stop
                  </button>
                )}

                {sourceMode === 'upload' && uploadedPreview && (
                  <label className="px-3 py-2 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg cursor-pointer">
                    Change File
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              <button
                type="button"
                disabled={scanning}
                onClick={handleAnalyzeFrame}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-600 disabled:opacity-60 rounded-lg cursor-pointer whitespace-nowrap"
              >
                {scanning ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Scanning Frame...
                  </>
                ) : (
                  <>
                    <Camera className="w-4 h-4" />
                    Scan Frame with AI
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right AI Output & Actuator Panel */}
          <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-semibold text-slate-300">
                  AI Inference &amp; ESP32 Actuator Status
                </span>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {result ? `${result.latencyMs} ms` : 'Ready'}
                </span>
              </div>

              {scanError && (
                <div className="p-3.5 bg-red-950/60 border border-red-800 rounded-lg text-xs text-red-200">
                  {scanError}
                </div>
              )}

              {!result ? (
                <div className="py-8 text-center space-y-2 text-slate-400">
                  <Radio className="w-8 h-8 mx-auto text-slate-500" />
                  <p className="text-sm font-medium text-slate-200">
                    Click &ldquo;Scan Frame with AI&rdquo; to test live detection
                  </p>
                  <p className="text-xs max-w-xs mx-auto leading-relaxed">
                    Runs real multimodal Vision AI on the current frame. If a gun or harmful object is
                    seen, it automatically raises an urgent 3–5 km safety alert below.
                  </p>
                </div>
              ) : (
                <div
                  className={`p-4 rounded-xl border space-y-3 ${
                    result.hazardDetected
                      ? 'bg-red-950/50 border-red-700'
                      : 'bg-emerald-950/40 border-emerald-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold">
                      {result.hazardDetected ? (
                        <>
                          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
                          <span className="text-red-200">{result.detectedCategory}</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                          <span className="text-emerald-200">{result.detectedCategory}</span>
                        </>
                      )}
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-200 tabular-nums">
                      {result.confidencePercent}% conf
                    </span>
                  </div>

                  <p className="text-sm text-slate-100 leading-relaxed">{result.observedDetails}</p>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10 text-xs">
                    <div>
                      <p className="text-slate-400">Priority Level</p>
                      <p className="font-mono font-semibold text-white tabular-nums mt-0.5">
                        {result.priorityScore}/10
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">Actuator Output</p>
                      <p
                        className={`font-semibold mt-0.5 ${
                          result.hazardDetected ? 'text-red-300' : 'text-emerald-300'
                        }`}
                      >
                        {result.hazardDetected ? 'Red LED + Buzzer + Alert' : 'Green LED (Nominal)'}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 pt-1">{result.recommendedAction}</p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-800 text-xs text-slate-400 leading-relaxed">
              Safeguard: Vision AI flags visible weapons/hazards only (never public face matching) and
              routes alerts for duty officer verification.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
