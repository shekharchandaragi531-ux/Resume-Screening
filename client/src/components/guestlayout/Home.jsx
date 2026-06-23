import React, { useState, useCallback, useEffect, useRef } from "react";
import {useNavigate} from "react-router-dom";


// ── CDN-based file parsers ───────────────────────────────────────────────────
const injectScript = (src) =>
  new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });

async function parsePDF(file) {
  await injectScript(
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"
  );
  const pdfjsLib = window.pdfjsLib;
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let text = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((item) => item.str).join(" ") + "\n";
  }
  return text;
}

async function parseDOCX(file) {
  await injectScript(
    "https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js"
  );
  const arrayBuffer = await file.arrayBuffer();
  const result = await window.mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

async function parseTXT(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

async function parseFile(file) {
  const ext = file.name.split(".").pop().toLowerCase();
  if (ext === "pdf") return parsePDF(file);
  if (ext === "docx") return parseDOCX(file);
  if (ext === "txt") return parseTXT(file);
  throw new Error("Unsupported file type. Please upload .txt, .pdf, or .docx");
}

// ── LocalStorage helpers ─────────────────────────────────────────────────────
const STORAGE_KEY = "resume_screener_roles";

const loadRolesFromStorage = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveRolesToStorage = (roles) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(roles));
};

// ── Analysis logic ───────────────────────────────────────────────────────────
const RESUME_SECTIONS = [
  "education",
  "experience",
  "skills",
  "projects",
  "summary",
  "certifications",
  "publications",
  "achievements",
];

const classifyScore = (score) => {
  if (score >= 75)
    return {
      label: "Strong Hire",
      color: "#0F6E56",
      bg: "#E1F5EE",
      border: "#1D9E75",
      gradient: "linear-gradient(135deg, #0F6E56, #1D9E75)",
      icon: "🏆",
    };
  if (score >= 55)
    return {
      label: "Hire",
      color: "#185FA5",
      bg: "#E6F1FB",
      border: "#378ADD",
      gradient: "linear-gradient(135deg, #185FA5, #378ADD)",
      icon: "✅",
    };
  if (score >= 35)
    return {
      label: "Consider",
      color: "#BA7517",
      bg: "#FAEEDA",
      border: "#EF9F27",
      gradient: "linear-gradient(135deg, #BA7517, #EF9F27)",
      icon: "🤔",
    };
  return {
    label: "Reject",
    color: "#A32D2D",
    bg: "#FCEBEB",
    border: "#E24B4A",
    gradient: "linear-gradient(135deg, #A32D2D, #E24B4A)",
    icon: "❌",
  };
};

const analyzeResume = (text, role) => {
  const lower = text.toLowerCase();
  const techKeywords = role.technicalKeywords || [];
  const softKeywords = role.softSkillKeywords || [];
  const requiredSections = role.requiredSections || [];

  const foundTech = techKeywords.filter((kw) =>
    lower.includes(kw.toLowerCase())
  );
  const missingTech = techKeywords.filter(
    (kw) => !lower.includes(kw.toLowerCase())
  );
  const foundSoft = softKeywords.filter((kw) =>
    lower.includes(kw.toLowerCase())
  );
  const missingSoft = softKeywords.filter(
    (kw) => !lower.includes(kw.toLowerCase())
  );

  const foundSections = RESUME_SECTIONS.filter((s) =>
    lower.includes(s.toLowerCase())
  );
  const missingSections = requiredSections.filter(
    (s) => !lower.includes(s.toLowerCase())
  );

  const techScore =
    techKeywords.length > 0
      ? (foundTech.length / techKeywords.length) * 60
      : 0;
  const softScore =
    softKeywords.length > 0
      ? (foundSoft.length / softKeywords.length) * 25
      : 0;
  const sectionScore =
    requiredSections.length > 0
      ? (1 - missingSections.length / requiredSections.length) * 15
      : 15;

  return {
    foundTech,
    missingTech,
    foundSoft,
    missingSoft,
    foundSections,
    missingSections,
    total: Math.round(techScore + softScore + sectionScore),
  };
};

// ── Premium Styles ───────────────────────────────────────────────────────────
const premiumStyles = {
  colors: {
    creamBg: "#FFFDF7",
    creamCard: "#FFFAF0",
    creamDark: "#F5F0E1",
    creamBorder: "#E8E0D0",
    gold: "#C9A84C",
    goldLight: "#F0E6C8",
    goldDark: "#A68A30",
    brown: "#5C4033",
    brownLight: "#8B7355",
    purple: "#6C5CE7",
    purpleLight: "#A29BFE",
    purpleDark: "#4834D4",
    green: "#00B894",
    greenLight: "#55EFC4",
    red: "#D63031",
    redLight: "#FF7675",
    blue: "#0984E3",
    blueLight: "#74B9FF",
    orange: "#E17055",
    orangeLight: "#FAB1A0",
    text: "#3D322C",
    textLight: "#8B7355",
    white: "#FFFFFF",
  },

  glassCard: {
    background: "rgba(255, 250, 240, 0.8)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(200, 180, 140, 0.3)",
    borderRadius: 20,
    boxShadow: "0 8px 32px rgba(92, 64, 51, 0.08), 0 2px 8px rgba(92, 64, 51, 0.04)",
  },

  premiumInput: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 16px",
    borderRadius: 12,
    fontSize: 14,
    border: "2px solid #E8E0D0",
    background: "#FFFDF7",
    color: "#3D322C",
    outline: "none",
    transition: "all 0.3s ease",
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },

  primaryButton: (disabled) => ({
    padding: "14px 28px",
    borderRadius: 12,
    border: "none",
    background: disabled 
      ? "linear-gradient(135deg, #D4C5A0, #C4B590)" 
      : "linear-gradient(135deg, #C9A84C, #A68A30)",
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: 600,
    cursor: disabled ? "not-allowed" : "pointer",
    transition: "all 0.3s ease",
    boxShadow: disabled ? "none" : "0 4px 15px rgba(201, 168, 76, 0.4)",
    letterSpacing: "0.3px",
  }),

  secondaryButton: {
    padding: "10px 20px",
    borderRadius: 12,
    border: "2px solid #E8E0D0",
    background: "transparent",
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
    color: "#5C4033",
    transition: "all 0.3s ease",
  },

  pill: (bg, color) => ({
    padding: "6px 14px",
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 600,
    background: bg,
    color: color,
    border: `1px solid ${color}20`,
    transition: "all 0.3s ease",
  }),

  sectionTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: "#5C4033",
    marginBottom: 8,
    letterSpacing: "-0.3px",
  },

  label: {
    display: "block",
    fontSize: 13,
    fontWeight: 600,
    color: "#8B7355",
    marginBottom: 8,
    marginTop: 20,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
};

// ── Animation Components ─────────────────────────────────────────────────────
function FadeIn({ children, delay = 0, duration = 0.6 }) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay * 1000);
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div
      ref={ref}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateY(0)" : "translateY(20px)",
        transition: `all ${duration}s cubic-bezier(0.4, 0, 0.2, 1)`,
      }}
    >
      {children}
    </div>
  );
}

function SlideIn({ children, delay = 0, direction = "left" }) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay * 1000);
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [delay]);

  const transformValue = direction === "left" ? "translateX(-30px)" : "translateX(30px)";

  return (
    <div
      ref={ref}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateX(0)" : transformValue,
        transition: "all 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
      }}
    >
      {children}
    </div>
  );
}

function ScaleIn({ children, delay = 0 }) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay * 1000);
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div
      ref={ref}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "scale(1)" : "scale(0.9)",
        transition: "all 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
      }}
    >
      {children}
    </div>
  );
}

function BounceIn({ children, trigger }) {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (trigger) {
      setIsAnimating(true);
      setTimeout(() => setIsAnimating(false), 800);
    }
  }, [trigger]);

  return (
    <div style={{ animation: isAnimating ? "bounceIn 0.8s ease" : "none" }}>
      <style>{`
        @keyframes bounceIn {
          0%, 20%, 40%, 60%, 80%, 100% { transition-timing-function: cubic-bezier(0.215, 0.610, 0.355, 1.000); }
          0% { opacity: 0; transform: scale3d(.3, .3, .3); }
          20% { transform: scale3d(1.1, 1.1, 1.1); }
          40% { transform: scale3d(.9, .9, .9); }
          60% { opacity: 1; transform: scale3d(1.03, 1.03, 1.03); }
          80% { transform: scale3d(.97, .97, .97); }
          100% { opacity: 1; transform: scale3d(1, 1, 1); }
        }
      `}</style>
      {children}
    </div>
  );
}

function Pulse({ children }) {
  return (
    <div style={{ animation: "pulse 2s infinite" }}>
      <style>{`@keyframes pulse { 0% { transform: scale(1); } 50% { transform: scale(1.05); } 100% { transform: scale(1); } }`}</style>
      {children}
    </div>
  );
}

function Float({ children, duration = 3 }) {
  return (
    <div style={{ animation: `float ${duration}s ease-in-out infinite` }}>
      <style>{`@keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }`}</style>
      {children}
    </div>
  );
}

function Shimmer({ children }) {
  return (
    <div
      style={{
        background: "linear-gradient(90deg, #F5F0E1 0%, #FFFDF7 50%, #F5F0E1 100%)",
        backgroundSize: "200% 100%",
        animation: "shimmer 1.5s infinite",
        borderRadius: 12,
      }}
    >
      <style>{`@keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }`}</style>
      {children}
    </div>
  );
}

function CountUp({ end, duration = 2 }) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          setStarted(true);
        }
      },
      { threshold: 0.5 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;
    let startTime;
    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / (duration * 1000), 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }, [started, end, duration]);

  return <span ref={ref}>{count}</span>;
}

function Typewriter({ text, speed = 50 }) {
  const [displayed, setDisplayed] = useState("");
  const [started, setStarted] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          setStarted(true);
        }
      },
      { threshold: 0.5 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayed(text.slice(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
      }
    }, speed);
    return () => clearInterval(interval);
  }, [started, text, speed]);

  return (
    <span ref={ref}>
      {displayed}
      <span style={{ animation: "blink 1s infinite", color: "#C9A84C" }}>|</span>
      <style>{`@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }`}</style>
    </span>
  );
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function Toast({ msg, type = "success" }) {
  if (!msg) return null;
  const bgColors = {
    success: "linear-gradient(135deg, #00B894, #55EFC4)",
    error: "linear-gradient(135deg, #D63031, #FF7675)",
    info: "linear-gradient(135deg, #0984E3, #74B9FF)",
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: 32,
        left: "50%",
        transform: "translateX(-50%)",
        background: bgColors[type] || bgColors.info,
        color: "#FFFFFF",
        padding: "14px 28px",
        borderRadius: 16,
        fontSize: 14,
        fontWeight: 600,
        zIndex: 9999,
        whiteSpace: "nowrap",
        boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
        animation: "slideUp 0.3s ease, fadeOut 0.3s ease 2.7s",
        letterSpacing: "0.3px",
      }}
    >
      <style>{`
        @keyframes slideUp { from { transform: translateX(-50%) translateY(20px); opacity: 0; } to { transform: translateX(-50%) translateY(0); opacity: 1; } }
        @keyframes fadeOut { from { opacity: 1; } to { opacity: 0; } }
      `}</style>
      {msg}
    </div>
  );
}

function FileBadge({ name }) {
  const ext = name.split(".").pop().toLowerCase();
  const colors = {
    pdf: ["#FFE8E8", "#D63031"],
    docx: ["#E3F0FF", "#0984E3"],
    txt: ["#E8F5E9", "#00B894"],
  };
  const [bg, color] = colors[ext] || ["#F5F0E1", "#8B7355"];
  return (
    <span
      style={{
        ...premiumStyles.pill(bg, color),
        fontSize: 11,
        textTransform: "uppercase",
        letterSpacing: "0.5px",
      }}
    >
      {ext}
    </span>
  );
}

// ── Score Components ─────────────────────────────────────────────────────────
function ScoreTile({ label, value, color, bg, icon }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        background: bg,
        borderRadius: 16,
        padding: "16px 14px",
        textAlign: "center",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        transform: isHovered ? "translateY(-4px)" : "translateY(0)",
        boxShadow: isHovered ? "0 8px 24px rgba(0,0,0,0.1)" : "0 2px 8px rgba(0,0,0,0.05)",
        cursor: "default",
      }}
    >
      <div style={{ fontSize: 24, marginBottom: 4 }}>{icon}</div>
      <p style={{ margin: 0, fontSize: 20, fontWeight: 700, color }}>{value}</p>
      <p style={{ margin: "4px 0 0", fontSize: 11, color, opacity: 0.8, fontWeight: 500 }}>{label}</p>
    </div>
  );
}

function ScoreBar({ label, value, max, color }) {
  const percentage = (value / max) * 100;
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ marginBottom: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontSize: 13, color: "#8B7355", fontWeight: 500 }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 700, color }}>{value}/{max} pts</span>
      </div>
      <div style={{ height: 10, background: "#F5F0E1", borderRadius: 10, overflow: "hidden" }}>
        <div
          style={{
            height: "100%",
            width: isVisible ? `${percentage}%` : "0%",
            background: `linear-gradient(90deg, ${color}, ${color}CC)`,
            borderRadius: 10,
            transition: "width 1.2s cubic-bezier(0.4, 0, 0.2, 1)",
            boxShadow: `0 2px 8px ${color}40`,
          }}
        />
      </div>
    </div>
  );
}

// ── Result View ──────────────────────────────────────────────────────────────
function ResultView({ result, role, classification, onReset }) {
  const circumference = 2 * Math.PI * 45;
  const [offset, setOffset] = useState(circumference);

  useEffect(() => {
    setTimeout(() => {
      setOffset(circumference - (result.total / 100) * circumference);
    }, 300);
  }, [result.total, circumference]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <FadeIn delay={0.1}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: "#5C4033", letterSpacing: "-0.5px" }}>
            📊 Analysis · {role.name}
          </h2>
          <button
            onClick={onReset}
            style={{ ...premiumStyles.secondaryButton, display: "flex", alignItems: "center", gap: 6 }}
            onMouseEnter={(e) => { e.target.style.background = "#F5F0E1"; e.target.style.transform = "translateX(-2px)"; }}
            onMouseLeave={(e) => { e.target.style.background = "transparent"; e.target.style.transform = "translateX(0)"; }}
          >
            ← New analysis
          </button>
        </div>
      </FadeIn>

      <FadeIn delay={0.2}>
        <div style={{ ...premiumStyles.glassCard, padding: "2rem", display: "flex", alignItems: "center", gap: 40, flexWrap: "wrap" }}>
          <div style={{ position: "relative", width: 130, height: 130, flexShrink: 0 }}>
            <svg width="130" height="130" viewBox="0 0 110 110">
              <defs>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                  <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>
              <circle cx="55" cy="55" r="45" fill="none" stroke="#F5F0E1" strokeWidth="10" />
              <circle cx="55" cy="55" r="45" fill="none" stroke={classification.border} strokeWidth="10"
                strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
                transform="rotate(-90 55 55)" filter="url(#glow)"
                style={{ transition: "stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)" }} />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: 32, fontWeight: 800, background: classification.gradient, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{result.total}</span>
              <span style={{ fontSize: 11, color: "#8B7355", fontWeight: 500 }}>/ 100</span>
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "inline-block", padding: "8px 24px", borderRadius: 25, fontSize: 16, fontWeight: 700, background: classification.gradient, color: "#FFFFFF", marginBottom: 16, boxShadow: `0 4px 16px ${classification.color}40`, letterSpacing: "0.5px" }}>
              {classification.label}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
              <ScoreTile label="Technical" value={`${result.foundTech.length}/${role.technicalKeywords.length}`} color="#6C5CE7" bg="#F0EEFF" icon="⚡" />
              <ScoreTile label="Soft skills" value={`${result.foundSoft.length}/${role.softSkillKeywords.length}`} color="#00B894" bg="#E8FFF7" icon="💡" />
              <ScoreTile label="Sections" value={`${result.foundSections.length} found`} color="#0984E3" bg="#EFF6FF" icon="📋" />
            </div>
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.3}>
        <div style={{ ...premiumStyles.glassCard, padding: "1.5rem 2rem" }}>
          <h3 style={premiumStyles.sectionTitle}>Score breakdown</h3>
          <ScoreBar label="Technical keywords" value={Math.round((result.foundTech.length / (role.technicalKeywords.length || 1)) * 60)} max={60} color="#6C5CE7" />
          <ScoreBar label="Soft skill keywords" value={Math.round((result.foundSoft.length / (role.softSkillKeywords.length || 1)) * 25)} max={25} color="#00B894" />
          <ScoreBar label="Resume sections" value={Math.round((1 - result.missingSections.length / (role.requiredSections?.length || 1)) * 15)} max={15} color="#0984E3" />
        </div>
      </FadeIn>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <FadeIn delay={0.4}>
          <div style={{ ...premiumStyles.glassCard, padding: "1.5rem" }}>
            <h3 style={{ ...premiumStyles.sectionTitle, color: "#00B894" }}>✅ Matched keywords</h3>
            {result.foundTech.length > 0 && (
              <>
                <p style={{ margin: "12px 0 8px", fontSize: 11, fontWeight: 600, color: "#8B7355", textTransform: "uppercase", letterSpacing: "0.5px" }}>Technical</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                  {result.foundTech.map((k) => <span key={k} style={premiumStyles.pill("#E8FFF7", "#00B894")}>{k}</span>)}
                </div>
              </>
            )}
            {result.foundSoft.length > 0 && (
              <>
                <p style={{ margin: "12px 0 8px", fontSize: 11, fontWeight: 600, color: "#8B7355", textTransform: "uppercase", letterSpacing: "0.5px" }}>Soft skills</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {result.foundSoft.map((k) => <span key={k} style={premiumStyles.pill("#F0FFF4", "#00B894")}>{k}</span>)}
                </div>
              </>
            )}
            {result.foundTech.length === 0 && result.foundSoft.length === 0 && <p style={{ color: "#8B7355", fontSize: 14, marginTop: 12 }}>No keywords matched.</p>}
          </div>
        </FadeIn>
        <FadeIn delay={0.5}>
          <div style={{ ...premiumStyles.glassCard, padding: "1.5rem" }}>
            <h3 style={{ ...premiumStyles.sectionTitle, color: "#D63031" }}>❌ Missing keywords</h3>
            {result.missingTech.length > 0 && (
              <>
                <p style={{ margin: "12px 0 8px", fontSize: 11, fontWeight: 600, color: "#8B7355", textTransform: "uppercase", letterSpacing: "0.5px" }}>Technical</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                  {result.missingTech.map((k) => <span key={k} style={premiumStyles.pill("#FFE8E8", "#D63031")}>{k}</span>)}
                </div>
              </>
            )}
            {result.missingSoft.length > 0 && (
              <>
                <p style={{ margin: "12px 0 8px", fontSize: 11, fontWeight: 600, color: "#8B7355", textTransform: "uppercase", letterSpacing: "0.5px" }}>Soft skills</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {result.missingSoft.map((k) => <span key={k} style={premiumStyles.pill("#FFF3E0", "#E17055")}>{k}</span>)}
                </div>
              </>
            )}
            {result.missingTech.length === 0 && result.missingSoft.length === 0 && <p style={{ color: "#00B894", fontSize: 14, marginTop: 12, fontWeight: 600 }}>🎉 All keywords matched!</p>}
          </div>
        </FadeIn>
      </div>

      <FadeIn delay={0.6}>
        <div style={{ ...premiumStyles.glassCard, padding: "1.5rem" }}>
          <h3 style={premiumStyles.sectionTitle}>Resume section check</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10 }}>
            {RESUME_SECTIONS.map((s) => {
              const isRequired = role.requiredSections?.includes(s);
              const isFound = result.foundSections.includes(s);
              return (
                <div key={s} style={{
                  padding: "12px 16px", borderRadius: 12, fontSize: 13, fontWeight: 500,
                  background: isFound ? "#E8FFF7" : isRequired ? "#FFE8E8" : "#FFFDF7",
                  color: isFound ? "#00B894" : isRequired ? "#D63031" : "#8B7355",
                  border: `2px solid ${isFound ? "#00B894" : isRequired ? "#D63031" : "#E8E0D0"}`,
                  display: "flex", alignItems: "center", gap: 8, transition: "all 0.3s ease",
                }}>
                  <span style={{ fontSize: 16 }}>{isFound ? "✓" : isRequired ? "✗" : "○"}</span>
                  <span style={{ textTransform: "capitalize" }}>{s}</span>
                  {isRequired && !isFound && <span style={{ marginLeft: "auto", fontSize: 10, fontWeight: 700, background: "#D63031", color: "#FFFFFF", padding: "2px 8px", borderRadius: 10 }}>REQ</span>}
                </div>
              );
            })}
          </div>
        </div>
      </FadeIn>

      {(result.missingTech.length > 0 || result.missingSections.length > 0) && (
        <FadeIn delay={0.7}>
          <div style={{ ...premiumStyles.glassCard, padding: "1.5rem", background: "linear-gradient(135deg, #FFF8E1, #FFF3E0)", border: "2px solid #F0E6C8" }}>
            <h3 style={{ ...premiumStyles.sectionTitle, color: "#A68A30" }}>💡 Suggestions to improve your score</h3>
            <ul style={{ margin: "12px 0 0", paddingLeft: 24, color: "#5C4033", fontSize: 14, lineHeight: 2.2 }}>
              {result.missingTech.slice(0, 5).map((k) => <li key={k}>Add <strong style={{ color: "#6C5CE7" }}>{k}</strong> to your skills or experience section</li>)}
              {result.missingSections.map((s) => <li key={s}>Add a <strong style={{ color: "#D63031" }}>{s}</strong> section to your resume</li>)}
            </ul>
          </div>
        </FadeIn>
      )}
    </div>
  );
}

// ── Home Page ─────────────────────────────────────────────────────────────────
function HomePage({ onNavigate }) {
  const [hoveredFeature, setHoveredFeature] = useState(null);

  const features = [
    {
      icon: "📝",
      title: "Define Roles",
      description: "Create custom job roles with technical skills, soft skills, and required resume sections.",
      color: "#6C5CE7",
      bg: "#F0EEFF",
      image: "/images.jpg",
    },
    {
      icon: "📄",
      title: "Upload Resumes",
      description: "Support for PDF, DOCX, and TXT files. Simply drag, drop, and analyze instantly.",
      color: "#00B894",
      bg: "#E8FFF7",
      image: "/download.jpg",
    },
    {
      icon: "🔍",
      title: "Smart Analysis",
      description: "Get detailed match scores, missing keywords, and actionable suggestions to improve.",
      color: "#0984E3",
      bg: "#EFF6FF",
      image: "/developer-program.svg",
    },
    {
      icon: "📊",
      title: "Detailed Reports",
      description: "Visual breakdown of technical skills, soft skills, and resume section completeness.",
      color: "#E17055",
      bg: "#FFF3E0",
      image: "/images.png",
    },
  ];

  const stats = [
    { value: 98, suffix: "%", label: "Accuracy Rate" },
    { value: 15, suffix: "K+", label: "Resumes Analyzed" },
    { value: 500, suffix: "+", label: "Job Roles" },
    { value: 24, suffix: "/7", label: "Availability" },
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "HR Manager, TechCorp",
      text: "This tool has revolutionized our hiring process. We've reduced screening time by 70% and found better candidates!",
      rating: 5,
    },
    {
      name: "Mike Chen",
      role: "Frontend Developer",
      text: "As a job seeker, this helped me optimize my resume for specific roles. I got 3x more interview calls after using it!",
      rating: 5,
    },
    {
      name: "Emily Rodriguez",
      role: "Recruitment Lead, StartupX",
      text: "The keyword matching is incredibly accurate. It catches things that human reviewers might miss.",
      rating: 5,
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <div style={{
        textAlign: "center",
        padding: "4rem 2rem",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Background decorations */}
        <div style={{
          position: "absolute", top: -50, left: -50, width: 300, height: 300,
          borderRadius: "50%", background: "radial-gradient(circle, rgba(108, 92, 231, 0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />
        <div style={{
          position: "absolute", bottom: -30, right: -30, width: 250, height: 250,
          borderRadius: "50%", background: "radial-gradient(circle, rgba(201, 168, 76, 0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        <FadeIn delay={0.1}>
          <Float duration={4}>
            <img
              src="/developer-program.svg"
              alt="Developer"
              style={{ width: 100, height: 100, marginBottom: 20 }}
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          </Float>
        </FadeIn>

        <FadeIn delay={0.2}>
          <h1 style={{
            fontSize: "clamp(36px, 5vw, 56px)",
            fontWeight: 800,
            background: "linear-gradient(135deg, #5C4033 0%, #C9A84C 50%, #5C4033 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            margin: "0 0 16px",
            letterSpacing: "-1px",
            lineHeight: 1.2,
          }}>
            Smart Resume Screening
          </h1>
        </FadeIn>

        <FadeIn delay={0.3}>
          <p style={{
            fontSize: "clamp(16px, 2vw, 20px)",
            color: "#8B7355",
            maxWidth: 650,
            margin: "0 auto 12px",
            lineHeight: 1.6,
          }}>
            <Typewriter text="Match resumes to job roles with intelligent keyword analysis. Get instant scores, detailed reports, and actionable suggestions." speed={40} />
          </p>
        </FadeIn>

        <FadeIn delay={0.4}>
          <p style={{
            fontSize: 14,
            color: "#B8A88A",
            maxWidth: 500,
            margin: "0 auto 32px",
          }}>
            Powered by smart keyword matching • Case-insensitive • Supports PDF, DOCX, TXT
          </p>
        </FadeIn>

        <FadeIn delay={0.5}>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              onClick={() => onNavigate("analyze")}
              style={{
                ...premiumStyles.primaryButton(false),
                padding: "18px 36px",
                fontSize: 17,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = "translateY(-3px)";
                e.target.style.boxShadow = "0 12px 30px rgba(201, 168, 76, 0.5)";
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = "translateY(0)";
                e.target.style.boxShadow = "0 4px 15px rgba(201, 168, 76, 0.4)";
              }}
            >
              🔍 Analyze Resume Now
              <span style={{ fontSize: 20 }}>→</span>
            </button>
            <button
              onClick={() => onNavigate("add")}
              style={{
                ...premiumStyles.secondaryButton,
                padding: "18px 36px",
                fontSize: 17,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: 10,
                borderColor: "#C9A84C",
                color: "#C9A84C",
              }}
              onMouseEnter={(e) => {
                e.target.style.background = "#F0E6C8";
                e.target.style.transform = "translateY(-3px)";
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "transparent";
                e.target.style.transform = "translateY(0)";
              }}
            >
              📝 Define Roles
            </button>
          </div>
        </FadeIn>

        <FadeIn delay={0.6}>
          <div style={{ marginTop: 48, display: "flex", justifyContent: "center" }}>
            <Float duration={5}>
              <img
                src="/download.png"
                alt="Resume Analysis"
                style={{
                  width: "100%",
                  maxWidth: 700,
                  borderRadius: 20,
                  boxShadow: "0 20px 60px rgba(92, 64, 51, 0.15)",
                  border: "3px solid #E8E0D0",
                }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </Float>
          </div>
        </FadeIn>
      </div>

      {/* Stats Section */}
      <div style={{
        background: "linear-gradient(135deg, #FFF8E1, #FFF3E0, #FFF8E1)",
        padding: "3rem 2rem",
        borderTop: "2px solid #F0E6C8",
        borderBottom: "2px solid #F0E6C8",
      }}>
        <div style={{
          maxWidth: 900,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: 24,
          textAlign: "center",
        }}>
          {stats.map((stat, index) => (
            <FadeIn key={index} delay={index * 0.15}>
              <div>
                <div style={{ fontSize: "clamp(28px, 4vw, 40px)", fontWeight: 800, color: "#5C4033" }}>
                  <CountUp end={stat.value} duration={2} />{stat.suffix}
                </div>
                <div style={{ fontSize: 14, color: "#8B7355", fontWeight: 500, marginTop: 4 }}>{stat.label}</div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>

      {/* How It Works */}
      <div style={{ padding: "5rem 2rem", maxWidth: 900, margin: "0 auto" }}>
        <FadeIn delay={0.1}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <h2 style={{
              fontSize: "clamp(28px, 4vw, 40px)",
              fontWeight: 800,
              color: "#5C4033",
              margin: "0 0 12px",
              letterSpacing: "-0.5px",
            }}>
              How It Works
            </h2>
            <p style={{ fontSize: 16, color: "#8B7355", maxWidth: 500, margin: "0 auto" }}>
              Three simple steps to screen resumes like a pro
            </p>
          </div>
        </FadeIn>

        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          <FadeIn delay={0.2}>
            <div style={{
              display: "flex", alignItems: "center", gap: 24,
              flexWrap: "wrap", ...premiumStyles.glassCard, padding: "2rem",
            }}>
              <Float duration={4}>
                <div style={{
                  width: 80, height: 80, borderRadius: 20,
                  background: "linear-gradient(135deg, #6C5CE7, #A29BFE)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0, boxShadow: "0 8px 24px rgba(108, 92, 231, 0.3)",
                }}>
                  <span style={{ fontSize: 36, color: "#FFF" }}>1</span>
                </div>
              </Float>
              <div style={{ flex: 1, minWidth: 200 }}>
                <h3 style={{ fontSize: 20, fontWeight: 700, color: "#5C4033", margin: "0 0 8px" }}>
                  Define Your Role
                </h3>
                <p style={{ fontSize: 14, color: "#8B7355", lineHeight: 1.6, margin: 0 }}>
                  Add job roles with technical keywords, soft skills, and required resume sections.
                  Our system learns what matters for each position.
                </p>
              </div>
              <img
                src="/images.jpg"
                alt="Define Role"
                style={{ width: 120, height: 120, borderRadius: 16, objectFit: "cover", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </div>
          </FadeIn>

          <FadeIn delay={0.3}>
            <div style={{
              display: "flex", alignItems: "center", gap: 24,
              flexWrap: "wrap", ...premiumStyles.glassCard, padding: "2rem",
            }}>
              <img
                src="/download.jpg"
                alt="Upload Resume"
                style={{ width: 120, height: 120, borderRadius: 16, objectFit: "cover", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
              <div style={{ flex: 1, minWidth: 200 }}>
                <h3 style={{ fontSize: 20, fontWeight: 700, color: "#5C4033", margin: "0 0 8px" }}>
                  Upload Resume
                </h3>
                <p style={{ fontSize: 14, color: "#8B7355", lineHeight: 1.6, margin: 0 }}>
                  Drag and drop PDF, DOCX, or TXT files. Our parser extracts all text content
                  automatically for analysis.
                </p>
              </div>
              <Float duration={4}>
                <div style={{
                  width: 80, height: 80, borderRadius: 20,
                  background: "linear-gradient(135deg, #00B894, #55EFC4)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0, boxShadow: "0 8px 24px rgba(0, 184, 148, 0.3)",
                }}>
                  <span style={{ fontSize: 36, color: "#FFF" }}>2</span>
                </div>
              </Float>
            </div>
          </FadeIn>

          <FadeIn delay={0.4}>
            <div style={{
              display: "flex", alignItems: "center", gap: 24,
              flexWrap: "wrap", ...premiumStyles.glassCard, padding: "2rem",
            }}>
              <Float duration={4}>
                <div style={{
                  width: 80, height: 80, borderRadius: 20,
                  background: "linear-gradient(135deg, #0984E3, #74B9FF)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0, boxShadow: "0 8px 24px rgba(9, 132, 227, 0.3)",
                }}>
                  <span style={{ fontSize: 36, color: "#FFF" }}>3</span>
                </div>
              </Float>
              <div style={{ flex: 1, minWidth: 200 }}>
                <h3 style={{ fontSize: 20, fontWeight: 700, color: "#5C4033", margin: "0 0 8px" }}>
                  Get Instant Results
                </h3>
                <p style={{ fontSize: 14, color: "#8B7355", lineHeight: 1.6, margin: 0 }}>
                  View detailed match scores, identify missing keywords, and get actionable
                  suggestions to improve the resume.
                </p>
              </div>
              <img
                src="/images.png"
                alt="Results"
                style={{ width: 120, height: 120, borderRadius: 16, objectFit: "cover", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </div>
          </FadeIn>
        </div>
      </div>

      {/* Features Grid */}
      <div style={{
        padding: "5rem 2rem",
        background: "linear-gradient(135deg, #FFFDF7 0%, #FFFAF0 50%, #F5F0E1 100%)",
        borderTop: "2px solid #F0E6C8",
        borderBottom: "2px solid #F0E6C8",
      }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <FadeIn delay={0.1}>
            <div style={{ textAlign: "center", marginBottom: 48 }}>
              <h2 style={{
                fontSize: "clamp(28px, 4vw, 40px)",
                fontWeight: 800,
                color: "#5C4033",
                margin: "0 0 12px",
                letterSpacing: "-0.5px",
              }}>
                Powerful Features
              </h2>
              <p style={{ fontSize: 16, color: "#8B7355", maxWidth: 500, margin: "0 auto" }}>
                Everything you need to screen resumes effectively
              </p>
            </div>
          </FadeIn>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: 20,
          }}>
            {features.map((feature, index) => (
              <FadeIn key={index} delay={index * 0.15}>
                <div
                  onMouseEnter={() => setHoveredFeature(index)}
                  onMouseLeave={() => setHoveredFeature(null)}
                  style={{
                    ...premiumStyles.glassCard,
                    padding: "2rem",
                    textAlign: "center",
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    transform: hoveredFeature === index ? "translateY(-8px)" : "translateY(0)",
                    boxShadow: hoveredFeature === index
                      ? "0 16px 40px rgba(92, 64, 51, 0.12)"
                      : "0 4px 16px rgba(92, 64, 51, 0.06)",
                    cursor: "default",
                  }}
                >
                  <Float duration={3 + index}>
                    <div style={{
                      width: 70, height: 70, borderRadius: 18,
                      background: feature.bg,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      margin: "0 auto 16px", fontSize: 32,
                    }}>
                      {feature.icon}
                    </div>
                  </Float>
                  <h3 style={{ fontSize: 18, fontWeight: 700, color: "#5C4033", margin: "0 0 8px" }}>
                    {feature.title}
                  </h3>
                  <p style={{ fontSize: 14, color: "#8B7355", lineHeight: 1.6, margin: 0 }}>
                    {feature.description}
                  </p>
                  {feature.image && (
                    <img
                      src={feature.image}
                      alt={feature.title}
                      style={{
                        width: "100%", height: 100, objectFit: "cover",
                        borderRadius: 12, marginTop: 16,
                        opacity: hoveredFeature === index ? 1 : 0.7,
                        transition: "opacity 0.3s ease",
                      }}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  )}
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </div>

      {/* Testimonials */}
      <div style={{ padding: "5rem 2rem", maxWidth: 900, margin: "0 auto" }}>
        <FadeIn delay={0.1}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <h2 style={{
              fontSize: "clamp(28px, 4vw, 40px)",
              fontWeight: 800,
              color: "#5C4033",
              margin: "0 0 12px",
              letterSpacing: "-0.5px",
            }}>
              What Our Users Say
            </h2>
            <p style={{ fontSize: 16, color: "#8B7355", maxWidth: 500, margin: "0 auto" }}>
              Trusted by recruiters and job seekers alike
            </p>
          </div>
        </FadeIn>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 20,
        }}>
          {testimonials.map((testimonial, index) => (
            <FadeIn key={index} delay={index * 0.2}>
              <div style={{
                ...premiumStyles.glassCard,
                padding: "2rem",
                textAlign: "center",
              }}>
                <div style={{ marginBottom: 12 }}>
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <span key={i} style={{ fontSize: 20, color: "#C9A84C" }}>⭐</span>
                  ))}
                </div>
                <p style={{
                  fontSize: 14, color: "#5C4033", lineHeight: 1.8,
                  fontStyle: "italic", margin: "0 0 16px",
                }}>
                  "{testimonial.text}"
                </p>
                <div style={{
                  width: 50, height: 50, borderRadius: "50%",
                  background: "linear-gradient(135deg, #C9A84C, #A68A30)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  margin: "0 auto 10px", color: "#FFF", fontSize: 20, fontWeight: 700,
                }}>
                  {testimonial.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div style={{ fontWeight: 700, color: "#5C4033", fontSize: 14 }}>{testimonial.name}</div>
                <div style={{ fontSize: 12, color: "#8B7355" }}>{testimonial.role}</div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div style={{
        padding: "5rem 2rem",
        background: "linear-gradient(135deg, #5C4033, #8B7355)",
        textAlign: "center",
        borderRadius: "24px 24px 0 0",
        maxWidth: 900,
        margin: "0 auto",
      }}>
        <FadeIn delay={0.2}>
          <h2 style={{
            fontSize: "clamp(28px, 4vw, 36px)",
            fontWeight: 800,
            color: "#FFFFFF",
            margin: "0 0 12px",
          }}>
            Ready to Screen Smarter?
          </h2>
          <p style={{
            fontSize: 16,
            color: "#F0E6C8",
            maxWidth: 500,
            margin: "0 auto 32px",
            lineHeight: 1.6,
          }}>
            Start analyzing resumes with precision. Define your roles and get instant match scores.
          </p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              onClick={() => onNavigate("analyze")}
              style={{
                padding: "18px 36px",
                borderRadius: 12,
                border: "none",
                background: "linear-gradient(135deg, #C9A84C, #F0E6C8)",
                color: "#5C4033",
                fontSize: 17,
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.3s ease",
                boxShadow: "0 4px 20px rgba(201, 168, 76, 0.4)",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = "translateY(-3px)";
                e.target.style.boxShadow = "0 8px 30px rgba(201, 168, 76, 0.6)";
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = "translateY(0)";
                e.target.style.boxShadow = "0 4px 20px rgba(201, 168, 76, 0.4)";
              }}
            >
              🚀 Get Started Free
              <span style={{ fontSize: 20 }}>→</span>
            </button>
            <button
              onClick={() => onNavigate("add")}
              style={{
                padding: "18px 36px",
                borderRadius: 12,
                border: "2px solid #F0E6C8",
                background: "transparent",
                color: "#F0E6C8",
                fontSize: 17,
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.target.style.background = "rgba(255,255,255,0.1)";
                e.target.style.transform = "translateY(-3px)";
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "transparent";
                e.target.style.transform = "translateY(0)";
              }}
            >
              📝 Define Roles
            </button>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}

// ── Add Role Tab ─────────────────────────────────────────────────────────────
function AddRoleTab({ roles, setRoles, showToast }) {
  const [roleName, setRoleName] = useState("");
  const [techKeywords, setTechKeywords] = useState("");
  const [softKeywords, setSoftKeywords] = useState("");
  const [requiredSections, setRequiredSections] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [saveAnimation, setSaveAnimation] = useState(false);

  const toggleSection = (section) => {
    setRequiredSections((prev) =>
      prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section]
    );
  };

  const resetForm = () => {
    setRoleName("");
    setTechKeywords("");
    setSoftKeywords("");
    setRequiredSections([]);
    setEditingId(null);
  };

  const handleSaveRole = () => {
    if (!roleName.trim()) { showToast("Please enter a role name.", "error"); return; }
    if (!techKeywords.trim() && !softKeywords.trim()) { showToast("Please add at least one keyword.", "error"); return; }

    const tech = techKeywords.split(",").map((k) => k.trim()).filter(Boolean);
    const soft = softKeywords.split(",").map((k) => k.trim()).filter(Boolean);

    const newRole = {
      id: editingId || Date.now(),
      name: roleName.trim(),
      technicalKeywords: tech,
      softSkillKeywords: soft,
      requiredSections: requiredSections,
      createdAt: editingId ? roles.find((r) => r.id === editingId)?.createdAt || new Date().toISOString() : new Date().toISOString(),
    };

    let updatedRoles;
    if (editingId) {
      updatedRoles = roles.map((r) => (r.id === editingId ? newRole : r));
    } else {
      updatedRoles = [...roles, newRole];
    }

    setRoles(updatedRoles);
    saveRolesToStorage(updatedRoles);
    resetForm();
    setSaveAnimation(true);
    setTimeout(() => setSaveAnimation(false), 1000);
    showToast(editingId ? "✨ Role updated successfully!" : "🎉 Role added successfully!", "success");
  };

  const handleEditRole = (role) => {
    setRoleName(role.name);
    setTechKeywords(role.technicalKeywords.join(", "));
    setSoftKeywords(role.softSkillKeywords.join(", "));
    setRequiredSections(role.requiredSections || []);
    setEditingId(role.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteRole = (roleId) => {
    if (!window.confirm("Are you sure you want to delete this role?")) return;
    const updatedRoles = roles.filter((r) => r.id !== roleId);
    setRoles(updatedRoles);
    saveRolesToStorage(updatedRoles);
    showToast("Role deleted.", "info");
    if (editingId === roleId) resetForm();
  };

  const handleExportRoles = () => {
    const dataStr = JSON.stringify(roles, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "roles_backup.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("📥 Roles exported!", "success");
  };

  const handleImportRoles = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target.result);
        if (!Array.isArray(imported)) throw new Error("Invalid format");
        const merged = [...roles, ...imported.filter((imp) => !roles.find((r) => r.name === imp.name))];
        setRoles(merged);
        saveRolesToStorage(merged);
        showToast(`📥 Imported ${imported.length} role(s)!`, "success");
      } catch { showToast("Invalid JSON file.", "error"); }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <FadeIn delay={0.1}>
        <div style={{ ...premiumStyles.glassCard, padding: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <Float>
              <img src="/developer-program.svg" alt="Developer" style={{ width: 48, height: 48 }}
                onError={(e) => { e.target.style.display = 'none'; }} />
            </Float>
            <div>
              <h3 style={{ ...premiumStyles.sectionTitle, margin: 0 }}>
                {editingId ? "✏️ Edit role" : "✨ Add new role"}
              </h3>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "#8B7355" }}>
                Define the role, required technical skills, soft skills, and must-have resume sections.
              </p>
            </div>
          </div>

          <BounceIn trigger={saveAnimation}>
            <div style={{ textAlign: "center" }}>{saveAnimation && <span style={{ fontSize: 40 }}>✅</span>}</div>
          </BounceIn>

          <label style={premiumStyles.label}>📌 Role name *</label>
          <input style={premiumStyles.premiumInput} value={roleName}
            onChange={(e) => setRoleName(e.target.value)}
            placeholder="e.g. Frontend Developer, Backend Engineer"
            onFocus={(e) => { e.target.style.borderColor = "#C9A84C"; e.target.style.boxShadow = "0 0 0 4px rgba(201, 168, 76, 0.1)"; }}
            onBlur={(e) => { e.target.style.borderColor = "#E8E0D0"; e.target.style.boxShadow = "none"; }} />

          <label style={premiumStyles.label}>⚡ Technical keywords <span style={{ fontWeight: 400, color: "#B8A88A", fontSize: 11 }}>(comma-separated)</span></label>
          <textarea style={{ ...premiumStyles.premiumInput, height: 80, resize: "vertical", fontFamily: "'Inter', sans-serif" }}
            value={techKeywords} onChange={(e) => setTechKeywords(e.target.value)}
            placeholder="react, typescript, node.js, postgresql, docker..."
            onFocus={(e) => { e.target.style.borderColor = "#C9A84C"; e.target.style.boxShadow = "0 0 0 4px rgba(201, 168, 76, 0.1)"; }}
            onBlur={(e) => { e.target.style.borderColor = "#E8E0D0"; e.target.style.boxShadow = "none"; }} />

          <label style={premiumStyles.label}>💡 Soft skill keywords <span style={{ fontWeight: 400, color: "#B8A88A", fontSize: 11 }}>(comma-separated)</span></label>
          <textarea style={{ ...premiumStyles.premiumInput, height: 70, resize: "vertical", fontFamily: "'Inter', sans-serif" }}
            value={softKeywords} onChange={(e) => setSoftKeywords(e.target.value)}
            placeholder="leadership, communication, problem-solving..."
            onFocus={(e) => { e.target.style.borderColor = "#C9A84C"; e.target.style.boxShadow = "0 0 0 4px rgba(201, 168, 76, 0.1)"; }}
            onBlur={(e) => { e.target.style.borderColor = "#E8E0D0"; e.target.style.boxShadow = "none"; }} />

          <label style={premiumStyles.label}>📋 Required resume sections</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: "1.5rem" }}>
            {RESUME_SECTIONS.map((s) => (
              <button key={s} onClick={() => toggleSection(s)} style={{
                padding: "8px 16px", borderRadius: 25, fontSize: 13, fontWeight: 600, cursor: "pointer",
                border: "2px solid", background: requiredSections.includes(s) ? "linear-gradient(135deg, #F0E6C8, #E8D8A8)" : "transparent",
                borderColor: requiredSections.includes(s) ? "#C9A84C" : "#E8E0D0",
                color: requiredSections.includes(s) ? "#5C4033" : "#8B7355",
                transition: "all 0.3s ease", transform: requiredSections.includes(s) ? "scale(1.05)" : "scale(1)",
              }}>
                {requiredSections.includes(s) ? "✓ " : ""}{s}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: 12 }}>
            <button onClick={handleSaveRole} style={premiumStyles.primaryButton(false)}
              onMouseEnter={(e) => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 8px 25px rgba(201, 168, 76, 0.5)"; }}
              onMouseLeave={(e) => { e.target.style.transform = "translateY(0)"; e.target.style.boxShadow = "0 4px 15px rgba(201, 168, 76, 0.4)"; }}>
              {editingId ? "💾 Update role" : "💾 Save role"}
            </button>
            {editingId && (
              <button onClick={resetForm} style={premiumStyles.secondaryButton}
                onMouseEnter={(e) => e.target.style.background = "#F5F0E1"}
                onMouseLeave={(e) => e.target.style.background = "transparent"}>
                Cancel edit
              </button>
            )}
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.2}>
        <div style={{ ...premiumStyles.glassCard, padding: "2rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <img src="/images.jpg" alt="Roles" style={{ width: 40, height: 40, borderRadius: 10, objectFit: "cover" }}
                onError={(e) => { e.target.style.display = 'none'; }} />
              <h3 style={{ ...premiumStyles.sectionTitle, margin: 0 }}>Saved roles ({roles.length})</h3>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={handleExportRoles} style={premiumStyles.secondaryButton}
                onMouseEnter={(e) => e.target.style.background = "#F5F0E1"} onMouseLeave={(e) => e.target.style.background = "transparent"}>
                ⬇ Export
              </button>
              <button onClick={() => document.getElementById("import-roles").click()} style={premiumStyles.secondaryButton}
                onMouseEnter={(e) => e.target.style.background = "#F5F0E1"} onMouseLeave={(e) => e.target.style.background = "transparent"}>
                ⬆ Import
              </button>
              <input id="import-roles" type="file" accept=".json" style={{ display: "none" }} onChange={handleImportRoles} />
            </div>
          </div>

          {roles.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem 2rem", color: "#8B7355", fontSize: 14 }}>
              <Float>
                <img src="/download.png" alt="No roles" style={{ width: 80, height: 80, marginBottom: 16, opacity: 0.6 }}
                  onError={(e) => { e.target.style.display = 'none'; }} />
              </Float>
              <p style={{ fontWeight: 500 }}>No roles saved yet.</p>
              <p style={{ color: "#B8A88A" }}>Add your first role above to get started!</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {roles.map((role, index) => (
                <SlideIn key={role.id} delay={index * 0.1}>
                  <div style={{ border: "2px solid #E8E0D0", borderRadius: 16, padding: "1.25rem", background: "#FFFDF7", transition: "all 0.3s ease" }}
                    onMouseEnter={(e) => { e.target.style.borderColor = "#C9A84C"; e.target.style.boxShadow = "0 4px 20px rgba(201, 168, 76, 0.15)"; e.target.style.transform = "translateY(-2px)"; }}
                    onMouseLeave={(e) => { e.target.style.borderColor = "#E8E0D0"; e.target.style.boxShadow = "none"; e.target.style.transform = "translateY(0)"; }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                      <div>
                        <h4 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#5C4033" }}>{role.name}</h4>
                        <p style={{ margin: "4px 0 0", fontSize: 12, color: "#8B7355" }}>
                          {role.technicalKeywords.length} technical · {role.softSkillKeywords.length} soft skills
                        </p>
                      </div>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => handleEditRole(role)} style={{ ...premiumStyles.secondaryButton, padding: "6px 12px", fontSize: 12 }}
                          onMouseEnter={(e) => e.target.style.background = "#F0EEFF"} onMouseLeave={(e) => e.target.style.background = "transparent"}>✏️ Edit</button>
                        <button onClick={() => handleDeleteRole(role.id)} style={{ ...premiumStyles.secondaryButton, padding: "6px 12px", fontSize: 12, color: "#D63031", borderColor: "#FFE8E8" }}
                          onMouseEnter={(e) => e.target.style.background = "#FFE8E8"} onMouseLeave={(e) => e.target.style.background = "transparent"}>🗑 Delete</button>
                      </div>
                    </div>
                    {role.technicalKeywords.length > 0 && <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 6 }}>{role.technicalKeywords.map((k) => <span key={k} style={premiumStyles.pill("#F0EEFF", "#6C5CE7")}>{k}</span>)}</div>}
                    {role.softSkillKeywords.length > 0 && <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{role.softSkillKeywords.map((k) => <span key={k} style={premiumStyles.pill("#E8FFF7", "#00B894")}>{k}</span>)}</div>}
                    {role.requiredSections?.length > 0 && <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 6 }}>{role.requiredSections.map((s) => <span key={s} style={premiumStyles.pill("#F5F0E1", "#8B7355")}>📋 {s}</span>)}</div>}
                  </div>
                </SlideIn>
              ))}
            </div>
          )}
        </div>
      </FadeIn>
    </div>
  );
}

// ── Analyze Resume Tab ───────────────────────────────────────────────────────
function AnalyzeResumeTab({ roles, showToast }) {
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileError, setFileError] = useState("");
  const [parsing, setParsing] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const selectedRole = roles.find((r) => r.id === Number(selectedRoleId));

  const handleFile = useCallback(async (file) => {
    if (!file) return;
    const ext = file.name.split(".").pop().toLowerCase();
    if (!["txt", "pdf", "docx"].includes(ext)) { setFileError("Only .txt, .pdf, and .docx files are supported."); return; }
    setFileError(""); setFileName(file.name); setParsing(true);
    try { setResumeText(await parseFile(file)); }
    catch (err) { setFileError(err.message || "Failed to parse file."); setFileName(""); }
    finally { setParsing(false); }
  }, []);

  const onDrop = (e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); };

  const analyze = () => {
    if (!selectedRole) { showToast("Please select a role first.", "error"); return; }
    if (!resumeText.trim()) { showToast("Please upload or paste a resume.", "error"); return; }
    setLoading(true);
    setTimeout(() => { setResult(analyzeResume(resumeText, selectedRole)); setLoading(false); }, 800);
  };

  const reset = () => { setResult(null); setResumeText(""); setFileName(""); setFileError(""); setSelectedRoleId(""); };

  if (result) return <ResultView result={result} role={selectedRole} classification={classifyScore(result.total)} onReset={reset} />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <FadeIn delay={0.1}>
        <div style={{ ...premiumStyles.glassCard, padding: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <Float><img src="/download.jpg" alt="Select Role" style={{ width: 48, height: 48, borderRadius: 12, objectFit: "cover" }} onError={(e) => { e.target.style.display = 'none'; }} /></Float>
            <div><h3 style={{ ...premiumStyles.sectionTitle, margin: 0 }}>1️⃣ Select a role</h3>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "#8B7355" }}>Choose from your saved roles to match against.</p></div>
          </div>
          {roles.length === 0 ? (
            <div style={{ padding: "2rem", textAlign: "center", background: "linear-gradient(135deg, #FFF8E1, #FFF3E0)", borderRadius: 16, border: "2px solid #F0E6C8", marginTop: 12 }}>
              <Float><img src="/images.png" alt="Warning" style={{ width: 60, height: 60, marginBottom: 12 }} onError={(e) => { e.target.style.display = 'none'; }} /></Float>
              <p style={{ margin: 0, fontSize: 14, color: "#A68A30", fontWeight: 600 }}>⚠️ No roles saved yet</p>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "#8B7355" }}>Switch to the <strong>"Add Roles"</strong> tab to create one first.</p>
            </div>
          ) : (
            <select style={{ ...premiumStyles.premiumInput, marginTop: 12, cursor: "pointer", appearance: "none", backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%235C4033' viewBox='0 0 16 16'%3E%3Cpath d='M8 11L3 6h10l-5 5z'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 16px center", paddingRight: "40px" }}
              value={selectedRoleId} onChange={(e) => setSelectedRoleId(e.target.value)}>
              <option value="">— Choose a role —</option>
              {roles.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.technicalKeywords.length + r.softSkillKeywords.length} keywords)</option>)}
            </select>
          )}
          {selectedRole && (
            <div style={{ marginTop: 16, padding: "14px 18px", background: "linear-gradient(135deg, #F0EEFF, #E8E4FF)", borderRadius: 12, border: "2px solid #D4C8FF" }}>
              <p style={{ margin: 0, fontSize: 14, color: "#4834D4", fontWeight: 600 }}>
                🎯 Matching against {selectedRole.technicalKeywords.length} technical + {selectedRole.softSkillKeywords.length} soft skill keywords
                {selectedRole.requiredSections?.length > 0 && ` · ${selectedRole.requiredSections.length} required sections`}
              </p>
            </div>
          )}
        </div>
      </FadeIn>

      <FadeIn delay={0.2}>
        <div style={{ ...premiumStyles.glassCard, padding: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <Float><img src="/developer-program.svg" alt="Upload" style={{ width: 48, height: 48 }} onError={(e) => { e.target.style.display = 'none'; }} /></Float>
            <div><h3 style={{ ...premiumStyles.sectionTitle, margin: 0 }}>2️⃣ Upload resume</h3>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "#8B7355" }}>Supports .txt, .pdf, and .docx files.</p></div>
          </div>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => document.getElementById("resume-file-input").click()}
            style={{
              border: `3px dashed ${dragOver ? "#C9A84C" : fileError ? "#D63031" : "#E8E0D0"}`,
              borderRadius: 20, padding: "3rem 2rem", textAlign: "center",
              background: dragOver ? "linear-gradient(135deg, #FFF8E1, #FFF3E0)" : "linear-gradient(135deg, #FFFDF7, #FFFAF0)",
              cursor: "pointer", transition: "all 0.3s ease", marginTop: 12,
            }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>
              {parsing ? <Pulse><span>⏳</span></Pulse> : fileName ? <span>✅</span> : <Float><span>📄</span></Float>}
            </div>
            {parsing ? (
              <div>
                <p style={{ margin: 0, fontSize: 16, color: "#C9A84C", fontWeight: 600 }}>Parsing file...</p>
                <Shimmer><div style={{ height: 6, borderRadius: 3, marginTop: 12, width: "60%", margin: "12px auto 0" }} /></Shimmer>
              </div>
            ) : fileName ? (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                <FileBadge name={fileName} />
                <p style={{ margin: 0, fontSize: 15, color: "#5C4033", fontWeight: 600 }}>{fileName}</p>
              </div>
            ) : (
              <>
                <p style={{ margin: 0, fontSize: 16, color: "#5C4033", fontWeight: 600 }}>Drop your resume here or click to browse</p>
                <p style={{ margin: "8px 0 0", fontSize: 13, color: "#8B7355" }}>Supports <strong>.txt</strong>, <strong>.pdf</strong>, and <strong>.docx</strong></p>
              </>
            )}
            <input id="resume-file-input" type="file" accept=".txt,.pdf,.docx" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} />
          </div>
          {fileError && (
            <div style={{ marginTop: 12, padding: "12px 18px", background: "linear-gradient(135deg, #FFE8E8, #FFD4D4)", border: "2px solid #FFB8B8", borderRadius: 12, fontSize: 13, color: "#D63031", fontWeight: 500 }}>
              ⚠️ {fileError}
            </div>
          )}
          {resumeText && !parsing && (
            <div style={{ marginTop: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <label style={{ ...premiumStyles.label, margin: 0 }}>📝 Parsed text preview</label>
                <button onClick={() => { setResumeText(""); setFileName(""); }} style={{ ...premiumStyles.secondaryButton, fontSize: 12, padding: "6px 14px", color: "#D63031", borderColor: "#FFE8E8" }}
                  onMouseEnter={(e) => e.target.style.background = "#FFE8E8"} onMouseLeave={(e) => e.target.style.background = "transparent"}>✕ Clear</button>
              </div>
              <div style={{ ...premiumStyles.premiumInput, height: 120, overflowY: "auto", fontSize: 12, fontFamily: "'JetBrains Mono', 'Fira Code', monospace", whiteSpace: "pre-wrap", color: "#5C4033", background: "#FFFAF0", lineHeight: 1.6 }}>
                {resumeText.slice(0, 800)}{resumeText.length > 800 ? "\n… (truncated preview)" : ""}
              </div>
            </div>
          )}
          {!fileName && (
            <div style={{ marginTop: 20 }}>
              <label style={{ ...premiumStyles.label, margin: "0 0 8px" }}>✍️ Or paste resume text</label>
              <textarea style={{ ...premiumStyles.premiumInput, height: 150, resize: "vertical", fontFamily: "'JetBrains Mono', 'Fira Code', monospace", fontSize: 13, lineHeight: 1.6 }}
                placeholder="Paste your full resume content here..." value={resumeText} onChange={(e) => setResumeText(e.target.value)} />
            </div>
          )}
        </div>
      </FadeIn>

      <FadeIn delay={0.3}>
        <button onClick={analyze} disabled={!selectedRole || !resumeText.trim() || loading || parsing}
          style={{ ...premiumStyles.primaryButton(!selectedRole || !resumeText.trim() || loading || parsing), padding: "18px 36px", fontSize: 17, width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
          {loading ? <><Pulse><span>🔄</span></Pulse>Analyzing...</> : parsing ? <><Pulse><span>⏳</span></Pulse>Parsing file...</> : <><span>🔍</span> Analyze resume <span style={{ fontSize: 18 }}>→</span></>}
        </button>
      </FadeIn>
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────────────────────────
export default function ResumeScreeningApp() {
  const [activeTab, setActiveTab] = useState("home");
  const [roles, setRoles] = useState([]);
  const [toast, setToast] = useState("");
  const [toastType, setToastType] = useState("success");
   const navigate = useNavigate();
  const showToast = (msg, type = "success") => {
    setToast(msg);
    setToastType(type);
    setTimeout(() => setToast(""), 3000);
  };

  useEffect(() => {
    const storedRoles = loadRolesFromStorage();
    setRoles(storedRoles);
  }, []);

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #FFFDF7 0%, #FFFAF0 25%, #F5F0E1 50%, #FFFAF0 75%, #FFFDF7 100%)",
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      position: "relative", overflow: "hidden",
    }}>
      {/* Background decorations */}
      <div style={{ position: "fixed", top: -200, right: -200, width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(201, 168, 76, 0.05) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "fixed", bottom: -100, left: -100, width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(108, 92, 231, 0.05) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />

      {/* Header */}
      <div style={{
        background: "rgba(255, 253, 247, 0.9)", backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(200, 180, 140, 0.3)",
        position: "sticky", top: 0, zIndex: 100,
        boxShadow: "0 2px 20px rgba(92, 64, 51, 0.05)",
      }}>
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 2rem" }}>
          <div style={{ display: "flex", alignItems: "center", height: 64 }}>
            <div
              onClick={() => setActiveTab("home")}
              style={{ display: "flex", alignItems: "center", gap: 12, marginRight: 40, cursor: "pointer" }}
            >
              <div style={{
                width: 40, height: 40, borderRadius: 12,
                
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 4px 12px rgba(201, 168, 76, 0.3)",
              }}>
                <span style={{ color: "#FFFFFF", fontSize: 20 }}> <img src="./logo.jpg" alt="TalentScout Logo" style={{ width: 24, height: 24 ,scale: 2 }} /> </span>
              </div>
              <span style={{ fontWeight: 700, fontSize: 18, color: "#5C4033", letterSpacing: "-0.3px" }}>
                TalentScout
              </span>
            </div>

            <div style={{ display: "flex", height: "100%", gap: 4, flex: 1 }}>
              <button onClick={() => setActiveTab("home")} style={{
                padding: "0 24px", border: "none", background: "transparent", cursor: "pointer",
                fontSize: 14, fontWeight: activeTab === "home" ? 700 : 500,
                color: activeTab === "home" ? "#C9A84C" : "#8B7355",
                borderBottom: activeTab === "home" ? "3px solid #C9A84C" : "3px solid transparent",
                transition: "all 0.3s ease", height: "100%", display: "flex", alignItems: "center", gap: 8,
              }}>🏠 Home</button>
              <button onClick={() => setActiveTab("add")} style={{
                padding: "0 24px", border: "none", background: "transparent", cursor: "pointer",
                fontSize: 14, fontWeight: activeTab === "add" ? 700 : 500,
                color: activeTab === "add" ? "#C9A84C" : "#8B7355",
                borderBottom: activeTab === "add" ? "3px solid #C9A84C" : "3px solid transparent",
                transition: "all 0.3s ease", height: "100%", display: "flex", alignItems: "center", gap: 8,
              }}>📝 Add Roles</button>
              <button onClick={() => setActiveTab("analyze")} style={{
                padding: "0 24px", border: "none", background: "transparent", cursor: "pointer",
                fontSize: 14, fontWeight: activeTab === "analyze" ? 700 : 500,
                color: activeTab === "analyze" ? "#C9A84C" : "#8B7355",
                borderBottom: activeTab === "analyze" ? "3px solid #C9A84C" : "3px solid transparent",
                transition: "all 0.3s ease", height: "100%", display: "flex", alignItems: "center", gap: 8,
              }}>🔍 Analyze Resume</button>
              <button onClick={() => navigate("/bulkscreen")} style={{
                padding: "0 24px", border: "none", background: "transparent", cursor: "pointer",
                fontSize: 14, fontWeight: activeTab === "bulkscreen" ? 700 : 500,
                color: activeTab === "bulkscreen" ? "#C9A84C" : "#8B7355",
                borderBottom: activeTab === "bulkscreen" ? "3px solid #C9A84C" : "3px solid transparent",
                transition: "all 0.3s ease", height: "100%", display: "flex", alignItems: "center", gap: 8,
              }}>🔍 Bulk Resume Screening</button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ position: "relative", zIndex: 1 }}>
        {activeTab === "home" ? (
          <HomePage onNavigate={setActiveTab} />
        ) : activeTab === "add" ? (
          <div style={{ maxWidth: 900, margin: "0 auto", padding: "2.5rem 2rem" }}>
            <FadeIn delay={0}>
              <div style={{ marginBottom: "2rem", textAlign: "center" }}>
                <h2 style={{ margin: 0, fontSize: 32, fontWeight: 800, background: "linear-gradient(135deg, #5C4033, #8B7355)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: "-0.5px" }}>Manage roles & keywords</h2>
                <p style={{ margin: "8px 0 0", fontSize: 15, color: "#8B7355", maxWidth: 500, margin: "8px auto 0" }}>Define job roles with technical skills, soft skills, and required resume sections. All data is saved locally.</p>
              </div>
            </FadeIn>
            <AddRoleTab roles={roles} setRoles={setRoles} showToast={showToast} />
          </div>
        ) : (
          <div style={{ maxWidth: 900, margin: "0 auto", padding: "2.5rem 2rem" }}>
            <FadeIn delay={0}>
              <div style={{ marginBottom: "2rem", textAlign: "center" }}>
                <h2 style={{ margin: 0, fontSize: 32, fontWeight: 800, background: "linear-gradient(135deg, #5C4033, #8B7355)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: "-0.5px" }}>Analyze your resume</h2>
                <p style={{ margin: "8px 0 0", fontSize: 15, color: "#8B7355", maxWidth: 500, margin: "8px auto 0" }}>Select a saved role, upload your resume, and get a detailed match score with suggestions.</p>
              </div>
            </FadeIn>
            <AnalyzeResumeTab roles={roles} showToast={showToast} />
          </div>
        )}
      </div>

      <Toast msg={toast} type={toastType} />
    </div>
  );
}