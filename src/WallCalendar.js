import { useState, useEffect, useRef, useCallback } from "react";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];

const THEMES = {
  mountain: {
    sky: ["#b8d4e8","#d6e8f5","#e8f2f8"],
    peak: "#8a9bb0", snow: "#f0f4f8",
    accent: "#1d9e75", accentDark: "#0f6e56",
    accentLight: "#e1f5ee", wave: "#378add",
    label: "Mountain", emoji: "⛰️"
  },
  ocean: {
    sky: ["#1a6b8a","#2d8aad","#4aaccf"],
    peak: "#0d4a6b", snow: "#e8f8ff",
    accent: "#185fa5", accentDark: "#0c447c",
    accentLight: "#e6f1fb", wave: "#1d9e75",
    label: "Ocean", emoji: "🌊"
  },
  forest: {
    sky: ["#3a6b2a","#5a8a3a","#7aaa5a"],
    peak: "#2a4a1a", snow: "#e8f5e8",
    accent: "#3b6d11", accentDark: "#27500a",
    accentLight: "#eaf3de", wave: "#639922",
    label: "Forest", emoji: "🌲"
  },
  desert: {
    sky: ["#c87a1a","#e09a3a","#f0b85a"],
    peak: "#8a4a0a", snow: "#fff8e8",
    accent: "#ba7517", accentDark: "#854f0b",
    accentLight: "#faeeda", wave: "#d85a30",
    label: "Desert", emoji: "🏜️"
  },
  aurora: {
    sky: ["#1a1a4a","#2a2a6a","#1a4a3a"],
    peak: "#2a1a4a", snow: "#e8e0ff",
    accent: "#7f77dd", accentDark: "#534ab7",
    accentLight: "#eeedfe", wave: "#534ab7",
    label: "Aurora", emoji: "✨"
  },
};

function drawHeroCanvas(canvas, theme) {
  if (!canvas) return;
  const t = THEMES[theme];
  const w = canvas.offsetWidth || 860;
  const h = 220;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, t.sky[0]);
  grad.addColorStop(0.5, t.sky[1]);
  grad.addColorStop(1, t.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (theme === "aurora") {
    ctx.fillStyle = "rgba(100,200,150,0.18)";
    ctx.beginPath();
    ctx.ellipse(w * 0.3, h * 0.4, w * 0.4, h * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(150,100,220,0.12)";
    ctx.beginPath();
    ctx.ellipse(w * 0.72, h * 0.3, w * 0.35, h * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (theme === "ocean") {
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.3 + i * 15);
      ctx.bezierCurveTo(w * 0.3, h * 0.2 + i * 15, w * 0.6, h * 0.45 + i * 15, w, h * 0.35 + i * 15);
      ctx.stroke();
    }
  }

  ctx.fillStyle = t.peak;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.85);
  const pts = theme === "ocean"
    ? [[0.1,0.62],[0.2,0.82],[0.3,0.52],[0.45,0.72],[0.55,0.42],[0.65,0.62],[0.75,0.46],[0.85,0.66],[1,0.56]]
    : [[0.06,0.58],[0.16,0.82],[0.26,0.48],[0.38,0.74],[0.48,0.32],[0.58,0.64],[0.68,0.38],[0.78,0.6],[0.9,0.44],[1,0.62]];
  pts.forEach(([x, y]) => ctx.lineTo(x * w, y * h));
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Lighter mountain layer
  ctx.fillStyle = t.peak + "88";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.9);
  const pts2 = [[0.15,0.72],[0.3,0.88],[0.42,0.62],[0.55,0.8],[0.65,0.55],[0.75,0.72],[0.88,0.6],[1,0.75]];
  pts2.forEach(([x, y]) => ctx.lineTo(x * w, y * h));
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Snow cap
  const mainPeak = theme === "ocean" ? [0.55, 0.42] : [0.48, 0.32];
  ctx.fillStyle = t.snow + "cc";
  ctx.beginPath();
  ctx.moveTo((mainPeak[0] - 0.06) * w, (mainPeak[1] + 0.15) * h);
  ctx.lineTo(mainPeak[0] * w, mainPeak[1] * h);
  ctx.lineTo((mainPeak[0] + 0.06) * w, (mainPeak[1] + 0.15) * h);
  ctx.closePath();
  ctx.fill();

  // Climber silhouette (mountain/desert)
  if (theme === "mountain" || theme === "desert") {
    const cx = mainPeak[0] * w + 40;
    const cy = (mainPeak[1] + 0.1) * h;
    ctx.fillStyle = "#333";
    ctx.beginPath();
    ctx.arc(cx, cy - 8, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx, cy - 5);
    ctx.lineTo(cx - 5, cy + 8);
    ctx.lineTo(cx + 5, cy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#555";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + 6, cy - 3);
    ctx.lineTo(cx + 15, cy - 12);
    ctx.stroke();
  }
}

export default function WallCalendar() {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [rangeStart, setRangeStart] = useState(null);
  const [rangeEnd, setRangeEnd] = useState(null);
  const [selecting, setSelecting] = useState(false);
  const [theme, setTheme] = useState("mountain");
  const [notes, setNotes] = useState({});
  const [noteText, setNoteText] = useState("");
  const [animDir, setAnimDir] = useState(null);
  const canvasRef = useRef(null);

  const t = THEMES[theme];

  const drawCanvas = useCallback(() => {
    drawHeroCanvas(canvasRef.current, theme);
  }, [theme]);

  useEffect(() => {
    drawCanvas();
    window.addEventListener("resize", drawCanvas);
    return () => window.removeEventListener("resize", drawCanvas);
  }, [drawCanvas]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const noteKey = rangeStart && rangeEnd
    ? `${year}-${month}-range-${Math.min(rangeStart,rangeEnd)}-${Math.max(rangeStart,rangeEnd)}`
    : `${year}-${month}`;

  useEffect(() => {
    setNoteText(notes[noteKey] || "");
  }, [noteKey, notes]);

  function navigate(dir) {
    setAnimDir(dir);
    setTimeout(() => {
      setViewDate(new Date(year, month + dir, 1));
      setAnimDir(null);
    }, 220);
  }

  function getDaysInMonth(y, m) { return new Date(y, m + 1, 0).getDate(); }
  function getFirstDayDow(y, m) {
    let d = new Date(y, m, 1).getDay();
    return d === 0 ? 6 : d - 1;
  }

  function handleDayClick(day) {
    const ts = new Date(year, month, day).getTime();
    if (!selecting) {
      setRangeStart(ts);
      setRangeEnd(null);
      setSelecting(true);
    } else {
      if (ts === rangeStart) {
        setRangeStart(null);
        setRangeEnd(null);
        setSelecting(false);
      } else {
        setRangeEnd(ts);
        setSelecting(false);
      }
    }
  }

  function clearSelection() {
    setRangeStart(null);
    setRangeEnd(null);
    setSelecting(false);
    setNoteText("");
    const newNotes = { ...notes };
    delete newNotes[noteKey];
    setNotes(newNotes);
  }

  function handleNoteChange(e) {
    const val = e.target.value;
    setNoteText(val);
    setNotes(prev => ({ ...prev, [noteKey]: val }));
  }

  const daysInMonth = getDaysInMonth(year, month);
  const startOffset = getFirstDayDow(year, month);
  const prevDays = getDaysInMonth(year, month - 1);

  const rs = rangeStart && rangeEnd ? Math.min(rangeStart, rangeEnd) : rangeStart;
  const re = rangeStart && rangeEnd ? Math.max(rangeStart, rangeEnd) : null;

  function getDayClass(day, isCurrentMonth) {
    if (!isCurrentMonth) return "other";
    const ts = new Date(year, month, day).getTime();
    const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
    const dow = new Date(year, month, day).getDay();
    const isWeekend = dow === 0 || dow === 6;
    const hasNote = Object.keys(notes).some(k => {
      if (k.includes("range")) return false;
      return k === `${year}-${month}` ? false : notes[`${year}-${month}-${day}`];
    });
    let cls = ["day"];
    if (isWeekend) cls.push("weekend");
    if (isToday) cls.push("today");
    if (hasNote) cls.push("has-note");
    if (rs && re) {
      if (ts === rs && ts === re) cls.push("rs", "re");
      else if (ts === rs) cls.push("rs");
      else if (ts === re) cls.push("re");
      else if (ts > rs && ts < re) cls.push("mid");
    } else if (rs && ts === rs) cls.push("rs", "re");
    return cls.join(" ");
  }

  const cells = [];
  for (let i = 0; i < startOffset; i++) {
    cells.push({ day: prevDays - startOffset + 1 + i, current: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, current: true });
  }
  const remaining = (7 - cells.length % 7) % 7;
  for (let i = 1; i <= remaining; i++) {
    cells.push({ day: i, current: false });
  }

  const rangeLabel = rs && re
    ? (() => {
        const s = new Date(rs), e = new Date(re);
        const days = Math.round((re - rs) / 86400000) + 1;
        return `${s.toLocaleDateString("en-IN", { month: "short", day: "numeric" })} → ${e.toLocaleDateString("en-IN", { month: "short", day: "numeric" })} · ${days} days`;
      })()
    : rs ? `${new Date(rs).toLocaleDateString("en-IN", { month: "short", day: "numeric" })} → pick end date`
    : null;

  const noteLabel = rs && re ? "Note for range" : rs ? "Note for date" : "Monthly notes";

  const accentStyle = { "--accent": t.accent, "--accent-dark": t.accentDark, "--accent-light": t.accentLight };

  return (
    <div className="app-bg" style={accentStyle}>
      <div className="cal-card">
        {/* Spiral */}
        <div className="spiral">
          {Array.from({ length: 20 }).map((_, i) => <div key={i} className="hole" />)}
        </div>

        {/* Hero */}
        <div className="hero" style={{ background: t.sky[0] }}>
          <canvas ref={canvasRef} className="hero-canvas" />
          <div className="hero-overlay">
            <div className="hero-year">{year}</div>
            <div className="hero-month">{MONTHS[month].toUpperCase()}</div>
          </div>
          <svg className="hero-wave" viewBox="0 0 860 50" preserveAspectRatio="none">
            <path d="M0,22 Q215,2 430,22 Q645,48 860,22 L860,50 L0,50 Z" fill="white" />
          </svg>
        </div>

        {/* Body */}
        <div className={`cal-body${animDir === -1 ? " slide-left" : animDir === 1 ? " slide-right" : ""}`}>
          <div className="calendar-col">
            <div className="nav-row">
              <button className="nav-btn" onClick={() => navigate(-1)}>&#8249;</button>
              <span className="month-title">{MONTHS[month]} {year}</span>
              <button className="nav-btn" onClick={() => navigate(1)}>&#8250;</button>
            </div>
            <div className="day-headers">
              {["MON","TUE","WED","THU","FRI","SAT","SUN"].map(d => (
                <div key={d} className={`dh${d === "SAT" || d === "SUN" ? " wknd" : ""}`}>{d}</div>
              ))}
            </div>
            <div className="grid">
              {cells.map((c, i) => (
                <div
                  key={i}
                  className={getDayClass(c.day, c.current)}
                  onClick={() => c.current && handleDayClick(c.day)}
                  style={c.current ? {} : { cursor: "default" }}
                >
                  {c.day}
                  {c.current && new Date(year, month, c.day).getTime() === (today.getTime() - today.getTime() % 86400000) && <span className="today-dot" />}
                </div>
              ))}
            </div>
          </div>

          <div className="notes-col">
            <div className="notes-header">
              <span>Notes</span>
              <button className="clear-btn" onClick={clearSelection}>clear</button>
            </div>
            {rangeLabel && (
              <div className="range-badge">{rangeLabel}</div>
            )}
            <div className="note-label">{noteLabel}</div>
            <textarea
              className="note-area"
              value={noteText}
              onChange={handleNoteChange}
              placeholder="Write something..."
              rows={4}
            />
            <div className="ruled-lines">
              {Array.from({ length: 8 }).map((_, i) => <div key={i} className="ruled-line" />)}
            </div>
          </div>
        </div>

        {/* Theme bar */}
        <div className="theme-bar">
          <span className="theme-lbl">Theme</span>
          {Object.entries(THEMES).map(([k, v]) => (
            <button
              key={k}
              className={`theme-btn${theme === k ? " active" : ""}`}
              onClick={() => setTheme(k)}
              style={theme === k ? { background: t.accent, color: "#fff", borderColor: t.accent } : {}}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
