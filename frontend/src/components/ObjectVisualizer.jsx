// src/components/ObjectVisualizer.jsx
import { motion } from "framer-motion";

const objectConfigs = {
  // Fruits
  "banana": { emoji: "🍌", color: "#facc15" },          
  "apple": { emoji: "🍎", color: "#ef4444" },           
  "orange": { emoji: "🍊", color: "#f97316" },          
  "food leftovers": { emoji: "🪱", color: "#854d0e" },

  // Containers & Packaging
  "plastic bottle": { emoji: "🥤", color: "#38bdf8" }, 
  "glass bottle": { emoji: "🍾", color: "#2dd4bf" },          
  "glass jar": { emoji: "🫙", color: "#2dd4bf" },
  "aluminum can": { emoji: "🥫", color: "#f59e0b" },    
  "wine glass": { emoji: "🍷", color: "#f43f5e" },

  // Household Residual Waste (Black Bin)
  "ceramic mug": { emoji: "☕", color: "#64748b" },           
  "cleaning brush": { emoji: "🧹", color: "#a78bfa" },
  "flower vase": { emoji: "⚱️", color: "#475569" },          
  "eyeglasses": { emoji: "👓", color: "#475569" },           
  "laptop bag": { emoji: "💼", color: "#64748b" },           

  // Tech / Paper / Core
  "smartphone": { emoji: "📱", color: "#818cf8" },
  "paper sheet": { emoji: "📄", color: "#e2e8f0" },
  "cardboard box": { emoji: "📦", color: "#d97706" },
  "battery": { emoji: "🔋", color: "#4ade80" },
  "clothing": { emoji: "👕", color: "#6366f1" },
  "landfill trash": { emoji: "🗑️", color: "#64748b" }
};

// Precise ordering check list
const keywordOrder = [
  "plastic bottle",
  "glass bottle",
  "aluminum can",
  "food leftovers",
  "wine glass",
  "paper sheet",
  "glass jar",
  "landfill trash",
  "smartphone",
  "cleaning brush",
  "ceramic mug",
  "flower vase",
  "eyeglasses",
  "battery",
  "laptop bag",
  "cardboard box",
  "clothing",
  "banana",
  "apple",
  "orange"
];

function resolveConfig(rawItem) {
  if (!rawItem) return { emoji: "♻️", color: "#34d399" };
  const key = rawItem.toLowerCase().trim();

  // 1. Direct Exact Match Pass
  if (objectConfigs[key]) {
    return objectConfigs[key];
  }

  // 2. Priority Substring Pass
  for (const kw of keywordOrder) {
    if (key.includes(kw) || key.includes(`${kw}s`)) {
      return objectConfigs[kw];
    }
  }

  // 3. Fallback
  return { emoji: "♻️", color: "#34d399" };
}

export default function ObjectVisualizer({ item = "" }) {
  const config = resolveConfig(item);

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <motion.div
        className="absolute w-72 h-72 rounded-full"
        style={{
          background: `radial-gradient(circle, ${config.color}25 0%, transparent 70%)`,
        }}
        animate={{ scale: [0.9, 1.12, 0.9] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className="relative z-10 text-[150px] drop-shadow-[0_20px_35px_rgba(0,0,0,0.5)] select-none"
        style={{ color: config.color }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 14 }}
      >
        {config.emoji}
      </motion.div>
    </div>
  );
}