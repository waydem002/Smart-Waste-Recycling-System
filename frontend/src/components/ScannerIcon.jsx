import React from "react";
import { motion } from "framer-motion";

export default function ScannerIcon() {
  return (
    <div className="relative w-12 h-12 flex items-center justify-center">
      
      {/* rotating ring */}
      <motion.div
        className="absolute w-full h-full border-2 border-emerald-400/30 rounded-xl"
        animate={{ rotate: 360 }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
      />

      {/* scanning beam */}
      <motion.div
        className="absolute w-6 h-6 bg-emerald-400/40 rounded-md"
        animate={{
          y: [-10, 10, -10],
          opacity: [0.4, 1, 0.4],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
        }}
      />

      {/* center dot */}
      <div className="w-2.5 h-2.5 bg-emerald-300 rounded-full shadow-lg shadow-emerald-400/50" />
    </div>
  );
}