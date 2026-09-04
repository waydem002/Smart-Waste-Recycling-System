// src/components/VoiceAssistant.jsx
import { useEffect, useRef, useState, useCallback } from "react";
import { Mic, MicOff, StopCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/* Locale map: UI language code -> BCP-47 locale */
const LOCALE_MAP = {
  de: "de-DE", fr: "fr-FR", es: "es-ES", tr: "tr-TR",
  it: "it-IT", nl: "nl-NL", pl: "pl-PL", pt: "pt-PT",
  ar: "ar-SA", en: "en-US", ru: "ru-RU", zh: "zh-CN", ja: "ja-JP",
};
const toSpeechLocale = (code) => LOCALE_MAP[code] ?? "en-US";

/* iOS detection */
const IS_IOS =
  /iP(hone|ad|od)/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

/* Build SpeechRecognition */
function buildRecognition(locale) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  const r = new SR();
  r.lang = locale;
  r.interimResults = !IS_IOS;
  r.maxAlternatives = 1;
  if (!IS_IOS) r.continuous = true;
  return r;
}

/* Waveform etc. */
const BAR_COUNT = 7;
const BAR_DELAYS = [0, 0.12, 0.06, 0.18, 0.03, 0.15, 0.09];
const BAR_HEIGHTS = {
  idle: () => 4,
  listening: (i) => 6 + Math.sin(i * 1.3) * 4,
  speaking: (i) => 4 + Math.cos(i * 0.9) * 3,
};

function WaveformBars({ mode }) {
  const active = mode !== "idle";
  return (
    <div className="flex items-center justify-center gap-[3px] h-8">
      {Array.from({ length: BAR_COUNT }, (_, i) => {
        const baseH = BAR_HEIGHTS[mode]?.(i) ?? 4;
        return (
          <motion.div
            key={i}
            className={`rounded-full transition-colors duration-300 ${
              mode === "listening"
                ? "bg-orange-500"
                : mode === "speaking"
                ? "bg-amber-400"
                : "bg-slate-700"
            }`}
            style={{ width: 3 }}
            animate={
              active
                ? {
                    height: [baseH, baseH * 2.8, baseH * 0.6, baseH * 2.2, baseH],
                    opacity: [0.6, 1, 0.7, 1, 0.6],
                  }
                : { height: 4, opacity: 0.3 }
            }
            transition={
              active
                ? {
                    duration: mode === "listening" ? 0.85 : 1.1,
                    repeat: Infinity,
                    delay: BAR_DELAYS[i],
                    ease: "easeInOut",
                  }
                : { duration: 0.4 }
            }
          />
        );
      })}
    </div>
  );
}

function MicOrb({ mode, onClick }) {
  const isListening = mode === "listening";
  const isSpeaking = mode === "speaking";
  const orbColor = isListening
    ? "from-orange-600/30 to-red-600/20 border-orange-500 shadow-[0_0_32px_rgba(249,115,22,0.6)]"
    : isSpeaking
    ? "from-amber-500/20 to-orange-600/10 border-amber-400/50 shadow-[0_0_28px_rgba(245,158,11,0.4)]"
    : "from-orange-500/20 to-orange-700/10 border-orange-500/50 shadow-[0_0_24px_rgba(249,115,22,0.35)] hover:shadow-[0_0_36px_rgba(249,115,22,0.6)]";

  return (
    <div className="relative flex items-center justify-center">
      {isListening &&
        [0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute rounded-full border border-orange-500/30"
            style={{ width: 88 + i * 24, height: 88 + i * 24 }}
            animate={{ scale: [1, 1.25, 1], opacity: [0.4, 0, 0.4] }}
            transition={{
              duration: 1.6,
              repeat: Infinity,
              delay: i * 0.45,
              ease: "easeInOut",
            }}
          />
        ))}
      <motion.button
        onClick={onClick}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.93 }}
        className={`relative z-10 w-20 h-20 rounded-full border bg-gradient-to-br
                    flex items-center justify-center transition-all duration-300 cursor-pointer ${orbColor}`}
      >
        <AnimatePresence mode="wait">
          {isListening ? (
            <motion.span
              key="mic-off"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <MicOff size={28} className="text-orange-200" />
            </motion.span>
          ) : isSpeaking ? (
            <motion.span
              key="stop"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <StopCircle size={28} className="text-amber-200" />
            </motion.span>
          ) : (
            <motion.span
              key="mic"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <Mic size={28} className="text-orange-100" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}

/* iOS language picker */
const LANG_OPTIONS = [
  { code: "en", label: "EN" },
  { code: "de", label: "DE" },
  { code: "tr", label: "TR" },
  { code: "ar", label: "AR" },
  { code: "fr", label: "FR" },
  { code: "es", label: "ES" },
  { code: "it", label: "IT" },
  { code: "nl", label: "NL" },
  { code: "pl", label: "PL" },
  { code: "pt", label: "PT" },
  { code: "ru", label: "RU" },
  { code: "zh", label: "ZH" },
  { code: "ja", label: "JA" },
];

function IOSLanguagePicker({ value, onChange }) {
  if (!IS_IOS) return null;
  return (
    <div className="flex items-center gap-2 flex-wrap justify-center mt-1">
      <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-slate-600">
        Speak in:
      </span>
      {LANG_OPTIONS.map(({ code, label }) => (
        <button
          key={code}
          onClick={() => onChange(code)}
          className={`px-2 py-0.5 rounded-md text-[10px] font-mono border transition-colors ${
            value === code
              ? "bg-orange-500/20 border-orange-400/50 text-orange-300"
              : "border-white/10 text-slate-500 hover:text-slate-300"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

const STATUS = {
  idle: { text: "Tap to ask a question", color: "text-slate-500" },
  listening: { text: "Listening…", color: "text-orange-400" },
  thinking: { text: "Processing…", color: "text-cyan-400" },
  speaking: { text: "Speaking response…", color: "text-amber-400" },
};

function StatusText({ mode }) {
  const { text, color } = STATUS[mode] ?? STATUS.idle;
  return (
    <AnimatePresence mode="wait">
      <motion.p
        key={mode}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.2 }}
        className={`text-[11px] font-mono tracking-[0.18em] uppercase text-center ${color}`}
      >
        {text}
      </motion.p>
    </AnimatePresence>
  );
}

function TranscriptBubble({ text, interim }) {
  const display = text || interim;
  return (
    <AnimatePresence>
      {display && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.97 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="w-full rounded-2xl border border-orange-500/10 bg-slate-900/60 px-4 py-3"
        >
          <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-orange-500/70 mb-1">
            {interim && !text ? "Hearing…" : "You said"}
          </p>
          <p
            className={`text-[13px] leading-relaxed ${
              interim && !text ? "text-slate-400 italic" : "text-slate-200"
            }`}
          >
            {display}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function NotSupported() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-6">
      <MicOff size={32} className="text-slate-600" />
      <p className="text-[12px] text-slate-500 leading-relaxed">
        Voice recognition is not supported in this browser.
        <br />
        Try Chrome or Edge for full voice support.
      </p>
    </div>
  );
}

/* Main component */
export default function VoiceAssistant({ socket, item, language = "en", location }) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const [supported] = useState(() => !!SR);

  const [iosLang, setIosLang] = useState(language);
  const [mode, setMode] = useState("idle");
  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");

  const recognitionRef = useRef(null);
  const itemRef = useRef(item);
  const activeUtterRef = useRef([]);
  const committedRef = useRef(false);
  const transcriptRef = useRef("");

  useEffect(() => {
    itemRef.current = item;
  }, [item]);

  /* Commit speech: send text + UI language hint to backend */
  const commitSpeech = useCallback(
    (text) => {
      if (!text.trim()) return;
      committedRef.current = true;

      // Explicitly use UI language (or iOS picker) as the "source language"
      const lang = IS_IOS ? iosLang : language;

      setMode("thinking");
      setTranscript(text);
      setInterim("");
      transcriptRef.current = "";

      socket.emit("chat_message", {
        item: itemRef.current ?? "waste",
        question: text.trim(),
        language: lang,  // backend uses this as a hint
        location,
      });

      try {
        recognitionRef.current?.stop();
      } catch (error) {
        void error;
      }
    },
    [socket, language, iosLang, location]
  );

  const startListening = useCallback(() => {
    const baseCode = IS_IOS ? iosLang : language;
    const locale = toSpeechLocale(baseCode);
    const recognition = buildRecognition(locale);
    if (!recognition) return;

    try {
      recognitionRef.current?.abort();
    } catch (error) {
      void error;
    }
    recognitionRef.current = recognition;
    transcriptRef.current = "";
    committedRef.current = false;

    recognition.onresult = (event) => {
      let interimAcc = "";
      let finalAcc = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const r = event.results[i];
        if (r.isFinal) finalAcc += r[0].transcript;
        else interimAcc += r[0].transcript;
      }

      if (interimAcc) setInterim(interimAcc);

      if (finalAcc) {
        const combined = (transcriptRef.current + " " + finalAcc).trim();
        transcriptRef.current = combined;
        setTranscript(combined);
        setInterim("");

        if (IS_IOS) {
          // On iOS, commit per utterance
          commitSpeech(combined);
        }
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "no-speech") return;
      console.warn("SpeechRecognition error:", event.error);
      setMode("idle");
      setInterim("");
    };

    recognition.onend = () => {
      setInterim("");
      if (!committedRef.current) {
        setMode((prev) => (prev === "listening" ? "idle" : prev));
      }
    };

    try {
      recognition.start();
      setMode("listening");
    } catch (err) {
      console.error("Recognition start error:", err);
    }
  }, [commitSpeech, language, iosLang]);

  useEffect(() => {
    const handleResponse = (data) => {
      const answer = data?.answer;
      if (!answer || !window.speechSynthesis) return;

      window.speechSynthesis.cancel();
      activeUtterRef.current = [];

      const utterance = new SpeechSynthesisUtterance(answer);
      activeUtterRef.current.push(utterance);

      // TTS language = UI language for this session
      const speakLang = toSpeechLocale(IS_IOS ? iosLang : language);
      utterance.lang  = speakLang;
      utterance.rate  = IS_IOS ? 0.9 : 1.0;
      utterance.pitch = 1.0;

      utterance.onstart = () => setMode("speaking");
      utterance.onend = () => {
        setMode("idle");
        committedRef.current = false;
        activeUtterRef.current = activeUtterRef.current.filter(
          (u) => u !== utterance
        );
      };
      utterance.onerror = (e) => {
        if (e.error !== "interrupted") console.warn("TTS error:", e.error);
        setMode("idle");
        committedRef.current = false;
        activeUtterRef.current = activeUtterRef.current.filter(
          (u) => u !== utterance
        );
      };

      // Slight delay before speak() to avoid clicks after cancel()
      setTimeout(
        () => window.speechSynthesis.speak(utterance),
        IS_IOS ? 250 : 180
      );
    };

    socket.on("chat_response", handleResponse);
    return () => socket.off("chat_response", handleResponse);
  }, [socket, language, iosLang]);

  useEffect(
    () => () => {
      window.speechSynthesis?.cancel();
      try {
        recognitionRef.current?.abort();
      } catch (error) {
        void error;
      }
    },
    []
  );

  const handleOrbClick = useCallback(() => {
    if (mode === "speaking") {
      window.speechSynthesis?.cancel();
      setMode("idle");
      committedRef.current = false;
      return;
    }

    if (mode === "thinking") return;

    if (mode === "listening") {
      const captured = transcriptRef.current || interim;
      if (captured.trim()) {
        commitSpeech(captured);
      } else {
        try {
          recognitionRef.current?.stop();
        } catch (error) {
          void error;
        }
        setMode("idle");
        setInterim("");
      }
      return;
    }

    window.speechSynthesis?.cancel();
    setTranscript("");
    setInterim("");
    transcriptRef.current = "";
    committedRef.current = false;

    startListening();
  }, [mode, interim, commitSpeech, startListening]);

  if (!supported) return <NotSupported />;

  return (
    <div className="flex flex-col items-center justify-between h-full gap-4 py-4 select-none">
      <div className="text-center space-y-1">
        <p className="text-[10px] font-mono uppercase tracking-[0.28em] text-slate-500">
          Voice Assistant
        </p>
        {item && (
          <p className="text-[11px] text-orange-400/80 font-mono tracking-wide">
            Focus: {item}
          </p>
        )}
        <IOSLanguagePicker
          value={iosLang}
          onChange={(c) => {
            setIosLang(c);
          }}
        />
        {IS_IOS && (
          <p className="text-[9px] font-mono text-slate-600 tracking-wide">
            Select your language above before speaking
          </p>
        )}
      </div>

      <div className="flex flex-col items-center gap-4">
        <MicOrb mode={mode} onClick={handleOrbClick} />
        <WaveformBars mode={mode} />
        <StatusText mode={mode} />
      </div>

      <div className="w-full px-1">
        <TranscriptBubble text={transcript} interim={interim} />
      </div>

      <p className="text-[9px] font-mono text-slate-700 tracking-wide text-center">
        {mode === "speaking"
          ? "Tap orb to stop"
          : mode === "listening" && !IS_IOS
          ? "Tap orb to send · or keep talking"
          : "Tap orb to speak · answer plays aloud"}
      </p>
    </div>
  );
}
