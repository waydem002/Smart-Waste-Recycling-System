import { motion } from 'framer-motion';

export default function DetectionBox({ bbox }) {
  if (!bbox) return null;

  const [x1, y1, x2, y2] = bbox;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute border-2 border-emerald-400/70 shadow-[0_0_25px_rgba(52,211,153,0.35)] rounded-md"
      style={{
        left: `${x1}px`,
        top: `${y1}px`,
        width: `${x2 - x1}px`,
        height: `${y2 - y1}px`,
      }}
    >
      <div className="absolute -top-5 left-0 text-[10px] text-emerald-300 bg-black/50 px-2 py-1 rounded">
        detected
      </div>
    </motion.div>
  );
}