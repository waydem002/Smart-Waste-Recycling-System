// src/components/GarbageTruckAnimation.jsx
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ── Bin config — hi colours aligned with SmartBin palette ─────────────────
const BIN_CONFIG = {
  Brown:  { color: "#7c2d12", hi: "#fbbf24", dark: "#3b0e05", label: "Bio"       },
  Blue:   { color: "#1e3a8a", hi: "#38bdf8", dark: "#0a1535", label: "Papier"    },
  Yellow: { color: "#facc15", hi: "#facc15", dark: "#facc15", label: "Wertstoff" },
  Black:  { color: "#1e293b", hi: "#94a3b8", dark: "#060d16", label: "Restmüll"  },
};

// Map any backend string to one of the canonical bin keys; default to Black
function normalizeBinName(binRaw) {
  if (!binRaw) return "Black";
  const s = String(binRaw).toLowerCase().trim();

  // Exact keys
  if (s === "brown")  return "Brown";
  if (s === "blue")   return "Blue";
  if (s === "yellow") return "Yellow";
  if (s === "black")  return "Black";

  // Strong yellow signals
  if (s.includes("yellow"))      return "Yellow";
  if (s.includes("wertstoff"))   return "Yellow";
  if (s.includes("gelb"))        return "Yellow";
  if (s.includes("gelber sack")) return "Yellow";

  // Brown / Bio
  if (s.includes("bio"))         return "Brown";
  if (s.includes("brown"))       return "Brown";

  // Blue / Paper
  if (s.includes("papier") ||
      s.includes("paper") ||
      s.includes("cardboard") ||
      s.includes("blue"))       return "Blue";

  // Restmüll / residual
  if (s.includes("restmüll") ||
      s.includes("restmull") ||
      s.includes("residual"))   return "Black";
  if (s.includes("black"))      return "Black";

  // Safe default
  return "Black";
}


// Scoped keyframe prefix prevents global CSS collisions
const KF = "gta";

// ── Root ───────────────────────────────────────────────────────────────────
export default function GarbageTruckAnimation({ item, bin, triggerKey }) {
  const [phase,     setPhase]     = useState("idle");
  const [localItem, setLocalItem] = useState(null);
  const [localBin,  setLocalBin]  = useState(null);

  useEffect(() => {
    if (!bin || !triggerKey) return;

    // Defer first batch to avoid synchronous setState in effect body
    const t0 = setTimeout(() => {
      setLocalItem(item ?? null);
      // KEY CHANGE: normalize whatever backend sends into a canonical bin key
      setLocalBin(normalizeBinName(bin));
      setPhase("wait");
    }, 0);

    const t1 = setTimeout(() => setPhase("tipping"), 1200);
    const t2 = setTimeout(() => setPhase("driving"),  3200);
    const t3 = setTimeout(() => setPhase("done"),     5600);

    return () => [t0, t1, t2, t3].forEach(clearTimeout);
  }, [triggerKey, bin, item]);

  const cfg = BIN_CONFIG[localBin] ?? BIN_CONFIG.Black;
  if (!localBin) return null;

  return (
    <div className="mt-4 select-none">
      {/* Scoped keyframes — prefixed to avoid global collisions */}
      <style>{`
        @keyframes ${KF}-twinkle { 0%,100%{opacity:.18} 50%{opacity:.72} }
        @keyframes ${KF}-puffUp  { 0%{opacity:.4;transform:scale(1) translate(0,0)} 100%{opacity:0;transform:scale(2.8) translate(6px,-24px)} }
        @keyframes ${KF}-spinCW  { to{transform:rotate(360deg)} }
        @keyframes ${KF}-pulse   { 0%,100%{box-shadow:0 0 6px currentColor} 50%{box-shadow:0 0 14px currentColor} }
      `}</style>

      <div style={{
        position: "relative", width: "100%", borderRadius: 20,
        overflow: "hidden", background: "#020c1b",
        border: "1px solid rgba(148,163,184,0.07)",
        boxShadow: "0 30px 80px rgba(0,0,0,0.97), inset 0 1px 0 rgba(148,163,184,0.05)",
      }}>
        {/* Scanline overlay */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none", zIndex: 20,
          backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.04) 2px, rgba(0,0,0,0.04) 4px)",
        }}/>

        <CityBackground cfg={cfg} />

        <div style={{ position: "relative", zIndex: 10, padding: "16px 20px 20px" }}>
          <Header item={localItem} cfg={cfg} phase={phase} />

          <div style={{
            position: "relative", marginTop: 12, borderRadius: 14,
            overflow: "hidden", height: 176,
            background: "rgba(0,0,0,0.12)",
            boxShadow: "inset 0 0 0 1px rgba(148,163,184,0.05)",
          }}>
            <Road phase={phase} />

            <AnimatePresence>
              {(phase === "wait" || phase === "tipping" || phase === "driving") && (
                <MainScene key="main" phase={phase} cfg={cfg} item={localItem} />
              )}
            </AnimatePresence>

            <AnimatePresence>
              {phase === "done" && (
                <SuccessScreen key="done" cfg={cfg} item={localItem} />
              )}
            </AnimatePresence>
          </div>

          <ProgressBar phase={phase} cfg={cfg} />
        </div>
      </div>
    </div>
  );
}

// ── City Background ────────────────────────────────────────────────────────
function CityBackground({ cfg }) {
  const blds = [
    [0,36,76],[38,22,54],[62,46,100],[110,20,52],[132,38,86],
    [172,29,63],[203,50,106],[255,32,70],[289,22,54],[313,45,90],
    [360,27,64],[389,42,84],[433,34,72],[469,50,100],[521,29,58],
  ];

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(175deg, #010918 0%, #020e25 55%, #020b1e 100%)",
      }}/>

      {/* Stars */}
      {Array.from({ length: 38 }, (_, i) => (
        <div key={i} style={{
          position: "absolute",
          left: `${(i * 43 + 11) % 100}%`,
          top:  `${(i * 19 + 7)  % 44}%`,
          width:  i % 6 === 0 ? 2 : 1,
          height: i % 6 === 0 ? 2 : 1,
          background: "white", borderRadius: "50%",
          animation: `${KF}-twinkle ${2.0 + (i % 5) * 0.5}s ease-in-out infinite`,
          animationDelay: `${(i * 0.34) % 3}s`,
        }}/>
      ))}

      {/* Moon */}
      <div style={{
        position: "absolute", top: "8%", right: "9%",
        width: 24, height: 24, borderRadius: "50%",
        background: "radial-gradient(circle at 36% 36%, #fefce8 20%, #fde68a 80%)",
        boxShadow: "0 0 20px 7px rgba(253,230,138,0.09)",
        opacity: 0.9,
      }}/>

      {/* Buildings */}
      <svg
        style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: 124 }}
        viewBox="0 0 560 124" preserveAspectRatio="xMidYMax meet"
      >
        <defs>
          <linearGradient id="gta-cityFog" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="rgba(2,12,27,0)"/>
            <stop offset="100%" stopColor="rgba(2,12,27,1)"/>
          </linearGradient>
        </defs>
        {blds.map(([x, w, h], i) => (
          <g key={i}>
            <rect x={x} y={124 - h} width={w} height={h} fill="#030e20"/>
            {i % 4 === 1 && <rect x={x + w / 2 - 1} y={124 - h - 10} width={2} height={10} fill="#04101f"/>}
            {i % 7 === 3 && <>
              <rect x={x + w - 10} y={124 - h - 10} width={8} height={10} fill="#04101f"/>
              <ellipse cx={x + w - 6} cy={124 - h - 10} rx={5} ry={3} fill="#04101f"/>
            </>}
            {Array.from({ length: Math.min(5, Math.floor((h - 10) / 14)) }, (_, row) =>
              Array.from({ length: Math.min(3, Math.floor((w - 8) / 10)) }, (_, col) => {
                const lit  = (i * 3 + row * 5 + col * 7) % 6 !== 0;
                const warm = (i + col) % 3 === 0;
                return lit ? (
                  <rect
                    key={`${row}-${col}`}
                    x={x + 4 + col * 10} y={124 - h + 8 + row * 14}
                    width={6} height={5} rx="0.5"
                    fill={warm
                      ? `rgba(254,243,199,${0.2 + (row % 3) * 0.07})`
                      : `rgba(186,230,253,${0.12 + (col % 2) * 0.06})`}
                  />
                ) : null;
              })
            )}
          </g>
        ))}
        <rect x="0" y="65" width="560" height="59" fill="url(#gta-cityFog)"/>
      </svg>

      {/* Ambient bin-colour glow */}
      <div style={{
        position: "absolute", bottom: "10%", left: "20%",
        width: "60%", height: "55%",
        background: `radial-gradient(ellipse, ${cfg.hi}09 0%, transparent 68%)`,
      }}/>
    </div>
  );
}

// ── Header ─────────────────────────────────────────────────────────────────
function Header({ item, cfg, phase }) {
  const phaseLabel = { wait: "Anfahrt", tipping: "Leerung", driving: "Abfahrt", done: "Erledigt" };
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{
          width: 6, height: 6, borderRadius: "50%",
          background: cfg.hi, color: cfg.hi,
          boxShadow: `0 0 8px ${cfg.hi}`,
          animation: `${KF}-pulse 2s ease-in-out infinite`,
        }}/>
        <span style={{
          fontFamily: "monospace", fontSize: 9.5,
          letterSpacing: "0.22em", textTransform: "uppercase",
          color: "rgba(148,163,184,0.65)",
        }}>
          Müllabfuhr&nbsp;·&nbsp;
          <span style={{ color: cfg.hi, transition: "color 0.4s" }}>
            {phaseLabel[phase] ?? "Bereit"}
          </span>
        </span>
      </div>
      {item && (
        <div style={{
          display: "flex", alignItems: "center", gap: 5,
          padding: "3px 11px", borderRadius: 999,
          fontFamily: "monospace", fontSize: 9, letterSpacing: "0.16em",
          textTransform: "uppercase", color: cfg.hi,
          background: `${cfg.dark}e0`,
          border: `1px solid ${cfg.hi}22`,
        }}>
          <span style={{ width: 4, height: 4, borderRadius: "50%", background: cfg.hi, display: "inline-block" }}/>
          {item}
        </div>
      )}
    </div>
  );
}

// ── Road ───────────────────────────────────────────────────────────────────
function Road({ phase }) {
  const driving = phase === "driving";
  return (
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 52 }}>
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(180deg, #06101f 0%, #040c18 100%)",
        borderTop: "1px solid #152233",
      }}/>
      <div style={{
        position: "absolute", left: "12%", right: "12%",
        top: "38%", height: 1,
        background: "linear-gradient(90deg, transparent, rgba(148,163,184,0.09), transparent)",
      }}/>
      <div style={{
        position: "absolute", left: 0, right: 0, top: 0, height: 2,
        background: "linear-gradient(90deg, transparent 0%, rgba(148,163,184,0.12) 30%, rgba(148,163,184,0.12) 70%, transparent 100%)",
      }}/>
      {/* Moving dashes */}
      <div style={{ position: "absolute", top: "52%", left: 0, right: 0, height: 2, overflow: "hidden" }}>
        <motion.div
          style={{ display: "flex", gap: 26, width: "220%" }}
          animate={driving ? { x: [0, -112] } : { x: 0 }}
          transition={driving ? { duration: 0.68, repeat: Infinity, ease: "linear" } : {}}
        >
          {Array.from({ length: 28 }, (_, i) => (
            <div key={i} style={{
              width: 30, height: 2,
              background: "rgba(148,163,184,0.17)",
              borderRadius: 1, flexShrink: 0,
            }}/>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

// ── Progress Bar ───────────────────────────────────────────────────────────
function ProgressBar({ phase, cfg }) {
  const steps = ["wait", "tipping", "driving", "done"];
  const idx   = steps.indexOf(phase);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 14 }}>
      {steps.map((s, i) => (
        <div key={s} style={{
          flex: 1, height: 2, borderRadius: 2,
          transition: "background 0.45s ease, box-shadow 0.45s ease",
          background:  i <= idx ? cfg.hi : "rgba(148,163,184,0.09)",
          boxShadow:   i === idx ? `0 0 8px ${cfg.hi}80` : "none",
        }}/>
      ))}
    </div>
  );
}

// ── Main Scene ─────────────────────────────────────────────────────────────
function MainScene({ phase, cfg }) {
  const driving = phase === "driving";
  const tipping = phase === "tipping" || driving;

  const truckSpring = { duration: 1.1, type: "spring", stiffness: 62, damping: 17 };
  const truckExit   = { duration: 2.25, ease: [0.38, 0, 0.82, 0.18] };

  return (
    <motion.div
      style={{ position: "absolute", inset: 0 }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Bin */}
      <motion.div
        style={{ position: "absolute", bottom: 52, left: 28, transformOrigin: "bottom center", zIndex: 4 }}
        initial={{ opacity: 0, y: 16 }}
        animate={{
          opacity:  driving ? 0 : 1,
          y:        0,
          rotateZ:  tipping ? -48 : 0,
          x:        tipping ? 26 : 0,
        }}
        transition={{
          opacity:  driving ? { duration: 0.22 } : { duration: 0.5, delay: 0.25 },
          y:        { duration: 0.5, delay: 0.25, ease: "easeOut" },
          rotateZ:  { duration: 1.05, ease: [0.34, 1.56, 0.64, 1] },
          x:        { duration: 1.05, ease: "easeInOut" },
        }}
      >
        <BinSVG cfg={cfg} />
      </motion.div>

      {tipping && <TrashParticles cfg={cfg} />}

      {/* Truck shadow */}
      <motion.div
        style={{
          position: "absolute", bottom: 46, left: 48,
          width: 256, height: 10, borderRadius: "50%",
          background: "rgba(0,0,0,0.65)", filter: "blur(8px)", zIndex: 1,
        }}
        initial={{ x: -420, opacity: 0 }}
        animate={{ x: driving ? 550 : 0, opacity: driving ? 0 : 0.8 }}
        transition={driving ? truckExit : truckSpring}
      />

      {/* Truck */}
      <motion.div
        style={{ position: "absolute", bottom: 50, left: 46, zIndex: 2 }}
        initial={{ x: -420 }}
        animate={{ x: driving ? 550 : 0 }}
        transition={driving ? truckExit : truckSpring}
      >
        {driving && <ExhaustClouds />}
        <TruckSVG driving={driving} />
      </motion.div>
    </motion.div>
  );
}

// ── Bin SVG ────────────────────────────────────────────────────────────────
// `item` prop removed — was passed but never used in the SVG
function BinSVG({ cfg }) {
  const gradId = `gta-bin-${cfg.label}`;
  return (
    <svg width="44" height="72" viewBox="0 0 44 72" fill="none">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%"   stopColor={cfg.color} stopOpacity="0.9"/>
          <stop offset="100%" stopColor={cfg.dark}  stopOpacity="1"/>
        </linearGradient>
      </defs>
      <ellipse cx="22" cy="70" rx="17" ry="2.5" fill="rgba(0,0,0,0.45)"/>
      <rect x="5" y="20" width="34" height="46" rx="3.5"
        fill={cfg.dark} stroke={cfg.color} strokeWidth="1.2"/>
      <rect x="6" y="21" width="32" height="44" rx="2.5" fill={`url(#${gradId})`}/>
      {[15, 22, 29].map(x => (
        <line key={x} x1={x} y1={22} x2={x} y2={63}
          stroke={cfg.dark} strokeWidth="0.8" opacity="0.5"/>
      ))}
      <rect x="6" y="47" width="32" height="5" rx="1" fill={cfg.hi} opacity="0.42"/>
      <text x="22" y="40" textAnchor="middle"
        fontFamily="monospace" fontSize="4.5" letterSpacing="0.8" fill={cfg.hi} opacity="0.88">
        {cfg.label.slice(0, 8).toUpperCase()}
      </text>
      <rect x="3" y="13" width="38" height="9" rx="3"
        fill={cfg.dark} stroke={cfg.color} strokeWidth="1.2"/>
      <rect x="5" y="14" width="34" height="1.5" rx="0.75" fill={cfg.hi} opacity="0.12"/>
      <rect x="15" y="9" width="14" height="5" rx="2.5"
        fill={cfg.color} stroke={cfg.hi} strokeWidth="0.6"/>
      <rect x="17" y="10" width="10" height="2" rx="1" fill={cfg.hi} opacity="0.45"/>
      {[10, 34].map(cx => (
        <g key={cx}>
          <circle cx={cx} cy={66} r={4.5} fill="#050d1a" stroke="#102030" strokeWidth="1"/>
          <circle cx={cx} cy={66} r={2}   fill="#162535"/>
        </g>
      ))}
    </svg>
  );
}

function TruckSVG({ driving }) {
  // Clever Trick: Keep the variable names the rest of the SVG expects, 
  // but change their values to the municipal orange palette.
  const Y   = "#ff6600"; // Main Municipal Orange
  const YH  = "#ff944d"; // Orange Highlight (Roof/Glints)
  const YD  = "#cc5200"; // Deep Orange (Base Shadows)
  const YDD = "#8a3700"; // Darkest Orange (Chassis Crevices)
  
  const BK  = "#0f1923", SL  = "#2e3f50", MG  = "#4a5e6e", CH  = "#8ba0b0";
  const GL  = "rgba(176,218,248,0.13)", GS = "rgba(176,218,248,0.30)";
  const RD  = "#dc2626", OR  = "#f97316";

  return (
    <svg width="280" height="108" viewBox="0 0 280 108" fill="none">
      <defs>
        {/* Main Body Gradient */}
        <linearGradient id="gta-yBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={YH} stopOpacity="0.9"/>
          <stop offset="18%"  stopColor={Y}/>
          <stop offset="78%"  stopColor={YD}/>
          <stop offset="100%" stopColor={YDD}/>
        </linearGradient>
        
        {/* Cab Front Gradient */}
        <linearGradient id="gta-yCab" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={YH} stopOpacity="0.7"/>
          <stop offset="22%"  stopColor={Y}/>
          <stop offset="100%" stopColor={YD}/>
        </linearGradient>
        
        <radialGradient id="gta-beam" cx="0" cy="0.5" r="1">
          <stop offset="0%"   stopColor="rgba(255,251,186,0.55)"/>
          <stop offset="100%" stopColor="rgba(255,251,186,0)"/>
        </radialGradient>
        <filter id="gta-glo2" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="2.2" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <clipPath id="gta-rearClip">
          <rect x="0" y="73" width="33" height="11"/>
        </clipPath>
        <clipPath id="gta-bodyClip">
          <rect x="30" y="70" width="138" height="8"/>
        </clipPath>
      </defs>

      {/* ── Chassis rail ── */}
      <rect x="8" y="74" width="258" height="9" rx="2.5" fill={BK}/>
      {[40,80,130,180,220].map(x => (
        <rect key={x} x={x} y={74} width={4} height={9} rx={1} fill={SL} opacity={0.4}/>
      ))}
      
      {/* REAR LOADING HOPPER x0-33 */}
      <rect x="0" y="8" width="34" height="67" rx="3" fill="#18263a" stroke={SL} strokeWidth="1"/>
      <rect x="1" y="8" width="32" height="8"  rx="2" fill={MG}/>
      <rect x="3" y="9" width="28" height="6"  rx="1.5" fill="#3a5060"/>
      <rect x="4" y="14" width="5" height="22" rx="2.5" fill={SL} stroke={MG} strokeWidth="0.5"/>
      <rect x="5" y="14" width="3" height="10" rx="1.5" fill={CH} opacity="0.5"/>
      <rect x="24" y="14" width="5" height="22" rx="2.5" fill={SL} stroke={MG} strokeWidth="0.5"/>
      <rect x="25" y="14" width="3" height="10" rx="1.5" fill={CH} opacity="0.5"/>
      <rect x="3" y="18" width="28" height="36" rx="2" fill={BK}/>
      <rect x="3" y="18" width="28" height="6"  rx="1" fill="#1a2838" opacity="0.8"/>
      {[0,7,14,21,28].map(y => (
        <line key={y} x1={4} y1={20+y} x2={30} y2={20+y} stroke={SL} strokeWidth="0.5" opacity="0.4"/>
      ))}
      <rect x="5" y="22" width="24" height="26" rx="1.5" fill="#111e2c" stroke="#1e3044" strokeWidth="0.75"/>
      <rect x="7" y="24" width="20" height="22" rx="1"   fill="#0c1824" stroke="#182a3c" strokeWidth="0.5"/>
      {[0,5,10,15,20].map(py => (
        <line key={py} x1={8} y1={25+py} x2={26} y2={25+py} stroke="#1e3044" strokeWidth="0.7"/>
      ))}
      <rect x="1" y="56" width="32" height="7" rx="2" fill={MG}/>
      <rect x="3" y="57" width="28" height="5" rx="1.5" fill="#3a5060"/>
      <rect x="0" y="64" width="34" height="4" rx="1" fill={MG}/>
      <rect x="0" y="67" width="34" height="3" rx="1" fill={SL}/>
      <g clipPath="url(#gta-rearClip)">
        {Array.from({length:10}, (_,i) => (
          <polygon key={i}
            points={`${-5+i*6},73 ${1+i*6},73 ${-5+i*6-9},84 ${-11+i*6-3},84`}
            fill={i%2===0 ? RD : Y} opacity="0.92"/>
        ))}
      </g>
      <rect x="0" y="68" width="34" height="2"   rx="0.5" fill="#dc2626" opacity="0.8"/>
      <rect x="0" y="71" width="34" height="1.5" rx="0.5" fill="#f97316" opacity="0.7"/>

      {/* MAIN COMPACTOR BODY x32-170 */}
      <rect x="31" y="7"  width="140" height="68" rx="4" fill={BK}/>
      <rect x="33" y="9"  width="136" height="64" rx="3" fill="url(#gta-yBody)"/>
      <rect x="33" y="9"  width="136" height="4"  rx="2" fill={YH} opacity="0.55"/>
      {[22,36,50].map(y => (
        <g key={y}>
          <rect x={34} y={y}     width={134} height={2.5} rx={1.25} fill={YDD} opacity={0.5}/>
          <rect x={34} y={y+2.5} width={134} height={1}   rx={0.5}  fill={YH}  opacity={0.18}/>
        </g>
      ))}
      <line x1="100" y1="10" x2="100" y2="72" stroke={YDD} strokeWidth="0.8" opacity="0.35"/>
      <line x1="145" y1="10" x2="145" y2="72" stroke={YDD} strokeWidth="0.6" opacity="0.25"/>
      <rect x="40" y="27" width="52" height="32" rx="2" fill={YD} opacity="0.25" stroke={YDD} strokeWidth="0.6"/>
      {[[42,29],[88,29],[42,55],[88,55]].map(([bx,by],i) => (
        <circle key={i} cx={bx} cy={by} r={1.5} fill={YDD} opacity={0.7}/>
      ))}
      <text x="122" y="40" textAnchor="middle"
        fontFamily="Arial Black,Arial,sans-serif" fontSize="7.5"
        letterSpacing="2.5" fill={BK} fontWeight="900" opacity="0.55">
        STADTWERK
      </text>
      <text x="122" y="50" textAnchor="middle"
        fontFamily="monospace" fontSize="5" letterSpacing="2" fill={BK} opacity="0.32">
        RECYCLING SERVICE
      </text>
      <g clipPath="url(#gta-bodyClip)">
        {Array.from({length:24}, (_,i) => (
          <rect key={i} x={33+i*6} y={70} width={5} height={8}
            fill={i%2===0 ? "#f97316" : "white"} opacity={i%2===0 ? 0.8 : 0.55}/>
        ))}
      </g>
      <rect x="33" y="68" width="136" height="2.5" fill="white" opacity="0.18"/>

      {/* CAB BODY x168-272 */}
      <rect x="165" y="12" width="10" height="60" rx="2" fill={YD}/>
      <line x1="170" y1="12" x2="170" y2="72" stroke={YDD} strokeWidth="1" opacity="0.5"/>
      <rect x="168" y="7"  width="104" height="68" rx="6" fill={BK}/>
      <rect x="170" y="9"  width="100" height="66" rx="5" fill="url(#gta-yCab)"/>
      <rect x="170" y="9"  width="100" height="4"  rx="2.5" fill={YH} opacity="0.45"/>
      <rect x="173" y="12" width="54"  height="62" rx="3"
        fill="none" stroke={YDD} strokeWidth="0.75" opacity="0.6"/>
      <rect x="176" y="16" width="48" height="33" rx="3" fill={BK} opacity="0.18"/>
      <rect x="177" y="17" width="46" height="31" rx="2.5" fill={GL} stroke={GS} strokeWidth="0.75"/>
      <rect x="177" y="17" width="46" height="8"  rx="2" fill="rgba(0,5,15,0.22)"/>
      <path d="M179 19 L214 19 L212 30 L179 28Z" fill="rgba(255,255,255,0.042)"/>
      <rect x="177" y="47" width="46" height="2" rx="1" fill={CH} opacity="0.35"/>
      <rect x="175" y="52" width="50" height="18" rx="2.5" fill={YD} opacity="0.3"/>
      <line x1="175" y1="51" x2="225" y2="51" stroke={YDD} strokeWidth="1.2" opacity="0.7"/>
      <rect x="220" y="59"   width="13" height="4"   rx="2"   fill={MG}/>
      <rect x="221" y="59.5" width="11" height="3"   rx="1.5" fill={CH}  opacity="0.75"/>
      <rect x="174" y="70"   width="52" height="8"   rx="2.5" fill={SL}/>
      {Array.from({length:9}, (_,i) => (
        <line key={i} x1={176+i*6} y1={71} x2={176+i*6} y2={77}
          stroke={CH} strokeWidth="0.6" opacity="0.3"/>
      ))}
      <rect x="174" y="70" width="52" height="1.5" rx="0.75" fill={CH} opacity="0.25"/>
      <rect x="228" y="9" width="7" height="64" rx="2" fill={YD} opacity="0.9"/>
      <line x1="231" y1="9" x2="231" y2="73" stroke={YDD} strokeWidth="0.6" opacity="0.5"/>

      {/* WINDSHIELD x233-272 */}
      <rect x="232" y="7"  width="40" height="66" rx="5" fill={BK}/>
      <rect x="234" y="10" width="36" height="60" rx="4" fill={GL} stroke={GS} strokeWidth="0.75"/>
      <rect x="234" y="10" width="36" height="12" rx="3" fill="rgba(0,5,15,0.28)"/>
      <path d="M236 12 L260 12 L258 24 L236 22Z" fill="rgba(255,255,255,0.038)"/>
      <line x1="238" y1="67" x2="263" y2="52" stroke="#253040" strokeWidth="1.4" strokeLinecap="round"/>
      <rect x="237" y="66" width="4" height="2" rx="1" fill="#253040"/>
      <line x1="264" y1="67" x2="268" y2="55" stroke="#253040" strokeWidth="1.2" strokeLinecap="round"/>

      {/* FRONT FACE x270-280 */}
      <rect x="269" y="7" width="11" height="67" rx="5" fill={BK} stroke={SL} strokeWidth="0.75"/>
      <rect x="270" y="12" width="8" height="6" rx="2" fill="#7c3500"/>
      <rect x="271" y="13" width="6" height="4" rx="1.5" fill={OR} opacity="0.75" filter="url(#gta-glo2)"/>
      <rect x="270" y="20" width="8" height="10" rx="1.5" fill={BK}/>
      {[0,2,4,6,8].map(gy => (
        <line key={gy} x1="270" y1={21+gy} x2="278" y2={21+gy} stroke={SL} strokeWidth="0.6"/>
      ))}
      <rect x="270" y="32" width="9" height="24" rx="3" fill={SL} stroke={MG} strokeWidth="0.75"/>
      <rect x="271" y="33" width="7" height="22" rx="2.5" fill="#1a2535"/>
      <rect x="271.5" y="34" width="6" height="20" rx="2" fill="rgba(255,252,200,0.95)"/>
      <circle cx="274.5" cy="44" r="5" fill="none" stroke="rgba(255,248,150,0.6)" strokeWidth="0.5"/>
      <circle cx="274.5" cy="44" r="3" fill="rgba(255,250,180,0.4)"/>
      <circle cx="274.5" cy="44" r="1" fill="rgba(255,255,220,0.9)"/>
      <ellipse cx="310" cy="44" rx="44" ry="16" fill="url(#gta-beam)" opacity="0.7"/>
      <rect x="270" y="28" width="8" height="3" rx="1.5" fill={SL}/>
      {[0,1,2].map(oy => (
        <rect key={oy} x="271" y={28.5+oy*0.8} width="6" height="0.7" rx="0.35" fill={Y} opacity="0.65"/>
      ))}
      <rect x="269" y="58" width="11" height="16" rx="3" fill={MG} stroke={SL} strokeWidth="0.75"/>
      <rect x="270" y="60" width="9"  height="12" rx="2.5" fill={BK}/>
      <rect x="271" y="61" width="7"  height="5"  rx="1.5" fill="rgba(255,252,200,0.25)" opacity="0.7"/>
      <rect x="272" y="67" width="5"  height="3"  rx="1"   fill={SL}/>

      {/* ROOF */}
      <rect x="188" y="3" width="68" height="8" rx="3" fill={SL} stroke="#253040" strokeWidth="0.75"/>
      <rect x="190" y="5" width="64" height="4" rx="1.5" fill={BK}/>
      {[
        {x:193,c:"#f59e0b",lc:"#fde68a"},{x:207,c:RD,lc:"#fca5a5"},
        {x:221,c:"#f59e0b",lc:"#fde68a"},{x:235,c:RD,lc:"#fca5a5"},
        {x:247,c:"#f59e0b",lc:"#fde68a"},
      ].map(({x,c,lc},i) => (
        <g key={i} filter="url(#gta-glo2)">
          <rect x={x}   y={3.5} width={9} height={6} rx={3}   fill={c}  opacity={0.88}/>
          <rect x={x+1} y={4.5} width={7} height={4} rx={2}   fill={lc} opacity={0.75}/>
        </g>
      ))}
      <rect x="213" y="-3" width="8"  height="16" rx="4" fill={SL} stroke={MG} strokeWidth="0.6"/>
      <rect x="212" y="-3" width="10" height="5"  rx="2" fill={BK}/>
      <ellipse cx="217" cy="-3" rx="6" ry="2" fill={MG} opacity="0.7"/>
      <rect x="274" y="20" width="6"  height="3"  rx="1.5" fill={SL}/>
      <rect x="272" y="13" width="12" height="10" rx="2.5" fill={Y}  stroke={YD} strokeWidth="0.75"/>
      <rect x="273.5" y="14.5" width="9" height="7" rx="2" fill={GL} stroke={GS} strokeWidth="0.5"/>

      {/* WHEELS cy=88 r=17 */}
      <Wheel cx={55}  cy={88} driving={driving}/>
      <Wheel cx={103} cy={88} driving={driving}/>
      <Wheel cx={244} cy={88} driving={driving}/>
      {[37,85,226].map(x => (
        <rect key={x} x={x} y={77} width={36} height={5} rx={2.5} fill={BK} opacity={0.55}/>
      ))}
      <rect x="22"  y="73" width="6" height="16" rx="1.5" fill="#0f1923" stroke={SL} strokeWidth="0.5" opacity="0.8"/>
      <rect x="120" y="73" width="6" height="16" rx="1.5" fill="#0f1923" stroke={SL} strokeWidth="0.5" opacity="0.8"/>
    </svg>
  );
}

// ── Wheel — detailed tyre with multi-step rim ─────────────────────────────
function Wheel({ cx, cy, driving }) {
  const r  = 17;
  const ri = r * 0.72;
  const rd = r * 0.46;
  const rh = r * 0.22;
  const spokeAngles = [0, 51, 102, 153, 204, 255, 306];

  return (
    <g>
      <circle cx={cx} cy={cy} r={r}       fill="#0a1118" stroke="#1a2530" strokeWidth="1.5"/>
      <circle cx={cx} cy={cy} r={r - 1.5} fill="none"   stroke="#14202c" strokeWidth="1"/>
      <circle cx={cx} cy={cy} r={r - 3}   fill="none"   stroke="#1c2d3d" strokeWidth="0.75"/>
      <circle cx={cx} cy={cy} r={ri}       fill="#1e3248" stroke="#2a4560" strokeWidth="1.2"/>
      <circle cx={cx} cy={cy} r={rd}       fill="#1a2d40" stroke="#243d52" strokeWidth="0.8"/>
      <circle cx={cx} cy={cy} r={rd - 1.5} fill="#132030"/>
      <g style={driving ? {
        transformBox: "fill-box", transformOrigin: "center",
        animation: `${KF}-spinCW 0.42s linear infinite`,
      } : {}}>
        {spokeAngles.map(deg => {
          const a  = (deg * Math.PI) / 180;
          const x1 = cx + rh         * Math.cos(a);
          const y1 = cy + rh         * Math.sin(a);
          const x2 = cx + (ri - 1.5) * Math.cos(a);
          const y2 = cy + (ri - 1.5) * Math.sin(a);
          return (
            <g key={deg}>
              <line x1={x1+0.4} y1={y1+0.4} x2={x2+0.4} y2={y2+0.4}
                stroke="#0a1820" strokeWidth="2.2" strokeLinecap="round"/>
              <line x1={x1} y1={y1} x2={x2} y2={y2}
                stroke="#2e4a62" strokeWidth="1.8" strokeLinecap="round"/>
              <line x1={x1} y1={y1} x2={x2} y2={y2}
                stroke="#3a5e7a" strokeWidth="0.5" strokeLinecap="round"/>
            </g>
          );
        })}
      </g>
      <circle cx={cx} cy={cy} r={rh + 0.5} fill="#152230" stroke="#243d52" strokeWidth="1"/>
      <circle cx={cx} cy={cy} r={rh - 1}   fill="#1e3448"/>
      {[0,72,144,216,288].map(deg => {
        const a = (deg * Math.PI) / 180;
        return (
          <circle key={deg}
            cx={cx + (rh - 2) * Math.cos(a)}
            cy={cy + (rh - 2) * Math.sin(a)}
            r={0.9} fill="#2e4a62"
          />
        );
      })}
      <circle cx={cx} cy={cy} r={2.2} fill="#243d52"/>
      <circle cx={cx} cy={cy} r={1}   fill="#3a5e7a"/>
    </g>
  );
}

// ── Exhaust Clouds — positioned at stack SVG x217 ─────────────────────────
function ExhaustClouds() {
  return (
    <div style={{ position: "absolute", top: -18, left: 210, display: "flex", gap: 5 }}>
      {[0, 0.24, 0.48].map(d => (
        <div key={d} style={{
          width: 11, height: 11, borderRadius: "50%",
          background: "rgba(140,160,175,0.26)",
          animation: `${KF}-puffUp 0.82s ease-out infinite`,
          animationDelay: `${d}s`,
        }}/>
      ))}
    </div>
  );
}


// ── Trash Particles ────────────────────────────────────────────────────────
function TrashParticles({ cfg }) {
  const pts = [
    { x: 14, y: -40, r: -55, s: 4 }, { x: 30, y: -55, r: 75,  s: 3 },
    { x: -5, y: -44, r: 135, s: 5 }, { x: 46, y: -30, r: -85, s: 3 },
    { x: 20, y: -62, r: 42,  s: 4 }, { x: -9, y: -36, r: 165, s: 3 },
    { x: 40, y: -58, r: -32, s: 5 }, { x: 56, y: -40, r: 95,  s: 3 },
    { x: 8,  y: -48, r: -15, s: 3 }, { x: 62, y: -28, r: 118, s: 4 },
  ];
  return (
    <div style={{ position: "absolute", bottom: 92, left: 52, zIndex: 5, pointerEvents: "none" }}>
      {pts.map((p, i) => (
        <motion.div key={i}
          style={{
            position: "absolute",
            width: p.s, height: p.s,
            borderRadius: Math.abs(p.r) > 60 ? "50%" : 1.5,
            background: i % 2 === 0 ? cfg.hi : cfg.color,
          }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 0.9 }}
          animate={{ x: p.x, y: p.y, rotate: p.r, opacity: 0 }}
          transition={{ duration: 1.0, ease: "easeOut", delay: i * 0.038 }}
        />
      ))}
    </div>
  );
}

// ── Success Screen ─────────────────────────────────────────────────────────
function SuccessScreen({ cfg, item }) {
  return (
    <motion.div
      style={{
        position: "absolute", inset: 0, overflow: "hidden",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        background: "rgba(2,12,27,0.97)", gap: 10,
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.32 }}
    >
      {/* Confetti */}
      {Array.from({ length: 24 }, (_, i) => (
        <motion.div key={i}
          style={{
            position: "absolute",
            left: `${6 + (i * 43) % 88}%`, bottom: "3%",
            width: 3 + i % 3, height: 3 + i % 3,
            borderRadius: i % 3 === 0 ? "50%" : 1,
            background: i % 2 === 0 ? cfg.hi : cfg.color,
          }}
          initial={{ y: 0, opacity: 0.85, scale: 1 }}
          animate={{
            y: -(110 + i * 6), opacity: 0, scale: 0.4,
            x: (i % 2 === 0 ? -1 : 1) * (8 + (i * 9) % 22),
          }}
          transition={{ duration: 1.5 + (i % 5) * 0.22, delay: (i * 0.07) % 1.1, ease: "easeOut" }}
        />
      ))}

      {/* Outer ring */}
      <motion.div
        style={{ position: "absolute", width: 88, height: 88, borderRadius: "50%", border: `1px solid ${cfg.hi}1a` }}
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1,   opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.5, ease: "easeOut" }}
      />

      {/* Glow ring */}
      <motion.div
        style={{
          position: "absolute", width: 68, height: 68, borderRadius: "50%",
          border: `1px solid ${cfg.hi}30`, boxShadow: `0 0 24px ${cfg.hi}22`,
        }}
        initial={{ scale: 0.3, opacity: 0 }}
        animate={{ scale: 1,   opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.45, ease: "easeOut" }}
      />

      {/* Check circle */}
      <motion.div
        style={{
          position: "relative", zIndex: 2,
          width: 56, height: 56, borderRadius: "50%",
          display: "flex", alignItems: "center", justifyContent: "center",
          background: `radial-gradient(circle, ${cfg.hi}22 0%, ${cfg.hi}06 100%)`,
          border: `2px solid ${cfg.hi}50`,
          boxShadow: `0 0 36px ${cfg.hi}38, 0 0 80px ${cfg.hi}12`,
        }}
        initial={{ scale: 0, rotate: -25 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 290, damping: 20, delay: 0.08 }}
      >
        <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
          <motion.path
            d="M 5.5 15 L 12.5 22 L 24.5 8"
            stroke={cfg.hi} strokeWidth="3.5"
            strokeLinecap="round" strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.52, delay: 0.3, ease: "easeOut" }}
          />
        </svg>
      </motion.div>

      <motion.p
        style={{
          position: "relative", zIndex: 2, margin: 0,
          fontFamily: "monospace", fontSize: 19, fontWeight: 700,
          letterSpacing: "0.24em", textTransform: "uppercase", color: "#e2e8f0",
        }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.32 }}
      >
        Danke!
      </motion.p>

      <motion.p
        style={{
          position: "relative", zIndex: 2, margin: 0,
          fontFamily: "monospace", fontSize: 10,
          letterSpacing: "0.15em", textTransform: "uppercase",
          color: "rgba(148,163,184,0.5)",
        }}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.46, duration: 0.3 }}
      >
        {item ? `${item} korrekt entsorgt` : "Korrekt entsorgt"}
      </motion.p>
    </motion.div>
  );
}