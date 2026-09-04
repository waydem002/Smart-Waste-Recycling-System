// src/App.jsx
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Wifi,
  WifiOff,
  Languages,
  MapPin,
  Video,
  VideoOff,
  Mic,
  MessageSquare,
  X,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import socket from "./services/socket";
import AuroraBackground from "./components/AuroraBackground";
import GlassPanel from "./components/GlassPanel";
import ScannerHUD from "./components/ScannerHUD";
import SmartBin from "./components/SmartBin";
import RAGChatCard from "./components/RAGChatCard";
import DetectionBox from "./components/DetectionBox";
import NeuralActivity from "./components/NeuralActivity";
import ObjectVisualizer from "./components/ObjectVisualizer";
import GarbageTruckAnimation from "./components/GarbageTruckAnimation";
import VoiceAssistant from "./components/VoiceAssistant";
import { DEFAULT_LOCATION, GERMAN_STATES, MUNICIPALITIES } from "./data/locations";

const BINS = ["Brown", "Blue", "Yellow", "Black"];

const FRAME_HEIGHT_CLASS = "h-[360px]";
const ANALYSIS_HEIGHT_CLASS = "h-[1033px]";

/* ─── Floating Widget Tab Types ──────────────────────────────────────── */
const TABS = [
  { id: "voice", label: "Voice", Icon: Mic },
  { id: "chat",  label: "Chat",  Icon: MessageSquare },
];

/* ─── Orb pulse rings ─────────────────────────────────────────────────── */
function OrbRings({ active }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="absolute rounded-full border border-emerald-400/30"
          style={{ width: 56 + i * 22, height: 56 + i * 22 }}
          animate={
            active
              ? { scale: [1, 1.18, 1], opacity: [0.35, 0, 0.35] }
              : { scale: 1, opacity: 0.12 }
          }
          transition={
            active
              ? { duration: 1.8, repeat: Infinity, delay: i * 0.4, ease: "easeInOut" }
              : { duration: 0.4 }
          }
        />
      ))}
    </div>
  );
}

/* ─── Launcher button ─────────────────────────────────────────────────── */
function LauncherButton({ open, hasAdvice, onClick }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className="relative flex items-center justify-center w-14 h-14 rounded-full
                 bg-gradient-to-br from-emerald-500/25 to-cyan-500/15
                 border border-emerald-400/50
                 shadow-[0_0_28px_rgba(16,185,129,0.55),0_8px_32px_rgba(0,0,0,0.7)]
                 backdrop-blur-xl overflow-visible"
      whileHover={{ scale: 1.07 }}
      whileTap={{ scale: 0.93 }}
    >
      {/* outer pulse when advice is ready */}
      {hasAdvice && !open && (
        <motion.span
          className="absolute inset-0 rounded-full border border-emerald-300/60"
          animate={{ scale: [1, 1.5], opacity: [0.6, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
        />
      )}

      <AnimatePresence mode="wait">
        {open ? (
          <motion.span
            key="close"
            initial={{ rotate: -45, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 45, opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <X size={20} className="text-emerald-100" />
          </motion.span>
        ) : (
          <motion.span
            key="open"
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="flex items-center justify-center"
          >
            <Sparkles size={20} className="text-emerald-300" />
          </motion.span>
        )}
      </AnimatePresence>

      {/* notification dot */}
      {hasAdvice && (
        <span className="absolute top-0.5 right-0.5 h-2.5 w-2.5 rounded-full
                         bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.9)]
                         border border-slate-950" />
      )}
    </motion.button>
  );
}

/* ─── Panel header ────────────────────────────────────────────────────── */
function PanelHeader({ activeTab, onTabChange, onClose, item }) {
  return (
    <div className="flex-none px-4 pt-4 pb-0 select-none">
      {/* top row: avatar + title + close */}
      <div className="flex items-center gap-3 mb-4">
        {/* AI orb avatar */}
        <div className="relative w-9 h-9 flex-none">
          <OrbRings active />
          <div className="relative z-10 w-9 h-9 rounded-full flex items-center justify-center
                          bg-gradient-to-br from-emerald-500/30 to-cyan-600/20
                          border border-emerald-400/60
                          shadow-[0_0_16px_rgba(16,185,129,0.5)]">
            <Sparkles size={15} className="text-emerald-300" />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold tracking-tight text-white leading-none">
            Abfall<span className="text-emerald-400">AI</span>
          </p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <p className="text-[10px] font-mono text-emerald-300/80 uppercase tracking-[0.18em]">
              {item ? `Analysing · ${item}` : "Ready"}
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-7 h-7 rounded-full flex items-center justify-center
                     text-slate-400 hover:text-white hover:bg-white/10
                     transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      {/* tab bar */}
      <div className="relative flex rounded-xl overflow-hidden
                      bg-slate-900/80 border border-white/[0.07] p-0.5 gap-0.5">
        {TABS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className="relative flex-1 flex items-center justify-center gap-1.5
                         py-1.5 rounded-[10px] text-[11px] font-semibold
                         tracking-[0.12em] uppercase transition-colors duration-150"
            >
              {active && (
                <motion.span
                  layoutId="tab-bg"
                  className="absolute inset-0 rounded-[10px]
                             bg-gradient-to-r from-emerald-500/20 to-cyan-500/10
                             border border-emerald-400/30
                             shadow-[0_0_12px_rgba(16,185,129,0.2)]"
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                />
              )}
              <Icon
                size={13}
                className={`relative z-10 transition-colors
                  ${active ? "text-emerald-300" : "text-slate-500"}`}
              />
              <span
                className={`relative z-10 transition-colors
                  ${active ? "text-emerald-100" : "text-slate-500"}`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>

      {/* subtle divider */}
      <div className="mt-3 h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
    </div>
  );
}

/* ─── Main App ────────────────────────────────────────────────────────── */
export default function App() {
  const [advice, setAdvice]       = useState(null);
  const [cameraOn, setCameraOn]   = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [chatOpen, setChatOpen]   = useState(false);
  const [chatTab, setChatTab]     = useState("voice"); // "voice" | "chat"
  const [language, setLanguage]   = useState("en");
  const [location, setLocation]   = useState(DEFAULT_LOCATION);

  const videoRef  = useRef(null);
  const streamRef = useRef(null);
  const canvasRef = useRef(null);
  const loopRef   = useRef(null);

  const isConnectedRef = useRef(isConnected);
  const cameraOnRef    = useRef(cameraOn);

  useEffect(() => { isConnectedRef.current = isConnected; }, [isConnected]);
  useEffect(() => { cameraOnRef.current    = cameraOn;    }, [cameraOn]);

  const startCamera = useCallback(async () => {
    try {
      if (streamRef.current) return;
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      if (!cameraOnRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch (err) {
      console.error("Camera error:", err);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (loopRef.current) { clearInterval(loopRef.current); loopRef.current = null; }
    const video = videoRef.current;
    if (video) {
      video.pause();
      const s = video.srcObject;
      if (s) s.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
      video.removeAttribute("src");
      video.load();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    const handleConnect    = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);
    const handleAdvice     = (data) => {
      if (data?.response) {
        setAdvice(data);
        stopCamera();
        setCameraOn(false);
      } else {
        setAdvice((prev) =>
          prev && prev.item === data.item
            ? { ...data, response: prev.response }
            : data
        );
      }
    };
    socket.on("connect",    handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("new_advice", handleAdvice);
    return () => {
      socket.off("connect",    handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("new_advice", handleAdvice);
    };
  }, [stopCamera]);

  useEffect(() => {
    if (cameraOn) startCamera();
    else          stopCamera();
    return () => stopCamera();
  }, [cameraOn, startCamera, stopCamera]);

  const sendFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video || !cameraOnRef.current || !isConnectedRef.current || video.readyState < 2) return;
    
    // 🧠 SAFETY BRAKE: If the user is currently speaking or the TTS is reading out a response, 
    // stop sending frames completely to give 100% thread priority to the Voice Engine.
    if (window.speechSynthesis && window.speechSynthesis.speaking) return;

    if (!canvasRef.current) canvasRef.current = document.createElement("canvas");
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext("2d");
    if (!ctx) return;
    
    // Scale down canvas dimensions slightly to maximize YOLO-World speed
    canvas.width  = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // ⚡ OPTIMIZATION: Lower quality from 0.95 to 0.55. 
    // This reduces data payloads drastically, cutting out lag while keeping YOLO accurate!
    socket.emit("frame", {
      image: canvas.toDataURL("image/jpeg", 0.55),
      language,
      location,
    });
  }, [language, location]);

  useEffect(() => {
    if (loopRef.current) clearInterval(loopRef.current);
    
    // ⏱️ 800ms is perfect for your presentation. Keeps the loop responsive but stable.
    if (cameraOn && isConnected) loopRef.current = setInterval(sendFrame, 800);
    return () => { if (loopRef.current) clearInterval(loopRef.current); };
  }, [cameraOn, isConnected, sendFrame]);

  const binType = useMemo(() => advice?.bin || null, [advice]);

  return (
    <div className="min-h-screen bg-[#020617] text-white relative overflow-x-hidden antialiased pb-6">
      <AuroraBackground />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(45,212,191,0.07),_transparent_55%),radial-gradient(circle_at_bottom,_rgba(59,130,246,0.08),_transparent_55%)] mix-blend-screen" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] [background-size:80px_80px]" />

      {/* ── HEADER ─────────────────────────────────────────────────────── */}
      <header className="relative z-20 border-b border-white/10 bg-black/55 backdrop-blur-2xl shadow-[0_18px_50px_rgba(0,0,0,0.9)]">
        <div className="min-h-[72px] px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <motion.div
              animate={{ y: [0, -1, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="relative h-10 w-10 rounded-2xl border border-emerald-400/40 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/60 shadow-[0_0_25px_rgba(16,185,129,0.55)] flex items-center justify-center overflow-hidden"
            >
              <div className="absolute inset-1 rounded-2xl border border-emerald-400/50" />
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="relative z-10">
                <rect x="6" y="7" width="12" height="11" rx="2" fill="#059669" />
                <path d="M6 7H18"  stroke="#bbf7d0" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M10 5H14" stroke="#bbf7d0" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </motion.div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight bg-gradient-to-r from-emerald-300 via-cyan-200 to-emerald-400 bg-clip-text text-transparent">
                  Abfalltrennen
                </h1>
                <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-emerald-300/70">
                </span>
              </div>
              <p className="text-[10px] tracking-[0.32em] uppercase text-slate-400 mt-0.5">
                Smart Recycling Intelligence
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end flex-wrap gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 rounded-2xl bg-slate-950/80 border border-white/15 px-2.5 py-1.5 shadow-[0_0_18px_rgba(15,23,42,0.9)]">
              <Languages size={16} className="text-cyan-300" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent text-xs sm:text-[11px] outline-none text-slate-100"
              >
                <option value="en">EN</option>
                <option value="de">DE</option>
                <option value="tr">TR</option>
                <option value="ar">AR</option>
                <option value="fr">FR</option>
                <option value="es">ES</option>
                <option value="it">IT</option>
                <option value="nl">NL</option>
                <option value="pl">PL</option>
                <option value="pt">PT</option>
                <option value="ru">RU</option>
                <option value="zh">ZH</option>
                <option value="ja">JA</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 rounded-2xl bg-slate-950/80 border border-white/15 px-2.5 py-1.5 shadow-[0_0_18px_rgba(15,23,42,0.9)]">
              <MapPin size={16} className="text-emerald-300" />
              <select
                value={location.state_code}
                onChange={(e) => {
                  const value = e.target.value;
                  const municipality = MUNICIPALITIES.find((entry) => entry.name === value);
                  const selected = GERMAN_STATES.find((state) => state.code === value);
                  setLocation(municipality
                    ? {
                        state_code: municipality.state_code,
                        state_name: municipality.state_name,
                        municipality: municipality.name,
                      }
                    : selected
                    ? { state_code: selected.code, state_name: selected.name, municipality: null }
                    : DEFAULT_LOCATION);
                }}
                aria-label="German state"
                className="max-w-[150px] bg-transparent text-xs sm:text-[11px] outline-none text-slate-100"
              >
                <option value="">Germany-wide</option>
                {MUNICIPALITIES.map((municipality) => (
                  <option key={municipality.name} value={municipality.name}>
                    {municipality.name}, {municipality.state_code}
                  </option>
                ))}
                {GERMAN_STATES.map((state) => (
                  <option key={state.code} value={state.code}>{state.name}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => {
                if (!cameraOn) { setAdvice(null); socket.emit("reset_scan"); }
                setCameraOn((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl border text-[11px] shadow-[0_0_20px_rgba(15,23,42,0.9)] transition-colors ${
                cameraOn
                  ? "bg-red-500/15 border-red-400/50 text-red-200 hover:bg-red-500/25"
                  : "bg-emerald-500/20 border-emerald-400/60 text-emerald-200 hover:bg-emerald-500/30"
              }`}
            >
              {cameraOn ? (
                <><Video size={16} /><span className="hidden sm:inline uppercase tracking-[0.16em]">Camera On</span></>
              ) : (
                <><VideoOff size={16} /><span className="hidden sm:inline uppercase tracking-[0.16em]">Tap to Scan</span></>
              )}
            </button>

            <div className="flex items-center gap-1.5 rounded-2xl bg-slate-950/80 border border-white/10 px-2.5 py-1.5 shadow-[0_0_18px_rgba(15,23,42,0.9)]">
              {isConnected ? (
                <><span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /><Wifi className="text-emerald-400" size={16} /><span className="hidden sm:inline text-[10px] text-emerald-200 uppercase tracking-[0.18em]">Online</span></>
              ) : (
                <><span className="h-1.5 w-1.5 rounded-full bg-red-400" /><WifiOff className="text-red-400" size={16} /><span className="hidden sm:inline text-[10px] text-red-300 uppercase tracking-[0.18em]">Offline</span></>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── MAIN ───────────────────────────────────────────────────────── */}
      <main className="relative z-10 grid grid-cols-1 xl:grid-cols-[1.1fr_0.9fr] gap-8 p-6 max-w-6xl mx-auto">
        {/* LEFT */}
        <section className="space-y-8">
          <GlassPanel className="border-white/15 bg-slate-950/70 shadow-[0_22px_80px_rgba(0,0,0,0.9)]">
            <div className={`relative ${FRAME_HEIGHT_CLASS} bg-black/90 overflow-hidden rounded-[28px] border border-slate-800/80`}>
              {cameraOn ? (
                <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-950 via-slate-900 to-black flex flex-col items-center justify-center text-slate-500 gap-2">
                  <VideoOff size={32} className="text-slate-600" />
                  <p className="text-sm font-semibold tracking-wide text-slate-400">Camera Off — Scanning Complete</p>
                </div>
              )}
              {advice?.bbox && cameraOn && <DetectionBox bbox={advice.bbox} />}
              <ScannerHUD advice={advice} confidence={advice?.confidence} cameraOn={cameraOn} />
            </div>
          </GlassPanel>

          <GlassPanel className="p-6 sm:p-8 border-white/15 bg-slate-950/70">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold tracking-[0.2em] uppercase text-slate-400">Bin Status</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10 justify-items-center">
              {BINS.map((bin) => <SmartBin key={bin} name={bin} active={binType === bin} />)}
            </div>
          </GlassPanel>

          <NeuralActivity advice={advice} />
        </section>

        {/* RIGHT */}
        <section className="space-y-6 relative">
          <GlassPanel className={`border-white/15 bg-slate-950/70 overflow-hidden ${ANALYSIS_HEIGHT_CLASS}`}>
            <div className="relative w-full h-full p-6 flex flex-col">
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div>
                  <h2 className="text-2xl font-semibold">Object Analysis</h2>
                  <p className="text-xs text-slate-400 mt-1">Real-time detection &amp; recycling guidance</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono text-emerald-300 tracking-widest">
                    {advice?.item ? advice.item.toUpperCase() : "AWAITING SCAN"}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="flex flex-col items-center justify-start">
                  <div className="relative w-40 h-40 sm:w-44 sm:h-44 mb-3">
                    {advice && <ObjectVisualizer item={advice.item} />}
                  </div>
                  <h3 className="text-2xl font-black capitalize text-white tracking-tighter text-center">
                    {advice?.item || "Awaiting scan"}
                  </h3>
                </div>
                <div className="flex flex-col justify-start">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 mb-1">Recommended Bin</p>
                  <p className="text-3xl font-bold text-emerald-300 mb-4">{advice?.bin ? `${advice.bin} Bin` : "—"}</p>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 mb-1">Confidence</p>
                  <p className="text-2xl font-semibold text-white mb-4">{Math.round((advice?.confidence || 0) * 100)}%</p>
                </div>
              </div>
              <div className="mt-4 flex-1 flex flex-col min-h-0">
               <div className="mb-7">
                <GarbageTruckAnimation
                  item={advice?.item}
                  bin={advice?.bin}
                  triggerKey={`${advice?.item ?? ""}-${advice?.bin ?? ""}-${advice?.confidence ?? 0}`}
                />
                </div>
                <p className="text-xs uppercase tracking-widest text-slate-400 mb-2">
                  Recycling Instructions
                </p>
                <div className="flex-1 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-[15px] leading-relaxed text-slate-200 overflow-y-auto">
                  {advice?.response || "No instructions available yet."}
                </div>
              </div>
            </div>
          </GlassPanel>
        </section>
      </main>

      {/* ── FLOATING AI ASSISTANT WIDGET ───────────────────────────────── */}
      <div className="fixed bottom-5 right-5 z-[999] flex flex-col items-end gap-3">

        {/* Panel */}
        <AnimatePresence>
          {chatOpen && (
            <motion.div
              key="ai-widget"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0,  scale: 1    }}
              exit={{    opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="w-[460px] max-w-[95vw] rounded-2xl overflow-hidden flex flex-col
                         bg-[#080e18]/95 backdrop-blur-2xl
                         border border-white/[0.09]
                         shadow-[0_32px_80px_rgba(0,0,0,0.9),0_0_0_1px_rgba(16,185,129,0.08),inset_0_1px_0_rgba(255,255,255,0.06)]"
              style={{ height: 620 }}
            >

              {/* ── Panel header (avatar + title + tabs) ─────────────── */}
              <PanelHeader
                activeTab={chatTab}
                onTabChange={setChatTab}
                onClose={() => setChatOpen(false)}
                item={advice?.item}
              />

              {/* ── Tab content ──────────────────────────────────────── */}
              <div className="flex-1 min-h-0 relative overflow-hidden">
                <AnimatePresence mode="wait">
                  {chatTab === "voice" ? (
                    <motion.div
                      key="voice-tab"
                      initial={{ opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{    opacity: 0, x: -14 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="absolute inset-0 overflow-y-auto"
                    >
                      {/* Voice assistant — subtle wrapper for consistent padding */}
                      <div className="h-full px-4 py-3">
                        <VoiceAssistant
                          socket={socket}
                          item={advice?.item}
                          language={language}
                          location={location}
                        />
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="chat-tab"
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{    opacity: 0, x: 14 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="absolute inset-0 overflow-hidden"
                    >
                      <RAGChatCard
                        socket={socket}
                        item={advice?.item}
                        language={language}
                        location={location}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* ── Footer: context pill ─────────────────────────────── */}
              <div className="flex-none px-4 py-2 border-t border-white/[0.06]
                              flex items-center justify-between
                              bg-slate-950/60">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/70" />
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-[0.16em]">
                    {advice?.item
                      ? `Context · ${advice.item} · ${advice.bin ?? "—"} bin`
                      : "No item scanned"}
                  </span>
                </div>
                {/* quick tab shortcut pills */}
                <div className="flex items-center gap-1">
                  {TABS.map(({ id, Icon }) => (
                    <button
                      key={id}
                      onClick={() => setChatTab(id)}
                      className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors
                        ${chatTab === id
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                          : "text-slate-600 hover:text-slate-400"}`}
                    >
                      <Icon size={12} />
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Launcher */}
        <LauncherButton
          open={chatOpen}
          hasAdvice={!!advice?.response}
          onClick={() => setChatOpen((o) => !o)}
        />
      </div>
    </div>
  );
}