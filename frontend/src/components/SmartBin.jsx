import { motion, AnimatePresence } from 'framer-motion';

const BIN_CONFIG = {
  Brown: {
    body: 'from-[#4A3C2A] to-[#2D2416]',
    rim: 'from-[#5A4A3A] to-[#3D2E1E]',
    glow: 'rgba(180,120,60,0.35)',
    item: 'bg-amber-400',
    itemGlow: 'rgba(245,158,11,0.7)',
  },

  Blue: {
    body: 'from-[#1E4A7A] to-[#0D2D4A]',
    rim: 'from-[#2E5A8A] to-[#1D3D5A]',
    glow: 'rgba(59,130,246,0.35)',
    item: 'bg-sky-400',
    itemGlow: 'rgba(56,189,248,0.7)',
  },

  Yellow: {
    body: 'from-[#D4B02A] to-[#A48A1A]',
    rim: 'from-[#E4C02A] to-[#B49A1A]',
    glow: 'rgba(250,204,21,0.35)',
    item: 'bg-yellow-300',
    itemGlow: 'rgba(253,224,71,0.75)',
  },

  Black: {
    body: 'from-[#1A1A1A] to-[#0A0A0A]',
    rim: 'from-[#2A2A2A] to-[#151515]',
    glow: 'rgba(255,255,255,0.12)',
    item: 'bg-zinc-300',
    itemGlow: 'rgba(212,212,216,0.6)',
  },
};

export default function SmartBin({ name, active }) {
  const config = BIN_CONFIG[name] || BIN_CONFIG.Black;

  return (
    <motion.div
      className="relative flex flex-col items-center select-none"
      style={{ perspective: 1200 }}
      animate={
        active
          ? { y: [-2, -8, -2] }
          : { y: 0 }
      }
      transition={{
        duration: 2.4,
        ease: 'easeInOut',
      }}
    >
      {/* GLOW */}
      <motion.div
        className="absolute bottom-0 w-24 h-7 rounded-full blur-2xl"
        style={{ background: config.glow }}
        animate={
          active
            ? { opacity: 0.9, scaleX: 1.35 }
            : { opacity: 0.25, scaleX: 1 }
        }
        transition={{ duration: 1.2 }}
      />

      {/* FLOOR SHADOW */}
      <div className="absolute bottom-1 w-16 h-2 rounded-full bg-black/40 blur-md" />

      {/* BIN */}
      <div className="relative w-24 h-48 flex flex-col items-center">

        {/* ========================= */}
        {/* DROPPING ITEM (3 cycles) */}
        {/* ========================= */}
        <AnimatePresence>
          {active && (
            <motion.div
              key="drop-item"
              className="absolute z-40"
              style={{ left: '50%', top: '-40px' }}
              initial={{
                y: -80,
                opacity: 0,
                scale: 0.4,
                x: '-50%',
              }}
              animate={{
                y: [-80, 10, 85],
                opacity: [0, 1, 1, 0],
                scale: [0.4, 1, 1, 0.2],
                x: '-50%',
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 2.4,
                ease: 'easeInOut',
                repeat: 2,        // total of 3 drops (1 + 2 repeats)
                repeatType: 'loop',
              }}
            >
              <div
                className={`w-7 h-7 rounded-full ${config.item}`}
                style={{
                  boxShadow: `0 0 22px 6px ${config.itemGlow}`,
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ========================= */}
        {/* BIN LID (3 open/close cycles) */}
        {/* ========================= */}
        <motion.div
          className="absolute top-0 w-24 origin-top z-30"
          style={{ transformStyle: 'preserve-3d' }}
          animate={
            active
              ? { rotateX: [0, -85, -85, 0] }
              : { rotateX: 0 }
          }
          transition={{
            duration: 3.4,
            times: [0, 0.25, 0.75, 1],
            ease: 'easeInOut',
            repeat: active ? 2 : 0, // 3 full open/close cycles when active
            repeatType: 'loop',
          }}
        >
          {/* LID */}
          <div
            className={`
              h-6
              rounded-t-xl
              bg-gradient-to-b
              ${config.rim}
              border border-white/10
              shadow-md
              relative
              overflow-hidden
            `}
          >
            {/* HANDLE */}
            <div className="absolute left-1/2 top-1 w-8 h-2 -translate-x-1/2 bg-black/30 rounded-full" />

            {/* SHINE */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          </div>

          {/* HINGES */}
          <div className="flex justify-between px-5">
            <div className="w-2 h-2 bg-zinc-700 rounded-b-sm" />
            <div className="w-2 h-2 bg-zinc-700 rounded-b-sm" />
          </div>
        </motion.div>

        {/* ========================= */}
        {/* BIN RIM */}
        {/* ========================= */}
        <div
          className={`
            absolute
            top-5
            w-[5.5rem]
            h-4
            rounded-md
            border border-white/10
            bg-gradient-to-b
            ${config.rim}
            z-10
          `}
        />

        {/* ========================= */}
        {/* BIN BODY */}
        {/* ========================= */}
        <div
          className={`
            absolute
            top-9
            w-[5.25rem]
            h-[9.5rem]
            rounded-b-2xl
            border border-white/10
            overflow-hidden
            shadow-2xl
            bg-gradient-to-b
            ${config.body}
          `}
          style={{
            clipPath: 'polygon(0 0, 100% 0, 92% 100%, 8% 100%)',
          }}
        >
          {/* INNER DEPTH */}
          <div className="absolute inset-x-3 top-0 h-10 bg-black/60 rounded-b-xl" />

          {/* SIDE SHADING */}
          <div className="absolute left-0 top-0 w-4 h-full bg-black/20" />
          <div className="absolute right-0 top-0 w-4 h-full bg-black/15" />

          {/* VERTICAL HIGHLIGHT */}
          <div className="absolute left-3 top-4 bottom-4 w-[1px] bg-white/10" />

          {/* RECYCLE WATERMARK */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.06]">
            <svg
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M7 7L10 3L13 7"
                stroke="white"
                strokeWidth="2"
              />
              <path
                d="M17 17L14 21L11 17"
                stroke="white"
                strokeWidth="2"
              />
              <path
                d="M5 14H2L4.5 10"
                stroke="white"
                strokeWidth="2"
              />
              <path
                d="M19 10H22L19.5 14"
                stroke="white"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>

        {/* BASE */}
        <div className="absolute bottom-4 w-[5.8rem] h-1.5 bg-black/30 rounded-full" />

        {/* WHEELS */}
        <div className="absolute bottom-0 left-6 w-4 h-4 rounded-full bg-zinc-800 border border-zinc-600" />
        <div className="absolute bottom-0 right-6 w-4 h-4 rounded-full bg-zinc-800 border border-zinc-600" />
      </div>
    </motion.div>
  );
}