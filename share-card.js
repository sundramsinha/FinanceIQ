import { useEffect, useRef, useState } from "react";

const SAMPLE = {
  name: "Arjun Mehta",
  score: 2340,
  correct: 13,
  total: 15,
  accuracy: 87,
  streak: 5,
  grade: "Fund Expert",
  mode: "Standard",
  date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }),
  breakdown: ["c","c","w","c","c","c","s","c","c","w","c","c","c","c","w"],
  badges: ["SIP Master", "Streak King"],
};

const GRADES = {
  "Market Wizard":    { emoji: "🏆", color: "#16a369", bg: "#e8f7f1" },
  "Fund Expert":      { emoji: "⭐", color: "#2563eb", bg: "#eff6ff" },
  "Budding Investor": { emoji: "📈", color: "#d97706", bg: "#fef3c7" },
  "Keep Learning":    { emoji: "📚", color: "#dc2626", bg: "#fee2e2" },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCard(canvas, data) {
  const W = 900, H = 520;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const g = GRADES[data.grade] || GRADES["Fund Expert"];

  // Background
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, "#0a3d2e");
  bgGrad.addColorStop(0.6, "#0f5c42");
  bgGrad.addColorStop(1, "#1a5c40");
  ctx.fillStyle = bgGrad;
  roundRect(ctx, 0, 0, W, H, 24); ctx.fill();

  // Decorative circles
  ctx.save(); ctx.globalAlpha = 0.06; ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(W - 60, 60, 130, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(W - 20, H - 40, 90, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(60, H - 60, 70, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Subtle grid
  ctx.save(); ctx.globalAlpha = 0.04; ctx.strokeStyle = "#fff"; ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  ctx.restore();

  // Branding pill
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  roundRect(ctx, 32, 28, 148, 36, 10); ctx.fill();
  ctx.fillStyle = "#7dd3b0";
  ctx.font = "700 14px Inter,system-ui,sans-serif";
  ctx.fillText("📊  FinanceIQ", 50, 51);

  // Date
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.font = "500 13px Inter,system-ui,sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(data.date, W - 36, 51);
  ctx.textAlign = "left";

  // Grade badge
  ctx.fillStyle = g.bg;
  roundRect(ctx, 32, 84, 168, 42, 12); ctx.fill();
  ctx.fillStyle = g.color;
  ctx.font = "700 15px Inter,system-ui,sans-serif";
  ctx.fillText(`${g.emoji}  ${data.grade}`, 50, 110);

  // Name
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 40px Inter,system-ui,sans-serif";
  ctx.fillText(data.name || "Anonymous", 32, 178);

  // Sub
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = "500 15px Inter,system-ui,sans-serif";
  ctx.fillText(`${data.mode} Mode  ·  India Finance Quiz`, 32, 206);

  // Divider
  ctx.fillStyle = "rgba(255,255,255,0.1)"; ctx.fillRect(32, 222, W - 64, 1);

  // Score box
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  roundRect(ctx, 32, 238, 195, 115, 16); ctx.fill();
  ctx.fillStyle = "#7dd3b0";
  ctx.font = "600 11px Inter,system-ui,sans-serif";
  ctx.letterSpacing = "0.08em";
  ctx.fillText("FINAL SCORE", 52, 263);
  ctx.letterSpacing = "0";
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 56px Inter,system-ui,sans-serif";
  ctx.fillText(data.score, 50, 326);

  // Stat boxes
  const stats = [
    { label: "CORRECT",     value: `${data.correct}/${data.total}` },
    { label: "ACCURACY",    value: `${data.accuracy}%` },
    { label: "BEST STREAK", value: `${data.streak}x 🔥` },
  ];
  stats.forEach((s, i) => {
    const sx = 248 + i * 196;
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    roundRect(ctx, sx, 238, 176, 115, 16); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.font = "600 11px Inter,system-ui,sans-serif";
    ctx.fillText(s.label, sx + 18, 263);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 34px Inter,system-ui,sans-serif";
    ctx.fillText(s.value, sx + 18, 322);
  });

  // Badges
  if (data.badges?.length) {
    let bx = 32;
    const by = 390;
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.font = "600 11px Inter,system-ui,sans-serif";
    ctx.fillText("ACHIEVEMENTS", bx, by);
    data.badges.forEach(b => {
      const label = `🎖 ${b}`;
      ctx.font = "600 13px Inter,system-ui,sans-serif";
      const tw = ctx.measureText(label).width + 28;
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      roundRect(ctx, bx, by + 10, tw, 32, 10); ctx.fill();
      ctx.fillStyle = "#7dd3b0";
      ctx.fillText(label, bx + 14, by + 31);
      bx += tw + 12;
    });
  }

  // Footer
  ctx.fillStyle = "rgba(255,255,255,0.1)"; ctx.fillRect(32, H - 50, W - 64, 1);
  ctx.fillStyle = "rgba(255,255,255,0.38)";
  ctx.font = "500 12px Inter,system-ui,sans-serif";
  ctx.fillText("Challenge me on FinanceIQ — India's #1 Finance Quiz App", 32, H - 22);
  ctx.textAlign = "right"; ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillText("financeiq.netlify.app", W - 36, H - 22);
  ctx.textAlign = "left";
}

export default function App() {
  const canvasRef = useRef(null);
  const [data, setData] = useState(SAMPLE);
  const [editing, setEditing] = useState(false);
  const [inputVal, setInputVal] = useState(SAMPLE.name);
  const [status, setStatus] = useState(null); // "downloaded" | "sharing" | null

  useEffect(() => {
    if (canvasRef.current) drawCard(canvasRef.current, data);
  }, [data]);

  const saveName = () => {
    setData(d => ({ ...d, name: inputVal.trim() || "Anonymous" }));
    setEditing(false);
  };

  const download = () => {
    const a = document.createElement("a");
    a.download = `financeiq-${data.name.replace(/\s+/g, "-").toLowerCase()}.png`;
    a.href = canvasRef.current.toDataURL("image/png");
    a.click();
    setStatus("downloaded");
    setTimeout(() => setStatus(null), 2500);
  };

  const share = async () => {
    setStatus("sharing");
    try {
      const blob = await new Promise(res => canvasRef.current.toBlob(res, "image/png"));
      const file = new File([blob], "financeiq-score.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "My FinanceIQ Score", text: `I scored ${data.score} pts as ${data.grade} on FinanceIQ! 🏆 Can you beat me?` });
      } else if (navigator.share) {
        await navigator.share({ title: "My FinanceIQ Score", text: `I scored ${data.score} pts on FinanceIQ! 🏆`, url: "https://financeiq.netlify.app" });
      } else {
        download();
      }
    } catch (e) { /* user cancelled */ }
    setStatus(null);
  };

  return (
    <div style={{ fontFamily: "Inter,system-ui,sans-serif", padding: "1.25rem 1rem", maxWidth: 680, margin: "0 auto" }}>

      {/* Header */}
      <div style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f1a16", marginBottom: 4, letterSpacing: "-.4px" }}>Your Score Card</h2>
        <p style={{ fontSize: 13, color: "#9ca3af", fontWeight: 500 }}>Edit your name, then download or share</p>
      </div>

      {/* Card preview */}
      <div style={{ borderRadius: 18, overflow: "hidden", border: "1px solid rgba(0,0,0,0.08)", marginBottom: "1rem", boxShadow: "0 8px 32px rgba(0,0,0,0.1)" }}>
        <canvas ref={canvasRef} style={{ width: "100%", display: "block" }} />
      </div>

      {/* Name editor */}
      <div style={{ background: "#fff", border: "1.5px solid", borderColor: editing ? "#16a369" : "rgba(0,0,0,0.08)", borderRadius: 14, padding: "12px 16px", marginBottom: "1rem", display: "flex", alignItems: "center", gap: 10, transition: "border-color .2s" }}>
        <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#e8f7f1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>👤</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", letterSpacing: ".06em", textTransform: "uppercase", marginBottom: 3 }}>Your Name on Card</div>
          {editing ? (
            <input
              autoFocus
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") saveName(); if (e.key === "Escape") setEditing(false); }}
              maxLength={30}
              placeholder="Enter your name..."
              style={{ width: "100%", border: "none", outline: "none", fontSize: 16, fontWeight: 700, color: "#0f1a16", fontFamily: "inherit", background: "transparent" }}
            />
          ) : (
            <div style={{ fontSize: 16, fontWeight: 700, color: "#0f1a16" }}>{data.name}</div>
          )}
        </div>
        {editing ? (
          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={saveName} style={{ padding: "7px 16px", background: "#0a3d2e", border: "none", borderRadius: 9, fontSize: 13, fontWeight: 700, color: "#fff", cursor: "pointer", fontFamily: "inherit" }}>Save</button>
            <button onClick={() => { setInputVal(data.name); setEditing(false); }} style={{ padding: "7px 14px", background: "#f3f4f6", border: "none", borderRadius: 9, fontSize: 13, fontWeight: 600, color: "#555", cursor: "pointer", fontFamily: "inherit" }}>Cancel</button>
          </div>
        ) : (
          <button onClick={() => { setInputVal(data.name); setEditing(true); }} style={{ padding: "7px 16px", background: "#e8f7f1", border: "1.5px solid #16a369", borderRadius: 9, fontSize: 13, fontWeight: 700, color: "#0a3d2e", cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 5 }}>
            ✏️ Edit
          </button>
        )}
      </div>

      {/* Score summary chips */}
      <div style={{ display: "flex", gap: 8, marginBottom: "1rem", flexWrap: "wrap" }}>
        {[
          { label: "Score", val: data.score, bg: "#e8f7f1", color: "#0a3d2e" },
          { label: "Accuracy", val: `${data.accuracy}%`, bg: "#eff6ff", color: "#1e3a8a" },
          { label: "Grade", val: `${GRADES[data.grade]?.emoji} ${data.grade}`, bg: "#fef3c7", color: "#78350f" },
          { label: "Streak", val: `${data.streak}x 🔥`, bg: "#fee2e2", color: "#7f1d1d" },
        ].map(c => (
          <div key={c.label} style={{ background: c.bg, borderRadius: 10, padding: "7px 14px", display: "flex", flexDirection: "column", gap: 1 }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: c.color, opacity: .6, textTransform: "uppercase", letterSpacing: ".05em" }}>{c.label}</span>
            <span style={{ fontSize: 14, fontWeight: 800, color: c.color }}>{c.val}</span>
          </div>
        ))}
      </div>

      {/* Action buttons */}
      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={download} style={{ flex: 1, padding: "14px", background: "#0a3d2e", border: "none", borderRadius: 13, fontSize: 15, fontWeight: 700, color: "#fff", cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "opacity .15s" }}>
          {status === "downloaded" ? "✅ Downloaded!" : "⬇️ Download PNG"}
        </button>
        <button onClick={share} style={{ flex: 1, padding: "14px", background: "#fff", border: "1.5px solid rgba(0,0,0,0.1)", borderRadius: 13, fontSize: 15, fontWeight: 700, color: "#0a3d2e", cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          {status === "sharing" ? "⏳ Sharing..." : "📤 Share Card"}
        </button>
      </div>

      <p style={{ fontSize: 11, color: "#9ca3af", textAlign: "center", marginTop: 12, fontWeight: 500 }}>
        On mobile — Share sends the image directly to WhatsApp, Instagram & more
      </p>
    </div>
  );
}