// src/components/NeuralActivity.jsx

import { motion } from "framer-motion";
import GlassPanel from "./GlassPanel";

export default function NeuralActivity({ advice }) {
  const hasAdvice = !!advice;

  // Accept both 0–1 and 0–100, then clamp to 0–100
  const rawConfidence =
    hasAdvice && typeof advice?.confidence === "number" ? advice.confidence : 0;
  const normalized = rawConfidence > 1 ? rawConfidence / 100 : rawConfidence;
  const safeConfidence = Math.max(
    0,
    Math.min(100, Math.round(normalized * 100)),
  );

  const pulseSpeed = 1.8 - (safeConfidence / 100) * 0.9;
  const barCount = 24;

  const certaintyLabel =
    safeConfidence >= 70
      ? "High certainty"
      : safeConfidence >= 40
        ? "Moderate certainty"
        : "Low certainty";

  const levelLabel =
    safeConfidence >= 70
      ? "HIGH"
      : safeConfidence >= 40
        ? "MED"
        : "LOW";

  // Base accent sets based on confidence; idle (no advice) uses neutral cool accent
  const baseAccent =
    safeConfidence >= 70
      ? "#00ff94"
      : safeConfidence >= 40
        ? "#00e5ff"
        : "#ff6c35";

  const baseAccentRgb =
    safeConfidence >= 70
      ? "0,255,148"
      : safeConfidence >= 40
        ? "0,229,255"
        : "255,108,53";

  const accent = hasAdvice ? baseAccent : "#00e5ff";
  const accentRgb = hasAdvice ? baseAccentRgb : "0,229,255";

  const coolRgb = "56,189,248";
  const warmRgb = "236,72,153";

  return (
    <GlassPanel className="relative overflow-hidden border-white/[0.08] bg-[#020617]/95 p-0">
      {/* BACKGROUND: dark void + subtle grid */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[#020617]" />
        <div className="absolute inset-0 opacity-[0.05] mix-blend-screen bg-[radial-gradient(circle_at_1px_1px,#1e293b_0.5px,transparent_0)] bg-[size:30px_30px]" />
      </div>

      {/* DATA RAIN (digits) */}
      <DataRain />

      {/* AURORA + LENS FLARE */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: `
            radial-gradient(circle at 25% 20%, rgba(${coolRgb},0.45), transparent 55%),
            radial-gradient(circle at 70% 15%, rgba(${warmRgb},0.45), transparent 58%)
          `,
        }}
        animate={{ opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 6, repeat: Infinity }}
      />
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute left-[58%] top-[30%] h-px w-[52%] bg-gradient-to-r from-transparent via-white/70 to-transparent opacity-70 blur-[1px]" />
      </div>

      {/* CONTENT */}
      <div className="relative z-10 flex flex-col gap-4 px-5 py-4">
        {/* HEADER */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: accent, boxShadow: `0 0 12px ${accent}` }}
              animate={{ opacity: [1, 0.25, 1] }}
              transition={{ duration: pulseSpeed, repeat: Infinity }}
            />
            <div className="flex flex-col">
              <span
                className="font-mono text-[10px] uppercase tracking-[0.32em]"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #38bdf8, #22c55e, #eab308, #ec4899)",
                  WebkitBackgroundClip: "text",
                  color: "transparent",
                }}
              >
                Neural Activity
              </span>
              <span className="font-mono text-[10px] text-slate-400/75 tracking-[0.18em] uppercase">
                Cognitive Circuit State
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400/80">
              {certaintyLabel}
            </span>
            <div
              className="rounded px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest"
              style={{
                background: `rgba(${accentRgb},0.12)`,
                color: accent,
                border: `1px solid rgba(${accentRgb},0.4)`,
              }}
            >
              {levelLabel}
            </div>
          </div>
        </div>

        {/* BODY */}
        <div className="grid grid-cols-[1.5fr_1fr] gap-4 items-stretch">
          {/* LEFT: PROFILE HEAD + CPU */}
          <div className="relative rounded-xl overflow-hidden bg-black/60 border border-slate-800/80 px-4 py-4">
            {/* Slight vignette */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-slate-950/80 via-transparent to-slate-950/40" />

            <div className="relative flex items-center gap-4">
              {/* HEAD + CIRCUIT */}
              <div className="relative flex-1 min-w-[0]">
                <svg
                  viewBox="0 0 260 180"
                  className="w-full h-auto"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {/* Head outline */}
                  <path
                    d="M80 165C58 150 48 130 48 107C48 83 56 69 63 60C69 52 72 46 72 39C72 24 84 12 100 10C116 8 136 8 152 12C172 18 188 34 193 56C195 67 195 77 194 86C204 92 212 104 214 116C217 133 214 151 204 163C196 172 185 178 173 180H120"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Neck / back circuit exit */}
                  <path
                    d="M80 165 L70 175"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M86 167 L82 179"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />

                  {/* Inner circuit lines */}
                  <g
                    stroke="#38bdf8"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M96 52 h18 v10 h-10 v12" />
                    <path d="M120 58 h22 v10 h-6 v10" />
                    <path d="M108 84 h16 v12 h12 v10" />
                    <path d="M94 96 h-8 v12 h10 v10" />
                    <path d="M132 96 h10 v18 h-6 v8" />
                  </g>

                  {/* Small nodes */}
                  {[
                    { x: 114, y: 74 },
                    { x: 144, y: 66 },
                    { x: 104, y: 96 },
                  ].map((n, i) => (
                    <motion.circle
                      key={i}
                      cx={n.x}
                      cy={n.y}
                      r="2.4"
                      fill="#e5faff"
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{
                        duration: 1.5 + i * 0.2,
                        repeat: Infinity,
                      }}
                    />
                  ))}

                  {/* CPU SQUARE (brain center) */}
                  <g transform="translate(118 62)">
                    {/* Outer glow */}
                    <motion.rect
                      x="-22"
                      y="-22"
                      width="44"
                      height="44"
                      rx="8"
                      fill="rgba(15,23,42,0.95)"
                      stroke="rgba(148,163,184,0.8)"
                      strokeWidth="1"
                      animate={{ opacity: [0.9, 1, 0.9] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                    <rect
                      x="-16"
                      y="-16"
                      width="32"
                      height="32"
                      rx="6"
                      fill="#020617"
                      stroke="rgba(148,163,184,0.5)"
                      strokeWidth="1"
                    />
                    {/* Inner luminous core */}
                    <motion.rect
                      x="-10"
                      y="-10"
                      width="20"
                      height="20"
                      rx="4"
                      fill="url(#cpuGrad)"
                      animate={{
                        opacity: [0.7, 1, 0.7],
                        scale: [0.95, 1.05, 0.95],
                      }}
                      transition={{ duration: 2.2, repeat: Infinity }}
                    />
                    <defs>
                      <linearGradient
                        id="cpuGrad"
                        x1="-10"
                        y1="-10"
                        x2="10"
                        y2="10"
                      >
                        <stop offset="0%" stopColor="#f9fafb" />
                        <stop offset="40%" stopColor="#38bdf8" />
                        <stop offset="80%" stopColor="#22c55e" />
                      </linearGradient>
                    </defs>

                    {/* CPU pins */}
                    {[...Array(6)].map((_, i) => (
                      <line
                        key={`t${i}`}
                        x1={-10 + i * 4}
                        y1={-12}
                        x2={-10 + i * 4}
                        y2={-16}
                        stroke="#38bdf8"
                        strokeWidth="1"
                      />
                    ))}
                    {[...Array(6)].map((_, i) => (
                      <line
                        key={`b${i}`}
                        x1={-10 + i * 4}
                        y1={12}
                        x2={-10 + i * 4}
                        y2={16}
                        stroke="#22c55e"
                        strokeWidth="1"
                      />
                    ))}
                  </g>

                  {/* Horizontal lens flare through CPU */}
                  <line
                    x1="50"
                    y1="62"
                    x2="240"
                    y2="62"
                    stroke="rgba(255,255,255,0.8)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <line
                    x1="60"
                    y1="62"
                    x2="230"
                    y2="62"
                    stroke="rgba(148,163,184,0.6)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    opacity="0.35"
                  />
                </svg>
              </div>

              {/* Confidence text overlay */}
              <div className="absolute top-3 left-4 right-4 flex items-center justify-between pointer-events-none">
                <motion.span
                  className="font-mono text-2xl sm:text-3xl font-black tabular-nums"
                  style={{
                    color: accent,
                    textShadow: `0 0 28px rgba(${accentRgb},0.7)`,
                    letterSpacing: "-0.02em",
                  }}
                  animate={{ opacity: [0.88, 1, 0.88] }}
                  transition={{ duration: 2.2, repeat: Infinity }}
                >
                  {safeConfidence}%
                </motion.span>
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-slate-300/80">
                  Neural Headspace
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: METRICS */}
          <div className="flex flex-col gap-3">
            {/* Signal intensity */}
            <div
              className="rounded-xl px-3.5 py-3 flex-1"
              style={{
                background:
                  "linear-gradient(135deg, rgba(15,23,42,0.96), rgba(2,6,23,0.98))",
                border: "1px solid rgba(148,163,184,0.28)",
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-slate-400/85">
                  Signal Intensity
                </span>
                <span
                  className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded"
                  style={{
                    background: `rgba(${accentRgb},0.16)`,
                    color: accent,
                    border: `1px solid rgba(${accentRgb},0.35)`,
                  }}
                >
                  {levelLabel}
                </span>
              </div>

              <div className="flex gap-[3px] h-16 items-end">
                {Array.from({ length: barCount }).map((_, i) => {
                  const base = 20 + (i % 5) * 7;
                  const confBoost = (safeConfidence / 100) * 45;
                  const height = base + confBoost;
                  const activeIndex = Math.floor(
                    (safeConfidence / 100) * barCount,
                  );
                  const isActive = i === activeIndex;

                  return (
                    <motion.div
                      key={`neural-bar-${barCount}-${i}`}
                      className="flex-1 rounded-full"
                      style={{
                        height: `${height}%`,
                        background: isActive
                          ? `linear-gradient(to top, rgba(${accentRgb},0.9), white)`
                          : `linear-gradient(to top, rgba(${accentRgb},0.24), rgba(${accentRgb},0.9))`,
                        boxShadow: isActive
                          ? `0 0 14px ${accent}, 0 0 28px rgba(${accentRgb},0.5)`
                          : "none",
                      }}
                      animate={{
                        opacity: [0.35, 1, 0.55],
                        scaleY: [0.78, 1, 0.9],
                      }}
                      transition={{
                        duration: pulseSpeed + (i % 5) * 0.15,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: i * 0.02,
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Focused object */}
            <div
              className="relative overflow-hidden rounded-xl px-3.5 py-3"
              style={{
                background:
                  "linear-gradient(135deg, rgba(15,23,42,0.96), rgba(2,6,23,0.98))",
                border: "1px solid rgba(148,163,184,0.28)",
              }}
            >
              <motion.div
                className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2"
                style={{
                  background: `linear-gradient(to right, transparent, rgba(${accentRgb},0.14), transparent)`,
                }}
                animate={{ x: ["0%", "280%"] }}
                transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
              />
              <div className="relative space-y-1">
                <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-slate-400/85">
                  Focused Object
                </p>
                <p
                  className="font-mono text-sm font-semibold capitalize truncate"
                  style={{ color: accent }}
                >
                  {advice?.item || "Awaiting input"}
                </p>
                <p className="font-mono text-[9px] leading-relaxed text-slate-400/75">
                  {advice?.item
                    ? `The model is focusing on “${advice.item}” as detection stabilizes.`
                    : "Awaiting a stable detection before locking focus."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </GlassPanel>
  );
}

/**
 * DataRain draws looping animated columns of digits 0–9 in the background,
 * evoking the vertical code streams from the reference image.
 */
function DataRain() {
  const columns = 24;
  const digits = "0123456789";

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 opacity-40">
        {Array.from({ length: columns }).map((_, colIndex) => {
          const left = (colIndex / columns) * 100;
          const speed = 9 + (colIndex % 5) * 1.8;
          const delay = (colIndex % 7) * 0.4;
          const columnDigits = Array.from({ length: 14 })
            .map(() => digits[Math.floor(Math.random() * digits.length)])
            .join(" ");

          return (
            <motion.div
              key={colIndex}
              className="absolute top-[-40%] h-[180%] text-[10px] font-mono text-cyan-300/40"
              style={{ left: `${left}%` }}
              animate={{ y: ["-30%", "0%"] }}
              transition={{
                duration: speed,
                repeat: Infinity,
                ease: "linear",
                delay,
              }}
            >
              <div className="whitespace-pre leading-4">
                {columnDigits}
                {"\n"}
                {columnDigits}
                {"\n"}
                {columnDigits}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
