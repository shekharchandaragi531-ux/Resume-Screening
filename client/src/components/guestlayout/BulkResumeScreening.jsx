import React, { useState, useCallback, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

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
  throw new Error("Unsupported file type");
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
  if (score >= 75) return { label: "Strong Match", color: "#0F6E56", bg: "#E1F5EE", border: "#1D9E75", gradient: "linear-gradient(135deg, #0F6E56, #1D9E75)", icon: "🏆" };
  if (score >= 55) return { label: "Good Match", color: "#185FA5", bg: "#E6F1FB", border: "#378ADD", gradient: "linear-gradient(135deg, #185FA5, #378ADD)", icon: "✅" };
  if (score >= 35) return { label: "Average Match", color: "#BA7517", bg: "#FAEEDA", border: "#EF9F27", gradient: "linear-gradient(135deg, #BA7517, #EF9F27)", icon: "🤔" };
  return { label: "Low Match", color: "#A32D2D", bg: "#FCEBEB", border: "#E24B4A", gradient: "linear-gradient(135deg, #A32D2D, #E24B4A)", icon: "❌" };
};

const analyzeResume = (text, role) => {
  const lower = text.toLowerCase();
  const techKeywords = role.technicalKeywords || [];
  const softKeywords = role.softSkillKeywords || [];
  const requiredSections = role.requiredSections || [];

  const foundTech = techKeywords.filter((kw) => lower.includes(kw.toLowerCase()));
  const missingTech = techKeywords.filter((kw) => !lower.includes(kw.toLowerCase()));
  const foundSoft = softKeywords.filter((kw) => lower.includes(kw.toLowerCase()));
  const missingSoft = softKeywords.filter((kw) => !lower.includes(kw.toLowerCase()));
  const foundSections = RESUME_SECTIONS.filter((s) => lower.includes(s.toLowerCase()));
  const missingSections = requiredSections.filter((s) => !lower.includes(s.toLowerCase()));

  const techScore = techKeywords.length > 0 ? (foundTech.length / techKeywords.length) * 60 : 0;
  const softScore = softKeywords.length > 0 ? (foundSoft.length / softKeywords.length) * 25 : 0;
  const sectionScore = requiredSections.length > 0 ? (1 - missingSections.length / requiredSections.length) * 15 : 15;

  return {
    foundTech,
    missingTech,
    foundSoft,
    missingSoft,
    foundSections,
    missingSections,
    total: Math.round(techScore + softScore + sectionScore),
    techScore: Math.round(techScore),
    softScore: Math.round(softScore),
    sectionScore: Math.round(sectionScore),
  };
};

// ── Premium Styles ───────────────────────────────────────────────────────────
const styles = {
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
    background: disabled ? "linear-gradient(135deg, #D4C5A0, #C4B590)" : "linear-gradient(135deg, #C9A84C, #A68A30)",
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
function FadeIn({ children, delay = 0 }) {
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
    <div ref={ref} style={{ opacity: isVisible ? 1 : 0, transform: isVisible ? "translateY(0)" : "translateY(20px)", transition: "all 0.6s cubic-bezier(0.4, 0, 0.2, 1)" }}>
      {children}
    </div>
  );
}

function Pulse({ children }) {
  return <div style={{ animation: "pulse 2s infinite" }}><style>{`@keyframes pulse { 0% { transform: scale(1); } 50% { transform: scale(1.05); } 100% { transform: scale(1); } }`}</style>{children}</div>;
}

function Float({ children }) {
  return <div style={{ animation: "float 3s ease-in-out infinite" }}><style>{`@keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }`}</style>{children}</div>;
}

function CountUp({ end, duration = 1.5 }) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) setStarted(true);
    }, { threshold: 0.5 });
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
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [started, end, duration]);

  return <span ref={ref}>{count}</span>;
}

function Toast({ msg, type = "success" }) {
  if (!msg) return null;
  const bgColors = { success: "linear-gradient(135deg, #00B894, #55EFC4)", error: "linear-gradient(135deg, #D63031, #FF7675)", info: "linear-gradient(135deg, #0984E3, #74B9FF)" };
  return (
    <div style={{ position: "fixed", bottom: 32, left: "50%", transform: "translateX(-50%)", background: bgColors[type] || bgColors.info, color: "#FFFFFF", padding: "14px 28px", borderRadius: 16, fontSize: 14, fontWeight: 600, zIndex: 9999, whiteSpace: "nowrap", boxShadow: "0 8px 32px rgba(0,0,0,0.15)", animation: "slideUp 0.3s ease, fadeOut 0.3s ease 2.7s", letterSpacing: "0.3px" }}>
      <style>{`@keyframes slideUp { from { transform: translateX(-50%) translateY(20px); opacity: 0; } to { transform: translateX(-50%) translateY(0); opacity: 1; } } @keyframes fadeOut { from { opacity: 1; } to { opacity: 0; } }`}</style>
      {msg}
    </div>
  );
}

function FileBadge({ name }) {
  const ext = name.split(".").pop().toLowerCase();
  const colors = { pdf: ["#FFE8E8", "#D63031"], docx: ["#E3F0FF", "#0984E3"], txt: ["#E8F5E9", "#00B894"] };
  const [bg, color] = colors[ext] || ["#F5F0E1", "#8B7355"];
  return <span style={{ ...styles.pill(bg, color), fontSize: 11, textTransform: "uppercase", letterSpacing: "0.5px" }}>{ext}</span>;
}

// ── Circular Progress ────────────────────────────────────────────────────────
function CircularScore({ score, size = 80, strokeWidth = 6 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const [offset, setOffset] = useState(circumference);
  const classification = classifyScore(score);

  useEffect(() => {
    setTimeout(() => setOffset(circumference - (score / 100) * circumference), 300);
  }, [score, circumference]);

  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#F5F0E1" strokeWidth={strokeWidth} />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={classification.border} strokeWidth={strokeWidth}
          strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: size * 0.22, fontWeight: 800, background: classification.gradient, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{score}</span>
        <span style={{ fontSize: size * 0.1, color: "#8B7355", fontWeight: 500 }}>/100</span>
      </div>
    </div>
  );
}

// ── Resume Card in Results ───────────────────────────────────────────────────
function ResumeResultCard({ result, rank, fileName, role, isExpanded, onToggle }) {
  const classification = classifyScore(result.total);
  const cardRef = useRef(null);

  useEffect(() => {
    if (isExpanded && cardRef.current) {
      cardRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [isExpanded]);

  const getMedal = (rank) => {
    if (rank === 1) return "🥇";
    if (rank === 2) return "🥈";
    if (rank === 3) return "🥉";
    return `#${rank}`;
  };

  return (
    <div ref={cardRef} style={{
      ...styles.glassCard,
      padding: "1.25rem",
      transition: "all 0.3s ease",
      border: isExpanded ? `2px solid ${classification.border}` : "1px solid rgba(200, 180, 140, 0.3)",
      transform: isExpanded ? "scale(1.01)" : "scale(1)",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        {/* Rank */}
        <div style={{
          fontSize: 24,
          fontWeight: 800,
          minWidth: 50,
          textAlign: "center",
          color: rank <= 3 ? "#C9A84C" : "#8B7355",
        }}>
          {getMedal(rank)}
        </div>

        {/* Score Circle */}
        <CircularScore score={result.total} size={70} strokeWidth={5} />

        {/* File Info */}
        <div style={{ flex: 1, minWidth: 150 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <FileBadge name={fileName} />
            <h4 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#5C4033", wordBreak: "break-word" }}>{fileName}</h4>
          </div>
          <div style={{
            display: "inline-block",
            padding: "4px 14px",
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 700,
            background: classification.gradient,
            color: "#FFF",
            letterSpacing: "0.3px",
          }}>
            {classification.label}
          </div>
        </div>

        {/* Quick Stats */}
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#6C5CE7" }}>{result.foundTech.length}<span style={{ fontSize: 11, color: "#8B7355" }}>/{role.technicalKeywords.length}</span></div>
            <div style={{ fontSize: 10, color: "#8B7355", fontWeight: 500 }}>Tech</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#00B894" }}>{result.foundSoft.length}<span style={{ fontSize: 11, color: "#8B7355" }}>/{role.softSkillKeywords.length}</span></div>
            <div style={{ fontSize: 10, color: "#8B7355", fontWeight: 500 }}>Soft</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#0984E3" }}>{result.foundSections.length}<span style={{ fontSize: 11, color: "#8B7355" }}>/8</span></div>
            <div style={{ fontSize: 10, color: "#8B7355", fontWeight: 500 }}>Sections</div>
          </div>
        </div>

        {/* Expand Button */}
        <button onClick={onToggle} style={{
          ...styles.secondaryButton,
          padding: "8px 16px",
          fontSize: 12,
          display: "flex",
          alignItems: "center",
          gap: 4,
        }}
          onMouseEnter={(e) => { e.target.style.background = "#F5F0E1"; }}
          onMouseLeave={(e) => { e.target.style.background = "transparent"; }}
        >
          {isExpanded ? "▲ Less" : "▼ Details"}
        </button>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div style={{ marginTop: 20, paddingTop: 20, borderTop: "1px solid #E8E0D0", animation: "fadeIn 0.3s ease" }}>
          <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }`}</style>

          {/* Score Breakdown Bars */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 20 }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 12, color: "#8B7355" }}>Technical</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: "#6C5CE7" }}>{result.techScore}/60</span>
              </div>
              <div style={{ height: 6, background: "#F5F0E1", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${(result.techScore / 60) * 100}%`, background: "#6C5CE7", borderRadius: 3, transition: "width 1s ease" }} />
              </div>
            </div>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 12, color: "#8B7355" }}>Soft Skills</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: "#00B894" }}>{result.softScore}/25</span>
              </div>
              <div style={{ height: 6, background: "#F5F0E1", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${(result.softScore / 25) * 100}%`, background: "#00B894", borderRadius: 3, transition: "width 1s ease" }} />
              </div>
            </div>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 12, color: "#8B7355" }}>Sections</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: "#0984E3" }}>{result.sectionScore}/15</span>
              </div>
              <div style={{ height: 6, background: "#F5F0E1", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${(result.sectionScore / 15) * 100}%`, background: "#0984E3", borderRadius: 3, transition: "width 1s ease" }} />
              </div>
            </div>
          </div>

          {/* Matched & Missing Keywords */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div>
              <h5 style={{ fontSize: 13, fontWeight: 700, color: "#00B894", margin: "0 0 8px" }}>✅ Matched ({result.foundTech.length + result.foundSoft.length})</h5>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                {result.foundTech.slice(0, 10).map(k => <span key={k} style={styles.pill("#E8FFF7", "#00B894")}>{k}</span>)}
                {result.foundSoft.slice(0, 5).map(k => <span key={k} style={styles.pill("#F0FFF4", "#00B894")}>{k}</span>)}
                {(result.foundTech.length + result.foundSoft.length) > 15 && <span style={{ fontSize: 11, color: "#8B7355", padding: "4px 8px" }}>+{result.foundTech.length + result.foundSoft.length - 15} more</span>}
              </div>
            </div>
            <div>
              <h5 style={{ fontSize: 13, fontWeight: 700, color: "#D63031", margin: "0 0 8px" }}>❌ Missing ({result.missingTech.length + result.missingSoft.length})</h5>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                {result.missingTech.slice(0, 10).map(k => <span key={k} style={styles.pill("#FFE8E8", "#D63031")}>{k}</span>)}
                {result.missingSoft.slice(0, 5).map(k => <span key={k} style={styles.pill("#FFF3E0", "#E17055")}>{k}</span>)}
                {(result.missingTech.length + result.missingSoft.length) > 15 && <span style={{ fontSize: 11, color: "#8B7355", padding: "4px 8px" }}>+{result.missingTech.length + result.missingSoft.length - 15} more</span>}
              </div>
            </div>
          </div>

          {/* Missing Sections */}
          {result.missingSections.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <h5 style={{ fontSize: 13, fontWeight: 700, color: "#D63031", margin: "0 0 8px" }}>📋 Missing Sections</h5>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                {result.missingSections.map(s => <span key={s} style={styles.pill("#FFE8E8", "#D63031")}>{s}</span>)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Summary Stats Bar ────────────────────────────────────────────────────────
function SummaryStats({ results, role }) {
  const avgScore = results.length > 0 ? Math.round(results.reduce((sum, r) => sum + r.total, 0) / results.length) : 0;
  const strongMatches = results.filter(r => r.total >= 75).length;
  const goodMatches = results.filter(r => r.total >= 55 && r.total < 75).length;
  const avgMatches = results.filter(r => r.total >= 35 && r.total < 55).length;
  const lowMatches = results.filter(r => r.total < 35).length;

  return (
    <div style={{
      ...styles.glassCard,
      padding: "1.5rem",
      background: "linear-gradient(135deg, #5C4033, #8B7355)",
      color: "#F0E6C8",
      marginBottom: 24,
    }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 16, textAlign: "center" }}>
        <div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#C9A84C" }}><CountUp end={results.length} /></div>
          <div style={{ fontSize: 12, fontWeight: 500, color: "#B8A88A" }}>Total Resumes</div>
        </div>
        <div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#C9A84C" }}><CountUp end={avgScore} /></div>
          <div style={{ fontSize: 12, fontWeight: 500, color: "#B8A88A" }}>Average Score</div>
        </div>
        <div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#55EFC4" }}><CountUp end={strongMatches} /></div>
          <div style={{ fontSize: 12, fontWeight: 500, color: "#B8A88A" }}>🏆 Strong</div>
        </div>
        <div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#74B9FF" }}><CountUp end={goodMatches} /></div>
          <div style={{ fontSize: 12, fontWeight: 500, color: "#B8A88A" }}>✅ Good</div>
        </div>
        <div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#FAB1A0" }}><CountUp end={avgMatches} /></div>
          <div style={{ fontSize: 12, fontWeight: 500, color: "#B8A88A" }}>🤔 Average</div>
        </div>
        <div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#FF7675" }}><CountUp end={lowMatches} /></div>
          <div style={{ fontSize: 12, fontWeight: 500, color: "#B8A88A" }}>❌ Low</div>
        </div>
      </div>
    </div>
  );
}

// ── Main Bulk Screening Page ─────────────────────────────────────────────────
export default function BulkResumeScreening() {
  const [roles, setRoles] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [expandedCard, setExpandedCard] = useState(null);
  const [toast, setToast] = useState("");
  const [toastType, setToastType] = useState("success");
  const [sortBy, setSortBy] = useState("score"); // "score", "name", "tech", "soft"
  const fileInputRef = useRef(null);
    const navigate = useNavigate();
  const selectedRole = roles.find((r) => r.id === Number(selectedRoleId));

  useEffect(() => {
    const storedRoles = loadRolesFromStorage();
    if (storedRoles.length > 0) {
      setRoles(storedRoles);
    } else {
      fetch('/roles.json')
        .then(res => res.json())
        .then(defaultRoles => {
          setRoles(defaultRoles);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultRoles));
        })
        .catch(() => setRoles([]));
    }
  }, []);

  const showToast = (msg, type = "success") => {
    setToast(msg);
    setToastType(type);
    setTimeout(() => setToast(""), 3000);
  };

  const handleFileUpload = useCallback(async (files) => {
    
    const fileArray = Array.from(files);
    const validExtensions = ["txt", "pdf", "docx"];
    const validFiles = fileArray.filter(f => {
      const ext = f.name.split(".").pop().toLowerCase();
      return validExtensions.includes(ext);
    });

    if (validFiles.length === 0) {
      showToast("Please upload .txt, .pdf, or .docx files only.", "error");
      return;
    }

    if (validFiles.length !== fileArray.length) {
      showToast(`${fileArray.length - validFiles.length} file(s) skipped (unsupported format).`, "info");
    }

    const newFiles = validFiles.filter(
      f => !uploadedFiles.find(uf => uf.name === f.name && uf.size === f.size)
    );

    if (newFiles.length === 0) {
      showToast("All files already uploaded.", "info");
      return;
    }

    setUploadedFiles(prev => [...prev, ...newFiles]);
    showToast(`${newFiles.length} file(s) added.`, "success");
  }, [uploadedFiles]);

  const removeFile = (index) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const clearAllFiles = () => {
    setUploadedFiles([]);
    setResults(null);
    setExpandedCard(null);
  };

  const startAnalysis = async () => {
    if (!selectedRole) {
      showToast("Please select a role first.", "error");
      return;
    }
    if (uploadedFiles.length === 0) {
      showToast("Please upload at least one resume.", "error");
      return;
    }

    setLoading(true);
    const analysisResults = [];

    for (let i = 0; i < uploadedFiles.length; i++) {
      const file = uploadedFiles[i];
      try {
        const text = await parseFile(file);
        const result = analyzeResume(text, selectedRole);
        analysisResults.push({
          fileName: file.name,
          fileSize: file.size,
          result,
        });
      } catch (err) {
        analysisResults.push({
          fileName: file.name,
          fileSize: file.size,
          result: null,
          error: err.message,
        });
      }
    }

    // Sort by score descending
    analysisResults.sort((a, b) => {
      if (a.error && !b.error) return 1;
      if (!a.error && b.error) return -1;
      if (a.error && b.error) return 0;
      return b.result.total - a.result.total;
    });

    setResults(analysisResults);
    setLoading(false);
    showToast(`✅ Analysis complete! ${analysisResults.filter(r => !r.error).length} resume(s) analyzed.`, "success");
  };

  const resetAll = () => {
    setResults(null);
    setUploadedFiles([]);
    setSelectedRoleId("");
    setExpandedCard(null);
  };

  const getSortedResults = () => {
    if (!results) return [];
    const validResults = results.filter(r => !r.error);
    const errorResults = results.filter(r => r.error);

    const sorted = [...validResults];
    if (sortBy === "score") sorted.sort((a, b) => b.result.total - a.result.total);
    if (sortBy === "name") sorted.sort((a, b) => a.fileName.localeCompare(b.fileName));
    if (sortBy === "tech") sorted.sort((a, b) => b.result.techScore - a.result.techScore);
    if (sortBy === "soft") sorted.sort((a, b) => b.result.softScore - a.result.softScore);

    return [...sorted, ...errorResults];
  };

  const exportResults = () => {
    if (!results) return;
    const csvContent = [
      ["Rank", "File Name", "Score", "Technical", "Soft Skills", "Sections", "Classification"],
      ...getSortedResults().map((r, i) => [
        r.error ? "Error" : i + 1,
        r.fileName,
        r.error ? "Error" : r.result.total,
        r.error ? "-" : `${r.result.foundTech.length}/${selectedRole.technicalKeywords.length}`,
        r.error ? "-" : `${r.result.foundSoft.length}/${selectedRole.softSkillKeywords.length}`,
        r.error ? "-" : `${r.result.foundSections.length}/8`,
        r.error ? r.error : classifyScore(r.result.total).label,
      ]),
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `resume_screening_${selectedRole?.name || "results"}_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("📥 Results exported as CSV!", "success");
  };

  if (results) {
    const sortedResults = getSortedResults();

    return (
      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "2rem 1.5rem" }}>
        
        <FadeIn delay={0.1}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: "#5C4033", letterSpacing: "-0.5px" }}>
                📊 Screening Results
              </h2>
              <p style={{ margin: "4px 0 0", fontSize: 14, color: "#8B7355" }}>
                {selectedRole?.name} · {sortedResults.filter(r => !r.error).length} analyzed
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{ ...styles.premiumInput, width: "auto", padding: "8px 32px 8px 12px", cursor: "pointer", appearance: "none", backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%235C4033' viewBox='0 0 16 16'%3E%3Cpath d='M8 11L3 6h10l-5 5z'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 10px center" }}
              >
                <option value="score">Sort by Score</option>
                <option value="name">Sort by Name</option>
                <option value="tech">Sort by Technical</option>
                <option value="soft">Sort by Soft Skills</option>
              </select>
              <button onClick={exportResults} style={styles.secondaryButton}
                onMouseEnter={e => e.target.style.background = "#F5F0E1"}
                onMouseLeave={e => e.target.style.background = "transparent"}>
                📥 Export CSV
              </button>
              <button onClick={resetAll} style={styles.secondaryButton}
                onMouseEnter={e => e.target.style.background = "#F5F0E1"}
                onMouseLeave={e => e.target.style.background = "transparent"}>
                🔄 New Screening
              </button>
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.2}>
          <SummaryStats results={sortedResults.filter(r => !r.error)} role={selectedRole} />
        </FadeIn>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {sortedResults.map((item, index) => (
            <FadeIn key={index} delay={index * 0.05}>
              {item.error ? (
                <div style={{ ...styles.glassCard, padding: "1rem", border: "2px solid #FFB8B8", background: "#FFF5F5" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 20 }}>⚠️</span>
                    <div>
                      <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "#D63031" }}>{item.fileName}</p>
                      <p style={{ margin: "2px 0 0", fontSize: 12, color: "#8B7355" }}>Error: {item.error}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <ResumeResultCard
                  result={item.result}
                  rank={index + 1}
                  fileName={item.fileName}
                  role={selectedRole}
                  isExpanded={expandedCard === index}
                  onToggle={() => setExpandedCard(expandedCard === index ? null : index)}
                />
              )}
            </FadeIn>
          ))}
        </div>
      </div>
    );
  }

  // Upload screen
  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "2rem 1.5rem" }}>
      <FadeIn delay={0.1}>
        <div style={{ marginBottom: "2rem" }}>

            <button 
  onClick={() => navigate("/")}
  style={{
    padding: "10px 24px", 
    border: "2px solid #E8E0D0", 
    background: "transparent", 
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 500,
    color: "#5C4033",
    borderRadius: 12,
    transition: "all 0.3s ease", 
    display: "flex", 
    alignItems: "center", 
    gap: 8,
    marginBottom: 16,
  }}
  onMouseEnter={(e) => { e.target.style.background = "#F5F0E1"; }}
  onMouseLeave={(e) => { e.target.style.background = "transparent"; }}
>
  ← Back to Home
</button>


          <h2 style={{ margin: 0, fontSize: 28, fontWeight: 800, background: "linear-gradient(135deg, #5C4033, #C9A84C)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: "-0.5px" }}>
            📋 Bulk Resume Screening
          </h2>
          <p style={{ margin: "4px 0 0", fontSize: 15, color: "#8B7355" }}>
            Select a role, upload multiple resumes, and rank candidates automatically.
          </p>
        </div>
      </FadeIn>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {/* Step 1: Select Role */}
        <FadeIn delay={0.2}>
          <div style={{ ...styles.glassCard, padding: "2rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
              <Float><span style={{ fontSize: 32 }}>🎯</span></Float>
              <div>
                <h3 style={{ ...styles.sectionTitle, margin: 0 }}>1. Select Target Role</h3>
                <p style={{ margin: "4px 0 0", fontSize: 13, color: "#8B7355" }}>Choose the job role to match resumes against.</p>
              </div>
            </div>
            {roles.length === 0 ? (
              <div style={{ padding: "2rem", textAlign: "center", background: "linear-gradient(135deg, #FFF8E1, #FFF3E0)", borderRadius: 12, border: "2px solid #F0E6C8", marginTop: 12 }}>
                <p style={{ fontSize: 14, color: "#A68A30", fontWeight: 600 }}>⚠️ No roles found. Add roles first in the "Add Roles" tab.</p>
              </div>
            ) : (
              <select
                style={{ ...styles.premiumInput, marginTop: 12, cursor: "pointer", appearance: "none", backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%235C4033' viewBox='0 0 16 16'%3E%3Cpath d='M8 11L3 6h10l-5 5z'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 16px center", paddingRight: "40px" }}
                value={selectedRoleId}
                onChange={(e) => setSelectedRoleId(e.target.value)}
              >
                <option value="">— Choose a role —</option>
                {roles.map(r => <option key={r.id} value={r.id}>{r.name} ({r.technicalKeywords.length + r.softSkillKeywords.length} keywords)</option>)}
              </select>
            )}
            {selectedRole && (
              <div style={{ marginTop: 12, padding: "10px 14px", background: "#F0EEFF", borderRadius: 10, border: "1px solid #D4C8FF" }}>
                <p style={{ margin: 0, fontSize: 13, color: "#4834D4", fontWeight: 600 }}>
                  🎯 {selectedRole.technicalKeywords.length} technical + {selectedRole.softSkillKeywords.length} soft keywords · {selectedRole.requiredSections?.length || 0} required sections
                </p>
              </div>
            )}
          </div>
        </FadeIn>

        {/* Step 2: Upload Resumes */}
        <FadeIn delay={0.3}>
          <div style={{ ...styles.glassCard, padding: "2rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
              <Float><span style={{ fontSize: 32 }}>📁</span></Float>
              <div>
                <h3 style={{ ...styles.sectionTitle, margin: 0 }}>2. Upload Resumes</h3>
                <p style={{ margin: "4px 0 0", fontSize: 13, color: "#8B7355" }}>Upload multiple .txt, .pdf, or .docx files at once.</p>
              </div>
            </div>

            {/* Drop zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFileUpload(e.dataTransfer.files); }}
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: `3px dashed ${dragOver ? "#C9A84C" : "#E8E0D0"}`,
                borderRadius: 20,
                padding: "2.5rem 2rem",
                textAlign: "center",
                background: dragOver ? "linear-gradient(135deg, #FFF8E1, #FFF3E0)" : "linear-gradient(135deg, #FFFDF7, #FFFAF0)",
                cursor: "pointer",
                transition: "all 0.3s ease",
                marginTop: 12,
              }}
            >
              <Float><span style={{ fontSize: 48 }}>📤</span></Float>
              <p style={{ margin: "12px 0 0", fontSize: 16, color: "#5C4033", fontWeight: 600 }}>Drop multiple resumes here</p>
              <p style={{ margin: "6px 0 0", fontSize: 13, color: "#8B7355" }}>or click to browse · Supports .txt, .pdf, .docx</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.pdf,.docx"
                multiple
                style={{ display: "none" }}
                onChange={(e) => {
                  handleFileUpload(e.target.files);
                  e.target.value = "";
                }}
              />
            </div>

            {/* File list */}
            {uploadedFiles.length > 0 && (
              <div style={{ marginTop: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <h4 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "#5C4033" }}>
                    📎 {uploadedFiles.length} file{uploadedFiles.length !== 1 ? "s" : ""} uploaded
                  </h4>
                  <button onClick={clearAllFiles} style={{ ...styles.secondaryButton, fontSize: 12, padding: "6px 14px", color: "#D63031", borderColor: "#FFE8E8" }}
                    onMouseEnter={e => e.target.style.background = "#FFE8E8"}
                    onMouseLeave={e => e.target.style.background = "transparent"}>
                    ✕ Clear all
                  </button>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {uploadedFiles.map((file, index) => (
                    <div key={index} style={{
                      display: "flex", alignItems: "center", gap: 8,
                      padding: "8px 14px", borderRadius: 25,
                      background: "#F5F0E1", border: "1px solid #E8E0D0",
                      fontSize: 13, color: "#5C4033",
                      transition: "all 0.3s ease",
                    }}
                      onMouseEnter={e => { e.target.style.borderColor = "#D63031"; e.target.style.background = "#FFE8E8"; }}
                      onMouseLeave={e => { e.target.style.borderColor = "#E8E0D0"; e.target.style.background = "#F5F0E1"; }}
                    >
                      <FileBadge name={file.name} />
                      <span style={{ maxWidth: 150, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{file.name}</span>
                      <span style={{ cursor: "pointer", fontSize: 16, color: "#8B7355", fontWeight: 700, paddingLeft: 4 }}
                        onClick={(e) => { e.stopPropagation(); removeFile(index); }}>
                        ×
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </FadeIn>

        {/* Analyze Button */}
        <FadeIn delay={0.4}>
          <button
            onClick={startAnalysis}
            disabled={!selectedRole || uploadedFiles.length === 0 || loading}
            style={{
              ...styles.primaryButton(!selectedRole || uploadedFiles.length === 0 || loading),
              padding: "18px 36px",
              fontSize: 17,
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
            }}
            onMouseEnter={(e) => {
              if (selectedRole && uploadedFiles.length > 0 && !loading) {
                e.target.style.transform = "translateY(-2px)";
                e.target.style.boxShadow = "0 8px 30px rgba(201, 168, 76, 0.5)";
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "0 4px 15px rgba(201, 168, 76, 0.4)";
            }}
          >
            {loading ? (
              <><Pulse><span>🔄</span></Pulse> Analyzing {uploadedFiles.length} resume{uploadedFiles.length !== 1 ? "s" : ""}...</>
            ) : (
              <><span>🔍</span> Analyze {uploadedFiles.length} resume{uploadedFiles.length !== 1 ? "s" : ""} <span style={{ fontSize: 18 }}>→</span></>
            )}
          </button>
        </FadeIn>
      </div>

      <Toast msg={toast} type={toastType} />
    </div>
  );
}