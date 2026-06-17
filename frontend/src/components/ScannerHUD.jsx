// src/components/ScannerHUD.jsx

import { motion } from 'framer-motion';

export default function ScannerHUD({
  advice,
  confidence,
}) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-b-[32px]">
      
      {/* CORNER FRAME */}

      <div className="absolute inset-0">
        <div className="absolute top-4 left-4 w-16 h-16 border-l-2 border-t-2 border-emerald-400/70 rounded-tl-2xl" />
        <div className="absolute top-4 right-4 w-16 h-16 border-r-2 border-t-2 border-emerald-400/70 rounded-tr-2xl" />
        <div className="absolute bottom-4 left-4 w-16 h-16 border-l-2 border-b-2 border-emerald-400/70 rounded-bl-2xl" />
        <div className="absolute bottom-4 right-4 w-16 h-16 border-r-2 border-b-2 border-emerald-400/70 rounded-br-2xl" />
      </div>

      {/* AI STATUS */}
      <div className="scan-line" />
      <div className="camera-glow" />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute top-5 left-5 px-4 py-2 rounded-2xl bg-black/40 backdrop-blur-xl border border-white/10"
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />

          <span className="text-xs tracking-[0.2em] text-emerald-300 uppercase">
            AI ACTIVE
          </span>
        </div>
      </motion.div>

      {/* DETECTION LABEL */}

      {advice && (
        <motion.div
          initial={{
            opacity: 0,
            y: 20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2"
        >
          <div className="px-5 py-3 rounded-2xl bg-black/50 backdrop-blur-xl border border-emerald-400/20 shadow-[0_0_25px_rgba(16,185,129,0.25)]">
            <p className="text-sm text-slate-300">
              Detected Object
            </p>

            <div className="flex items-center gap-3 mt-1">
              <h3 className="text-xl font-bold text-white capitalize">
                {advice.item}
              </h3>

              {confidence && (
                <span className="text-emerald-300 text-sm">
                  {Math.round(confidence * 100)}%
                </span>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}