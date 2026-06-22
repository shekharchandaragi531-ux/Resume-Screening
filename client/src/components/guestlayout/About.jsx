import React, { useState, useCallback, useEffect, useRef } from "react";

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
    };
  if (score >= 55)
    return {
      label: "Hire",
      color: "#185FA5",
      bg: "#E6F1FB",
      border: "#378ADD",
      gradient: "linear-gradient(135deg, #185FA5, #378ADD)",
    };
  if (score >= 35)
    return {
      label: "Consider",
      color: "#BA7517",
      bg: "#FAEEDA",
      border: "#EF9F27",
      gradient: "linear-gradient(135deg, #BA7517, #EF9F27)",
    };
  return {
    label: "Reject",
    color: "#A32D2D",
    bg: "#FCEBEB",
    border: "#E24B4A",
    gradient: "linear-gradient(135deg, #A32D2D, #E24B4A)",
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
  // Cream color palette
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

  // Glass morphism effect
  glassCard: {
    background: "rgba(255, 250, 240, 0.8)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(200, 180, 140, 0.3)",
    borderRadius: 20,
    boxShadow: "0 8px 32px rgba(92, 64, 51, 0.08), 0 2px 8px rgba(92, 64, 51, 0.04)",
  },

  // Input styles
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

  // Button styles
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
    transform: "translateY(0)",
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

  // Badge/Pill styles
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

  // Section styles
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

// ── Animated Components ──────────────────────────────────────────────────────

// Fade in animation component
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

// Slide in from left
function SlideIn({ children, delay = 0 }) {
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
        transform: isVisible ? "translateX(0)" : "translateX(-30px)",
        transition: "all 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
      }}
    >
      {children}
    </div>
  );
}

// Bounce animation for success
function BounceIn({ children, trigger }) {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (trigger) {
      setIsAnimating(true);
      setTimeout(() => setIsAnimating(false), 800);
    }
  }, [trigger]);

  return (
    <div
      style={{
        animation: isAnimating ? "bounceIn 0.8s ease" : "none",
      }}
    >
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

// Pulse animation
function Pulse({ children }) {
  return (
    <div style={{ animation: "pulse 2s infinite" }}>
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
      `}</style>
      {children}
    </div>
  );
}

// Float animation
function Float({ children }) {
  return (
    <div style={{ animation: "float 3s ease-in-out infinite" }}>
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
      {children}
    </div>
  );
}

// Shimmer effect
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
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
      {children}
    </div>
  );
}

// ── Toast with animation ─────────────────────────────────────────────────────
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
        @keyframes slideUp {
          from { transform: translateX(-50%) translateY(20px); opacity: 0; }
          to { transform: translateX(-50%) translateY(0); opacity: 1; }
        }
        @keyframes fadeOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }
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

// ── Score sub-components with animations ─────────────────────────────────────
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
      <p style={{ margin: 0, fontSize: 20, fontWeight: 700, color }}>
        {value}
      </p>
      <p style={{ margin: "4px 0 0", fontSize: 11, color, opacity: 0.8, fontWeight: 500 }}>
        {label}
      </p>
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
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 6,
        }}
      >
        <span style={{ fontSize: 13, color: "#8B7355", fontWeight: 500 }}>
          {label}
        </span>
        <span style={{ fontSize: 13, fontWeight: 700, color }}>
          {value}/{max} pts
        </span>
      </div>
      <div
        style={{
          height: 10,
          background: "#F5F0E1",
          borderRadius: 10,
          overflow: "hidden",
        }}
      >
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

// ── Result view ──────────────────────────────────────────────────────────────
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
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: 26,
              fontWeight: 700,
              color: "#5C4033",
              letterSpacing: "-0.5px",
            }}
          >
            📊 Analysis · {role.name}
          </h2>
          <button
            onClick={onReset}
            style={{
              ...premiumStyles.secondaryButton,
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
            onMouseEnter={(e) => {
              e.target.style.background = "#F5F0E1";
              e.target.style.transform = "translateX(-2px)";
            }}
            onMouseLeave={(e) => {
              e.target.style.background = "transparent";
              e.target.style.transform = "translateX(0)";
            }}
          >
            ← New analysis
          </button>
        </div>
      </FadeIn>

      {/* Score circle card */}
      <FadeIn delay={0.2}>
        <div
          style={{
            ...premiumStyles.glassCard,
            padding: "2rem",
            display: "flex",
            alignItems: "center",
            gap: 40,
            flexWrap: "wrap",
          }}
        >
          <div
            style={{
              position: "relative",
              width: 130,
              height: 130,
              flexShrink: 0,
            }}
          >
            <svg width="130" height="130" viewBox="0 0 110 110">
              <defs>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <circle
                cx="55"
                cy="55"
                r="45"
                fill="none"
                stroke="#F5F0E1"
                strokeWidth="10"
              />
              <circle
                cx="55"
                cy="55"
                r="45"
                fill="none"
                stroke={classification.border}
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                transform="rotate(-90 55 55)"
                filter="url(#glow)"
                style={{ transition: "stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)" }}
              />
            </svg>
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span
                style={{
                  fontSize: 32,
                  fontWeight: 800,
                  background: classification.gradient,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {result.total}
              </span>
              <span style={{ fontSize: 11, color: "#8B7355", fontWeight: 500 }}>
                / 100
              </span>
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div
              style={{
                display: "inline-block",
                padding: "8px 24px",
                borderRadius: 25,
                fontSize: 16,
                fontWeight: 700,
                background: classification.gradient,
                color: "#FFFFFF",
                marginBottom: 16,
                boxShadow: `0 4px 16px ${classification.color}40`,
                letterSpacing: "0.5px",
              }}
            >
              {classification.label}
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 12,
              }}
            >
              <ScoreTile
                label="Technical"
                value={`${result.foundTech.length}/${role.technicalKeywords.length}`}
                color="#6C5CE7"
                bg="#F0EEFF"
                icon="⚡"
              />
              <ScoreTile
                label="Soft skills"
                value={`${result.foundSoft.length}/${role.softSkillKeywords.length}`}
                color="#00B894"
                bg="#E8FFF7"
                icon="💡"
              />
              <ScoreTile
                label="Sections"
                value={`${result.foundSections.length} found`}
                color="#0984E3"
                bg="#EFF6FF"
                icon="📋"
              />
            </div>
          </div>
        </div>
      </FadeIn>

      {/* Score breakdown */}
      <FadeIn delay={0.3}>
        <div style={{ ...premiumStyles.glassCard, padding: "1.5rem 2rem" }}>
          <h3 style={premiumStyles.sectionTitle}>Score breakdown</h3>
          <ScoreBar
            label="Technical keywords"
            value={Math.round(
              (result.foundTech.length /
                (role.technicalKeywords.length || 1)) *
                60
            )}
            max={60}
            color="#6C5CE7"
          />
          <ScoreBar
            label="Soft skill keywords"
            value={Math.round(
              (result.foundSoft.length /
                (role.softSkillKeywords.length || 1)) *
                25
            )}
            max={25}
            color="#00B894"
          />
          <ScoreBar
            label="Resume sections"
            value={Math.round(
              (1 -
                result.missingSections.length /
                  (role.requiredSections?.length || 1)) *
                15
            )}
            max={15}
            color="#0984E3"
          />
        </div>
      </FadeIn>

      {/* Matched & Missing keywords */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 20,
        }}
      >
        <FadeIn delay={0.4}>
          <div style={{ ...premiumStyles.glassCard, padding: "1.5rem" }}>
            <h3 style={{ ...premiumStyles.sectionTitle, color: "#00B894" }}>
              ✅ Matched keywords
            </h3>
            {result.foundTech.length > 0 && (
              <>
                <p style={{
                  margin: "12px 0 8px",
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#8B7355",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}>
                  Technical
                </p>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 6,
                    marginBottom: 10,
                  }}
                >
                  {result.foundTech.map((k) => (
                    <span key={k} style={premiumStyles.pill("#E8FFF7", "#00B894")}>
                      {k}
                    </span>
                  ))}
                </div>
              </>
            )}
            {result.foundSoft.length > 0 && (
              <>
                <p style={{
                  margin: "12px 0 8px",
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#8B7355",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}>
                  Soft skills
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {result.foundSoft.map((k) => (
                    <span key={k} style={premiumStyles.pill("#F0FFF4", "#00B894")}>
                      {k}
                    </span>
                  ))}
                </div>
              </>
            )}
            {result.foundTech.length === 0 &&
              result.foundSoft.length === 0 && (
                <p style={{ color: "#8B7355", fontSize: 14, marginTop: 12 }}>
                  No keywords matched.
                </p>
              )}
          </div>
        </FadeIn>

        <FadeIn delay={0.5}>
          <div style={{ ...premiumStyles.glassCard, padding: "1.5rem" }}>
            <h3 style={{ ...premiumStyles.sectionTitle, color: "#D63031" }}>
              ❌ Missing keywords
            </h3>
            {result.missingTech.length > 0 && (
              <>
                <p style={{
                  margin: "12px 0 8px",
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#8B7355",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}>
                  Technical
                </p>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 6,
                    marginBottom: 10,
                  }}
                >
                  {result.missingTech.map((k) => (
                    <span key={k} style={premiumStyles.pill("#FFE8E8", "#D63031")}>
                      {k}
                    </span>
                  ))}
                </div>
              </>
            )}
            {result.missingSoft.length > 0 && (
              <>
                <p style={{
                  margin: "12px 0 8px",
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#8B7355",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}>
                  Soft skills
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {result.missingSoft.map((k) => (
                    <span key={k} style={premiumStyles.pill("#FFF3E0", "#E17055")}>
                      {k}
                    </span>
                  ))}
                </div>
              </>
            )}
            {result.missingTech.length === 0 &&
              result.missingSoft.length === 0 && (
                <p style={{ color: "#00B894", fontSize: 14, marginTop: 12, fontWeight: 600 }}>
                  🎉 All keywords matched!
                </p>
              )}
          </div>
        </FadeIn>
      </div>

      {/* Section check */}
      <FadeIn delay={0.6}>
        <div style={{ ...premiumStyles.glassCard, padding: "1.5rem" }}>
          <h3 style={premiumStyles.sectionTitle}>Resume section check</h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
              gap: 10,
            }}
          >
            {RESUME_SECTIONS.map((s) => {
              const isRequired = role.requiredSections?.includes(s);
              const isFound = result.foundSections.includes(s);
              return (
                <div
                  key={s}
                  style={{
                    padding: "12px 16px",
                    borderRadius: 12,
                    fontSize: 13,
                    fontWeight: 500,
                    background: isFound
                      ? "#E8FFF7"
                      : isRequired
                      ? "#FFE8E8"
                      : "#FFFDF7",
                    color: isFound
                      ? "#00B894"
                      : isRequired
                      ? "#D63031"
                      : "#8B7355",
                    border: `2px solid ${
                      isFound ? "#00B894" : isRequired ? "#D63031" : "#E8E0D0"
                    }`,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    transition: "all 0.3s ease",
                  }}
                >
                  <span style={{ fontSize: 16 }}>
                    {isFound ? "✓" : isRequired ? "✗" : "○"}
                  </span>
                  <span style={{ textTransform: "capitalize" }}>{s}</span>
                  {isRequired && !isFound && (
                    <span
                      style={{
                        marginLeft: "auto",
                        fontSize: 10,
                        fontWeight: 700,
                        background: "#D63031",
                        color: "#FFFFFF",
                        padding: "2px 8px",
                        borderRadius: 10,
                      }}
                    >
                      REQ
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </FadeIn>

      {/* Suggestions */}
      {(result.missingTech.length > 0 ||
        result.missingSections.length > 0) && (
        <FadeIn delay={0.7}>
          <div
            style={{
              ...premiumStyles.glassCard,
              padding: "1.5rem",
              background: "linear-gradient(135deg, #FFF8E1, #FFF3E0)",
              border: "2px solid #F0E6C8",
            }}
          >
            <h3 style={{ ...premiumStyles.sectionTitle, color: "#A68A30" }}>
              💡 Suggestions to improve your score
            </h3>
            <ul
              style={{
                margin: "12px 0 0",
                paddingLeft: 24,
                color: "#5C4033",
                fontSize: 14,
                lineHeight: 2.2,
              }}
            >
              {result.missingTech.slice(0, 5).map((k) => (
                <li key={k}>
                  Add <strong style={{ color: "#6C5CE7" }}>{k}</strong> to your skills or experience section
                </li>
              ))}
              {result.missingSections.map((s) => (
                <li key={s}>
                  Add a <strong style={{ color: "#D63031" }}>{s}</strong> section to your resume
                </li>
              ))}
            </ul>
          </div>
        </FadeIn>
      )}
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
      prev.includes(section)
        ? prev.filter((s) => s !== section)
        : [...prev, section]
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
    if (!roleName.trim()) {
      showToast("Please enter a role name.", "error");
      return;
    }
    if (!techKeywords.trim() && !softKeywords.trim()) {
      showToast("Please add at least one keyword.", "error");
      return;
    }

    const tech = techKeywords
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);
    const soft = softKeywords
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);

    const newRole = {
      id: editingId || Date.now(),
      name: roleName.trim(),
      technicalKeywords: tech,
      softSkillKeywords: soft,
      requiredSections: requiredSections,
      createdAt: editingId
        ? roles.find((r) => r.id === editingId)?.createdAt || new Date().toISOString()
        : new Date().toISOString(),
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
    
    // Trigger save animation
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
        const merged = [...roles, ...imported.filter(
          (imp) => !roles.find((r) => r.name === imp.name)
        )];
        setRoles(merged);
        saveRolesToStorage(merged);
        showToast(`📥 Imported ${imported.length} role(s)!`, "success");
      } catch {
        showToast("Invalid JSON file.", "error");
      }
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
              <img 
                src="/developer-program.svg" 
                alt="Developer" 
                style={{ width: 48, height: 48 }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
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
            <div style={{ textAlign: "center" }}>
              {saveAnimation && (
                <span style={{ fontSize: 40 }}>✅</span>
              )}
            </div>
          </BounceIn>

          <label style={premiumStyles.label}>
            📌 Role name *
          </label>
          <input
            style={premiumStyles.premiumInput}
            value={roleName}
            onChange={(e) => setRoleName(e.target.value)}
            placeholder="e.g. Frontend Developer, Backend Engineer"
            onFocus={(e) => {
              e.target.style.borderColor = "#C9A84C";
              e.target.style.boxShadow = "0 0 0 4px rgba(201, 168, 76, 0.1)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "#E8E0D0";
              e.target.style.boxShadow = "none";
            }}
          />

          <label style={premiumStyles.label}>
            ⚡ Technical keywords{" "}
            <span style={{ fontWeight: 400, color: "#B8A88A", fontSize: 11 }}>
              (comma-separated)
            </span>
          </label>
          <textarea
            style={{ ...premiumStyles.premiumInput, height: 80, resize: "vertical", fontFamily: "'Inter', sans-serif" }}
            value={techKeywords}
            onChange={(e) => setTechKeywords(e.target.value)}
            placeholder="react, typescript, node.js, postgresql, docker..."
            onFocus={(e) => {
              e.target.style.borderColor = "#C9A84C";
              e.target.style.boxShadow = "0 0 0 4px rgba(201, 168, 76, 0.1)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "#E8E0D0";
              e.target.style.boxShadow = "none";
            }}
          />

          <label style={premiumStyles.label}>
            💡 Soft skill keywords{" "}
            <span style={{ fontWeight: 400, color: "#B8A88A", fontSize: 11 }}>
              (comma-separated)
            </span>
          </label>
          <textarea
            style={{ ...premiumStyles.premiumInput, height: 70, resize: "vertical", fontFamily: "'Inter', sans-serif" }}
            value={softKeywords}
            onChange={(e) => setSoftKeywords(e.target.value)}
            placeholder="leadership, communication, problem-solving..."
            onFocus={(e) => {
              e.target.style.borderColor = "#C9A84C";
              e.target.style.boxShadow = "0 0 0 4px rgba(201, 168, 76, 0.1)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "#E8E0D0";
              e.target.style.boxShadow = "none";
            }}
          />

          <label style={premiumStyles.label}>
            📋 Required resume sections
          </label>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: "1.5rem",
            }}
          >
            {RESUME_SECTIONS.map((s) => (
              <button
                key={s}
                onClick={() => toggleSection(s)}
                style={{
                  padding: "8px 16px",
                  borderRadius: 25,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  border: "2px solid",
                  background: requiredSections.includes(s)
                    ? "linear-gradient(135deg, #F0E6C8, #E8D8A8)"
                    : "transparent",
                  borderColor: requiredSections.includes(s)
                    ? "#C9A84C"
                    : "#E8E0D0",
                  color: requiredSections.includes(s)
                    ? "#5C4033"
                    : "#8B7355",
                  transition: "all 0.3s ease",
                  transform: requiredSections.includes(s) ? "scale(1.05)" : "scale(1)",
                }}
                onMouseEnter={(e) => {
                  if (!requiredSections.includes(s)) {
                    e.target.style.borderColor = "#C9A84C";
                    e.target.style.color = "#5C4033";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!requiredSections.includes(s)) {
                    e.target.style.borderColor = "#E8E0D0";
                    e.target.style.color = "#8B7355";
                  }
                }}
              >
                {requiredSections.includes(s) ? "✓ " : ""}{s}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: 12 }}>
            <button
              onClick={handleSaveRole}
              style={premiumStyles.primaryButton(false)}
              onMouseEnter={(e) => {
                e.target.style.transform = "translateY(-2px)";
                e.target.style.boxShadow = "0 8px 25px rgba(201, 168, 76, 0.5)";
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = "translateY(0)";
                e.target.style.boxShadow = "0 4px 15px rgba(201, 168, 76, 0.4)";
              }}
            >
              {editingId ? "💾 Update role" : "💾 Save role"}
            </button>
            {editingId && (
              <button
                onClick={resetForm}
                style={premiumStyles.secondaryButton}
                onMouseEnter={(e) => {
                  e.target.style.background = "#F5F0E1";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "transparent";
                }}
              >
                Cancel edit
              </button>
            )}
          </div>
        </div>
      </FadeIn>

      {/* Saved roles list */}
      <FadeIn delay={0.2}>
        <div style={{ ...premiumStyles.glassCard, padding: "2rem" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 20,
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <img 
                src="/images.jpg" 
                alt="Roles" 
                style={{ width: 40, height: 40, borderRadius: 10, objectFit: "cover" }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
              <h3 style={{ ...premiumStyles.sectionTitle, margin: 0 }}>
                Saved roles ({roles.length})
              </h3>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={handleExportRoles}
                style={premiumStyles.secondaryButton}
                onMouseEnter={(e) => e.target.style.background = "#F5F0E1"}
                onMouseLeave={(e) => e.target.style.background = "transparent"}
              >
                ⬇ Export
              </button>
              <button
                onClick={() => document.getElementById("import-roles").click()}
                style={premiumStyles.secondaryButton}
                onMouseEnter={(e) => e.target.style.background = "#F5F0E1"}
                onMouseLeave={(e) => e.target.style.background = "transparent"}
              >
                ⬆ Import
              </button>
              <input
                id="import-roles"
                type="file"
                accept=".json"
                style={{ display: "none" }}
                onChange={handleImportRoles}
              />
            </div>
          </div>

          {roles.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "3rem 2rem",
                color: "#8B7355",
                fontSize: 14,
              }}
            >
              <Float>
                <img 
                  src="/download.png" 
                  alt="No roles" 
                  style={{ width: 80, height: 80, marginBottom: 16, opacity: 0.6 }}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </Float>
              <p style={{ fontWeight: 500 }}>No roles saved yet.</p>
              <p style={{ color: "#B8A88A" }}>Add your first role above to get started!</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {roles.map((role, index) => (
                <SlideIn key={role.id} delay={index * 0.1}>
                  <div
                    style={{
                      border: "2px solid #E8E0D0",
                      borderRadius: 16,
                      padding: "1.25rem",
                      background: "#FFFDF7",
                      transition: "all 0.3s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.borderColor = "#C9A84C";
                      e.target.style.boxShadow = "0 4px 20px rgba(201, 168, 76, 0.15)";
                      e.target.style.transform = "translateY(-2px)";
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.borderColor = "#E8E0D0";
                      e.target.style.boxShadow = "none";
                      e.target.style.transform = "translateY(0)";
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        marginBottom: 12,
                      }}
                    >
                      <div>
                        <h4
                          style={{
                            margin: 0,
                            fontSize: 16,
                            fontWeight: 700,
                            color: "#5C4033",
                          }}
                        >
                          {role.name}
                        </h4>
                        <p
                          style={{
                            margin: "4px 0 0",
                            fontSize: 12,
                            color: "#8B7355",
                          }}
                        >
                          {role.technicalKeywords.length} technical ·{" "}
                          {role.softSkillKeywords.length} soft skills
                        </p>
                      </div>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          onClick={() => handleEditRole(role)}
                          style={{
                            ...premiumStyles.secondaryButton,
                            padding: "6px 12px",
                            fontSize: 12,
                          }}
                          onMouseEnter={(e) => e.target.style.background = "#F0EEFF"}
                          onMouseLeave={(e) => e.target.style.background = "transparent"}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={() => handleDeleteRole(role.id)}
                          style={{
                            ...premiumStyles.secondaryButton,
                            padding: "6px 12px",
                            fontSize: 12,
                            color: "#D63031",
                            borderColor: "#FFE8E8",
                          }}
                          onMouseEnter={(e) => e.target.style.background = "#FFE8E8"}
                          onMouseLeave={(e) => e.target.style.background = "transparent"}
                        >
                          🗑 Delete
                        </button>
                      </div>
                    </div>
                    {role.technicalKeywords.length > 0 && (
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: 6,
                          marginBottom: 6,
                        }}
                      >
                        {role.technicalKeywords.map((k) => (
                          <span
                            key={k}
                            style={premiumStyles.pill("#F0EEFF", "#6C5CE7")}
                          >
                            {k}
                          </span>
                        ))}
                      </div>
                    )}
                    {role.softSkillKeywords.length > 0 && (
                      <div
                        style={{ display: "flex", flexWrap: "wrap", gap: 6 }}
                      >
                        {role.softSkillKeywords.map((k) => (
                          <span
                            key={k}
                            style={premiumStyles.pill("#E8FFF7", "#00B894")}
                          >
                            {k}
                          </span>
                        ))}
                      </div>
                    )}
                    {role.requiredSections?.length > 0 && (
                      <div
                        style={{
                          marginTop: 8,
                          display: "flex",
                          flexWrap: "wrap",
                          gap: 6,
                        }}
                      >
                        {role.requiredSections.map((s) => (
                          <span
                            key={s}
                            style={premiumStyles.pill("#F5F0E1", "#8B7355")}
                          >
                            📋 {s}
                          </span>
                        ))}
                      </div>
                    )}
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
    if (!["txt", "pdf", "docx"].includes(ext)) {
      setFileError("Only .txt, .pdf, and .docx files are supported.");
      return;
    }
    setFileError("");
    setFileName(file.name);
    setParsing(true);
    try {
      const text = await parseFile(file);
      setResumeText(text);
    } catch (err) {
      setFileError(err.message || "Failed to parse file.");
      setFileName("");
    } finally {
      setParsing(false);
    }
  }, []);

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const analyze = () => {
    if (!selectedRole) {
      showToast("Please select a role first.", "error");
      return;
    }
    if (!resumeText.trim()) {
      showToast("Please upload or paste a resume.", "error");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setResult(analyzeResume(resumeText, selectedRole));
      setLoading(false);
    }, 800);
  };

  const reset = () => {
    setResult(null);
    setResumeText("");
    setFileName("");
    setFileError("");
    setSelectedRoleId("");
  };

  if (result) {
    return (
      <ResultView
        result={result}
        role={selectedRole}
        classification={classifyScore(result.total)}
        onReset={reset}
      />
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <FadeIn delay={0.1}>
        <div style={{ ...premiumStyles.glassCard, padding: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <Float>
              <img 
                src="/download.jpg" 
                alt="Select Role" 
                style={{ width: 48, height: 48, borderRadius: 12, objectFit: "cover" }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </Float>
            <div>
              <h3 style={{ ...premiumStyles.sectionTitle, margin: 0 }}>
                1️⃣ Select a role
              </h3>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "#8B7355" }}>
                Choose from your saved roles to match against.
              </p>
            </div>
          </div>

          {roles.length === 0 ? (
            <div
              style={{
                padding: "2rem",
                textAlign: "center",
                background: "linear-gradient(135deg, #FFF8E1, #FFF3E0)",
                borderRadius: 16,
                border: "2px solid #F0E6C8",
                marginTop: 12,
              }}
            >
              <Float>
                <img 
                  src="/images.png" 
                  alt="Warning" 
                  style={{ width: 60, height: 60, marginBottom: 12 }}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </Float>
              <p style={{ margin: 0, fontSize: 14, color: "#A68A30", fontWeight: 600 }}>
                ⚠️ No roles saved yet
              </p>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "#8B7355" }}>
                Switch to the <strong>"Add Roles"</strong> tab to create one first.
              </p>
            </div>
          ) : (
            <select
              style={{
                ...premiumStyles.premiumInput,
                marginTop: 12,
                cursor: "pointer",
                appearance: "none",
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%235C4033' viewBox='0 0 16 16'%3E%3Cpath d='M8 11L3 6h10l-5 5z'/%3E%3C/svg%3E")`,
                backgroundRepeat: "no-repeat",
                backgroundPosition: "right 16px center",
                paddingRight: "40px",
              }}
              value={selectedRoleId}
              onChange={(e) => setSelectedRoleId(e.target.value)}
              onFocus={(e) => {
                e.target.style.borderColor = "#C9A84C";
                e.target.style.boxShadow = "0 0 0 4px rgba(201, 168, 76, 0.1)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#E8E0D0";
                e.target.style.boxShadow = "none";
              }}
            >
              <option value="">— Choose a role —</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.technicalKeywords.length + r.softSkillKeywords.length} keywords)
                </option>
              ))}
            </select>
          )}

          {selectedRole && (
            <div
              style={{
                marginTop: 16,
                padding: "14px 18px",
                background: "linear-gradient(135deg, #F0EEFF, #E8E4FF)",
                borderRadius: 12,
                border: "2px solid #D4C8FF",
                animation: "fadeIn 0.5s ease",
              }}
            >
              <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
              <p
                style={{
                  margin: 0,
                  fontSize: 14,
                  color: "#4834D4",
                  fontWeight: 600,
                }}
              >
                🎯 Matching against {selectedRole.technicalKeywords.length} technical +{" "}
                {selectedRole.softSkillKeywords.length} soft skill keywords
                {selectedRole.requiredSections?.length > 0 &&
                  ` · ${selectedRole.requiredSections.length} required sections`}
              </p>
            </div>
          )}
        </div>
      </FadeIn>

      <FadeIn delay={0.2}>
        <div style={{ ...premiumStyles.glassCard, padding: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <Float>
              <img 
                src="/developer-program.svg" 
                alt="Upload" 
                style={{ width: 48, height: 48 }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </Float>
            <div>
              <h3 style={{ ...premiumStyles.sectionTitle, margin: 0 }}>
                2️⃣ Upload resume
              </h3>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "#8B7355" }}>
                Supports .txt, .pdf, and .docx files.
              </p>
            </div>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => document.getElementById("resume-file-input").click()}
            style={{
              border: `3px dashed ${
                dragOver ? "#C9A84C" : fileError ? "#D63031" : "#E8E0D0"
              }`,
              borderRadius: 20,
              padding: "3rem 2rem",
              textAlign: "center",
              background: dragOver
                ? "linear-gradient(135deg, #FFF8E1, #FFF3E0)"
                : "linear-gradient(135deg, #FFFDF7, #FFFAF0)",
              cursor: "pointer",
              transition: "all 0.3s ease",
              marginTop: 12,
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 12 }}>
              {parsing ? (
                <Pulse><span>⏳</span></Pulse>
              ) : fileName ? (
                <span>✅</span>
              ) : (
                <Float><span>📄</span></Float>
              )}
            </div>
            {parsing ? (
              <div>
                <p
                  style={{
                    margin: 0,
                    fontSize: 16,
                    color: "#C9A84C",
                    fontWeight: 600,
                  }}
                >
                  Parsing file...
                </p>
                <Shimmer>
                  <div style={{ height: 6, borderRadius: 3, marginTop: 12, width: "60%", margin: "12px auto 0" }} />
                </Shimmer>
              </div>
            ) : fileName ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                }}
              >
                <FileBadge name={fileName} />
                <p
                  style={{
                    margin: 0,
                    fontSize: 15,
                    color: "#5C4033",
                    fontWeight: 600,
                  }}
                >
                  {fileName}
                </p>
              </div>
            ) : (
              <>
                <p
                  style={{
                    margin: 0,
                    fontSize: 16,
                    color: "#5C4033",
                    fontWeight: 600,
                  }}
                >
                  Drop your resume here or click to browse
                </p>
                <p
                  style={{
                    margin: "8px 0 0",
                    fontSize: 13,
                    color: "#8B7355",
                  }}
                >
                  Supports <strong>.txt</strong>, <strong>.pdf</strong>, and{" "}
                  <strong>.docx</strong>
                </p>
              </>
            )}
            <input
              id="resume-file-input"
              type="file"
              accept=".txt,.pdf,.docx"
              style={{ display: "none" }}
              onChange={(e) => handleFile(e.target.files[0])}
            />
          </div>

          {fileError && (
            <div
              style={{
                marginTop: 12,
                padding: "12px 18px",
                background: "linear-gradient(135deg, #FFE8E8, #FFD4D4)",
                border: "2px solid #FFB8B8",
                borderRadius: 12,
                fontSize: 13,
                color: "#D63031",
                fontWeight: 500,
                animation: "shake 0.5s ease",
              }}
            >
              <style>{`@keyframes shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }`}</style>
              ⚠️ {fileError}
            </div>
          )}

          {resumeText && !parsing && (
            <div style={{ marginTop: 16 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <label style={{ ...premiumStyles.label, margin: 0 }}>
                  📝 Parsed text preview
                </label>
                <button
                  onClick={() => {
                    setResumeText("");
                    setFileName("");
                  }}
                  style={{
                    ...premiumStyles.secondaryButton,
                    fontSize: 12,
                    padding: "6px 14px",
                    color: "#D63031",
                    borderColor: "#FFE8E8",
                  }}
                  onMouseEnter={(e) => e.target.style.background = "#FFE8E8"}
                  onMouseLeave={(e) => e.target.style.background = "transparent"}
                >
                  ✕ Clear
                </button>
              </div>
              <div
                style={{
                  ...premiumStyles.premiumInput,
                  height: 120,
                  overflowY: "auto",
                  fontSize: 12,
                  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                  whiteSpace: "pre-wrap",
                  color: "#5C4033",
                  background: "#FFFAF0",
                  lineHeight: 1.6,
                }}
              >
                {resumeText.slice(0, 800)}
                {resumeText.length > 800 ? "\n… (truncated preview)" : ""}
              </div>
            </div>
          )}

          {!fileName && (
            <div style={{ marginTop: 20 }}>
              <label style={{ ...premiumStyles.label, margin: "0 0 8px" }}>
                ✍️ Or paste resume text
              </label>
              <textarea
                style={{
                  ...premiumStyles.premiumInput,
                  height: 150,
                  resize: "vertical",
                  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                  fontSize: 13,
                  lineHeight: 1.6,
                }}
                placeholder="Paste your full resume content here..."
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                onFocus={(e) => {
                  e.target.style.borderColor = "#C9A84C";
                  e.target.style.boxShadow = "0 0 0 4px rgba(201, 168, 76, 0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#E8E0D0";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>
          )}
        </div>
      </FadeIn>

      <FadeIn delay={0.3}>
        <button
          onClick={analyze}
          disabled={!selectedRole || !resumeText.trim() || loading || parsing}
          style={{
            ...premiumStyles.primaryButton(
              !selectedRole || !resumeText.trim() || loading || parsing
            ),
            padding: "18px 36px",
            fontSize: 17,
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
          }}
          onMouseEnter={(e) => {
            if (!(!selectedRole || !resumeText.trim() || loading || parsing)) {
              e.target.style.transform = "translateY(-2px)";
              e.target.style.boxShadow = "0 8px 30px rgba(201, 168, 76, 0.5)";
            }
          }}
          onMouseLeave={(e) => {
            if (!(!selectedRole || !resumeText.trim() || loading || parsing)) {
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "0 4px 15px rgba(201, 168, 76, 0.4)";
            }
          }}
        >
          {loading ? (
            <>
              <Pulse><span>🔄</span></Pulse>
              Analyzing...
            </>
          ) : parsing ? (
            <>
              <Pulse><span>⏳</span></Pulse>
              Parsing file...
            </>
          ) : (
            <>
              <span>🔍</span> Analyze resume
              <span style={{ fontSize: 18 }}>→</span>
            </>
          )}
        </button>
      </FadeIn>
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────────────────────────
export default function ResumeScreeningApp() {
  const [activeTab, setActiveTab] = useState("add");
  const [roles, setRoles] = useState([]);
  const [toast, setToast] = useState("");
  const [toastType, setToastType] = useState("success");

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
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #FFFDF7 0%, #FFFAF0 25%, #F5F0E1 50%, #FFFAF0 75%, #FFFDF7 100%)",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background decoration */}
      <div
        style={{
          position: "fixed",
          top: -200,
          right: -200,
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(201, 168, 76, 0.05) 0%, transparent 70%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: "fixed",
          bottom: -100,
          left: -100,
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(108, 92, 231, 0.05) 0%, transparent 70%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* Header */}
      <div
        style={{
          background: "rgba(255, 253, 247, 0.9)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(200, 180, 140, 0.3)",
          position: "sticky",
          top: 0,
          zIndex: 100,
          boxShadow: "0 2px 20px rgba(92, 64, 51, 0.05)",
        }}
      >
        <div
          style={{
            maxWidth: 900,
            margin: "0 auto",
            padding: "0 2rem",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              height: 64,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginRight: 40,
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: "linear-gradient(135deg, #C9A84C, #A68A30)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 12px rgba(201, 168, 76, 0.3)",
                }}
              >
                <span style={{ color: "#FFFFFF", fontSize: 20 }}>📋</span>
              </div>
              <span
                style={{
                  fontWeight: 700,
                  fontSize: 18,
                  color: "#5C4033",
                  letterSpacing: "-0.3px",
                }}
              >
                ResumeScreen
              </span>
            </div>

            <div style={{ display: "flex", height: "100%", gap: 4 }}>
              <button
                onClick={() => setActiveTab("add")}
                style={{
                  padding: "0 24px",
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  fontSize: 14,
                  fontWeight: activeTab === "add" ? 700 : 500,
                  color: activeTab === "add" ? "#C9A84C" : "#8B7355",
                  borderBottom: activeTab === "add" ? "3px solid #C9A84C" : "3px solid transparent",
                  transition: "all 0.3s ease",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span style={{ fontSize: 16 }}>📝</span> Add Roles
              </button>
              <button
                onClick={() => setActiveTab("analyze")}
                style={{
                  padding: "0 24px",
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  fontSize: 14,
                  fontWeight: activeTab === "analyze" ? 700 : 500,
                  color: activeTab === "analyze" ? "#C9A84C" : "#8B7355",
                  borderBottom: activeTab === "analyze" ? "3px solid #C9A84C" : "3px solid transparent",
                  transition: "all 0.3s ease",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span style={{ fontSize: 16 }}>🔍</span> Analyze Resume
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "2.5rem 2rem", position: "relative", zIndex: 1 }}>
        {activeTab === "add" ? (
          <div>
            <FadeIn delay={0}>
              <div style={{ marginBottom: "2rem", textAlign: "center" }}>
                <h2
                  style={{
                    margin: 0,
                    fontSize: 32,
                    fontWeight: 800,
                    background: "linear-gradient(135deg, #5C4033, #8B7355)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    letterSpacing: "-0.5px",
                  }}
                >
                  Manage roles & keywords
                </h2>
                <p
                  style={{
                    margin: "8px 0 0",
                    fontSize: 15,
                    color: "#8B7355",
                    maxWidth: 500,
                    margin: "8px auto 0",
                  }}
                >
                  Define job roles with technical skills, soft skills, and required resume sections. All data is saved locally.
                </p>
              </div>
            </FadeIn>
            <AddRoleTab roles={roles} setRoles={setRoles} showToast={showToast} />
          </div>
        ) : (
          <div>
            <FadeIn delay={0}>
              <div style={{ marginBottom: "2rem", textAlign: "center" }}>
                <h2
                  style={{
                    margin: 0,
                    fontSize: 32,
                    fontWeight: 800,
                    background: "linear-gradient(135deg, #5C4033, #8B7355)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    letterSpacing: "-0.5px",
                  }}
                >
                  Analyze your resume
                </h2>
                <p
                  style={{
                    margin: "8px 0 0",
                    fontSize: 15,
                    color: "#8B7355",
                    maxWidth: 500,
                    margin: "8px auto 0",
                  }}
                >
                  Select a saved role, upload your resume, and get a detailed match score with suggestions.
                </p>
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