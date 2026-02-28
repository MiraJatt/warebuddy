import { useState, useEffect, useRef } from "react";

// ─── DESIGN TOKENS ──────────────────────────────────────────────────────────
const tokens = {
  bg: "#0A0C10",
  surface: "#11141A",
  surfaceHigh: "#181D26",
  border: "#1E2533",
  borderBright: "#2A3347",
  accent: "#00E5CC",
  accentDim: "#00B8A4",
  accentGlow: "rgba(0,229,204,0.15)",
  warn: "#FF9F43",
  danger: "#FF5C5C",
  success: "#2ECC71",
  muted: "#4A5568",
  text: "#E2E8F0",
  textDim: "#8896A7",
};

// ─── GLOBAL STYLES ───────────────────────────────────────────────────────────
const globalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@400;500;600;700;800&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  html{font-size:14px}
  body{background:${tokens.bg};color:${tokens.text};font-family:'Syne',sans-serif;line-height:1.5;overflow:hidden}
  ::-webkit-scrollbar{width:4px;height:4px}
  ::-webkit-scrollbar-track{background:${tokens.surface}}
  ::-webkit-scrollbar-thumb{background:${tokens.border};border-radius:2px}
  ::-webkit-scrollbar-thumb:hover{background:${tokens.borderBright}}
  button{cursor:pointer;border:none;background:none;font-family:'Syne',sans-serif}
  input,select,textarea{font-family:'Syne',sans-serif}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
  @keyframes slideIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
  @keyframes glow{0%,100%{box-shadow:0 0 8px ${tokens.accentGlow}}50%{box-shadow:0 0 24px rgba(0,229,204,.35)}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes scanline{0%{top:-10%}100%{top:110%}}
  @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
  .animate-in{animation:slideIn .3s ease both}
  .mono{font-family:'Space Mono',monospace}
  .glow-border{animation:glow 3s ease-in-out infinite}
`;

// ─── ICONS (SVG inline) ──────────────────────────────────────────────────────
const Icon = ({ name, size = 16, color = "currentColor" }) => {
  const icons = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    accounting: <><path d="M2 3h20v18H2z" opacity=".15"/><path d="M2 3h20M2 3v18M22 3v18M2 21h20"/><path d="M7 8h10M7 12h7M7 16h4"/></>,
    invoice: <><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></>,
    inventory: <><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></>,
    camera: <><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></>,
    ai: <><path d="M12 2a10 10 0 110 20A10 10 0 0112 2z" opacity=".2"/><path d="M12 6v6l4 2"/><circle cx="12" cy="12" r="2"/></>,
    bell: <><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></>,
    search: <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
    plus: <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    trend_up: <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></>,
    trend_down: <><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></>,
    eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>,
    alert: <><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>,
    check: <><polyline points="20 6 9 17 4 12"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/></>,
    user: <><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
    warehouse: <><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
    dollar: <><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></>,
    scan: <><path d="M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2"/><line x1="7" y1="12" x2="17" y2="12"/></>,
    zap: <><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></>,
    package: <><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></>,
    layers: <><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {icons[name] || null}
    </svg>
  );
};

// ─── SPARKLINE ───────────────────────────────────────────────────────────────
const Sparkline = ({ data, color = tokens.accent, height = 40 }) => {
  const max = Math.max(...data), min = Math.min(...data);
  const range = max - min || 1;
  const w = 120;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${height - ((v - min) / range) * (height - 4)}`).join(" ");
  const area = `M0,${height} L${pts.split(" ").map(p => p).join(" L")} L${w},${height} Z`;
  return (
    <svg width={w} height={height} viewBox={`0 0 ${w} ${height}`}>
      <defs>
        <linearGradient id={`grad-${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity=".3"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#grad-${color.replace("#","")})`}/>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5"/>
    </svg>
  );
};

// ─── MINI DONUT ──────────────────────────────────────────────────────────────
const Donut = ({ value, max, color = tokens.accent, size = 56 }) => {
  const r = 22, cx = size/2, cy = size/2;
  const circ = 2 * Math.PI * r;
  const pct = value / max;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={tokens.border} strokeWidth="4"/>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="4"
        strokeDasharray={`${pct * circ} ${circ}`} strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`} style={{transition:"stroke-dasharray .5s ease"}}/>
      <text x={cx} y={cy+5} textAnchor="middle" fill={tokens.text} fontSize="12" fontFamily="Space Mono">{Math.round(pct*100)}%</text>
    </svg>
  );
};

// ─── BAR CHART ───────────────────────────────────────────────────────────────
const BarChart = ({ data, labels, color = tokens.accent }) => {
  const max = Math.max(...data.map(d => Math.max(...(Array.isArray(d) ? d : [d]))));
  const h = 120, w = 320, pad = 8, barW = (w - (data.length + 1) * pad) / data.length;
  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h + 20}`} style={{overflow:"visible"}}>
      {data.map((val, i) => {
        const vals = Array.isArray(val) ? val : [val];
        const x = pad + i * (barW + pad);
        return (
          <g key={i}>
            {vals.map((v, j) => {
              const bh = (v / max) * h;
              const colors = [tokens.accent, tokens.warn];
              const bwSplit = barW / vals.length - 2;
              return (
                <rect key={j} x={x + j * (bwSplit + 2)} y={h - bh} width={bwSplit} height={bh}
                  fill={colors[j] || color} rx="2" opacity="0.85"/>
              );
            })}
            {labels && <text x={x + barW/2} y={h+14} textAnchor="middle" fill={tokens.textDim} fontSize="9" fontFamily="Space Mono">{labels[i]}</text>}
          </g>
        );
      })}
    </svg>
  );
};

// ─── KPI CARD ─────────────────────────────────────────────────────────────────
const KpiCard = ({ label, value, delta, spark, icon, accent = tokens.accent }) => {
  const up = delta >= 0;
  return (
    <div style={{
      background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`,
      borderRadius: 12, padding: "20px 20px 16px", position: "relative", overflow: "hidden",
      animation: "slideIn .35s ease both",
    }}>
      <div style={{position:"absolute",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,transparent,${accent},transparent)`,opacity:.6}}/>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
        <div>
          <div style={{color:tokens.textDim,fontSize:11,letterSpacing:".08em",textTransform:"uppercase",marginBottom:6}}>{label}</div>
          <div style={{fontSize:26,fontWeight:700,color:tokens.text,fontFamily:"Space Mono",letterSpacing:"-1px"}}>{value}</div>
        </div>
        <div style={{width:36,height:36,borderRadius:8,background:`rgba(0,0,0,.3)`,border:`1px solid ${tokens.border}`,display:"flex",alignItems:"center",justifyContent:"center",color:accent}}>
          <Icon name={icon} size={18} color={accent}/>
        </div>
      </div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:4,fontSize:11,color:up?tokens.success:tokens.danger}}>
          <Icon name={up?"trend_up":"trend_down"} size={12} color={up?tokens.success:tokens.danger}/>
          {Math.abs(delta)}% vs last period
        </div>
        {spark && <Sparkline data={spark} color={accent}/>}
      </div>
    </div>
  );
};

// ─── STATUS BADGE ────────────────────────────────────────────────────────────
const Badge = ({ status }) => {
  const map = {
    paid: [tokens.success, "PAID"], pending: [tokens.warn, "PENDING"],
    overdue: [tokens.danger, "OVERDUE"], draft: [tokens.muted, "DRAFT"],
    active: [tokens.accent, "ACTIVE"], low: [tokens.danger, "LOW STOCK"],
    ok: [tokens.success, "OK"], alert: [tokens.warn, "ALERT"],
  };
  const [color, label] = map[status] || [tokens.muted, status.toUpperCase()];
  return (
    <span style={{
      background:`${color}18`, border:`1px solid ${color}40`, color,
      borderRadius:4, padding:"2px 8px", fontSize:10, fontFamily:"Space Mono",
      letterSpacing:".06em", whiteSpace:"nowrap",
    }}>{label}</span>
  );
};

// ─── TABLE ───────────────────────────────────────────────────────────────────
const Table = ({ cols, rows }) => (
  <div style={{overflowX:"auto"}}>
    <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
      <thead>
        <tr>
          {cols.map(c => (
            <th key={c} style={{textAlign:"left",padding:"8px 12px",color:tokens.textDim,fontSize:11,letterSpacing:".06em",textTransform:"uppercase",borderBottom:`1px solid ${tokens.border}`,fontWeight:500}}>{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} style={{borderBottom:`1px solid ${tokens.border}20`,transition:"background .15s"}}
            onMouseEnter={e=>e.currentTarget.style.background=tokens.surfaceHigh}
            onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
            {r.map((cell, j) => (
              <td key={j} style={{padding:"10px 12px",color:tokens.text}}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// ─── SECTION HEADER ──────────────────────────────────────────────────────────
const SectionHeader = ({ title, sub, action }) => (
  <div style={{display:"flex",alignItems:"baseline",justifyContent:"space-between",marginBottom:20}}>
    <div>
      <div style={{fontSize:20,fontWeight:700,color:tokens.text,letterSpacing:"-.3px"}}>{title}</div>
      {sub && <div style={{fontSize:12,color:tokens.textDim,marginTop:2}}>{sub}</div>}
    </div>
    {action}
  </div>
);

const Btn = ({ children, variant = "ghost", onClick, icon, small }) => {
  const styles = {
    primary: { background: tokens.accent, color: "#000", fontWeight: 700 },
    danger: { background: tokens.danger + "20", color: tokens.danger, border: `1px solid ${tokens.danger}40` },
    ghost: { background: "transparent", color: tokens.textDim, border: `1px solid ${tokens.border}` },
  };
  return (
    <button onClick={onClick} style={{
      display:"flex",alignItems:"center",gap:6,padding:small?"6px 12px":"8px 16px",
      borderRadius:8,fontSize:small?11:13,fontWeight:600,letterSpacing:".01em",
      transition:"all .2s",cursor:"pointer",...styles[variant],
    }}
      onMouseEnter={e=>{if(variant==="ghost"){e.currentTarget.style.background=tokens.surfaceHigh;e.currentTarget.style.color=tokens.text;}}}
      onMouseLeave={e=>{if(variant==="ghost"){e.currentTarget.style.background="transparent";e.currentTarget.style.color=tokens.textDim;}}}>
      {icon && <Icon name={icon} size={14}/>}
      {children}
    </button>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// MODULE: DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════
const DashboardModule = () => {
  const kpis = [
    { label: "Total Revenue", value: "$284,590", delta: 12.4, icon: "dollar", spark: [40,55,45,60,70,65,80,75,90,85,95,100] },
    { label: "Invoices Sent", value: "1,284", delta: 8.1, icon: "invoice", spark: [20,30,25,45,35,50,40,60,55,70,65,80], accent: tokens.warn },
    { label: "Inventory Value", value: "$142,300", delta: -3.2, icon: "package", spark: [80,75,85,70,90,85,75,70,65,75,70,68], accent: "#A78BFA" },
    { label: "AI Detections", value: "14,892", delta: 24.7, icon: "camera", spark: [10,20,15,30,25,40,35,55,50,70,65,90], accent: tokens.accent },
  ];

  const alerts = [
    { type: "alert", msg: "SKU-1042 (Mineral Water 1L) — 12 units left, reorder point: 50", time: "2m ago" },
    { type: "alert", msg: "Camera Zone B detected shelf anomaly — possible misplacement", time: "14m ago" },
    { type: "check", msg: "Invoice INV-2891 paid — Acme Corp — $12,400", time: "1h ago" },
    { type: "eye", msg: "AI flagged unusual movement near Aisle 7 at 14:32", time: "3h ago" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <SectionHeader title="Operations Overview" sub="Real-time business intelligence · Updated just now"
        action={<Btn icon="zap" variant="primary" small>Run AI Forecast</Btn>}/>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
        {kpis.map((k, i) => <KpiCard key={i} {...k}/>)}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
        {/* Revenue chart */}
        <div style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>Revenue vs Expenses</div>
              <div style={{ color: tokens.textDim, fontSize: 12 }}>Jan – Dec 2024</div>
            </div>
            <div style={{ display: "flex", gap: 12, fontSize: 11 }}>
              <span style={{ color: tokens.accent }}>● Revenue</span>
              <span style={{ color: tokens.warn }}>● Expenses</span>
            </div>
          </div>
          <BarChart
            data={[[42,28],[55,32],[48,30],[62,38],[70,42],[58,35],[75,44],[82,48],[68,40],[90,52],[85,50],[100,58]]}
            labels={["J","F","M","A","M","J","J","A","S","O","N","D"]}
          />
        </div>

        {/* Alerts */}
        <div style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Live Alerts</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {alerts.map((a, i) => (
              <div key={i} style={{ display: "flex", gap: 10, padding: "10px 12px", background: tokens.bg, borderRadius: 8, border: `1px solid ${tokens.border}` }}>
                <div style={{ marginTop: 2, flexShrink: 0, color: a.type === "check" ? tokens.success : a.type === "eye" ? tokens.accent : tokens.warn }}>
                  <Icon name={a.type} size={14}/>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: tokens.text, lineHeight: 1.4 }}>{a.msg}</div>
                  <div style={{ fontSize: 10, color: tokens.textDim, marginTop: 3, fontFamily: "Space Mono" }}>{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cash flow + inventory health */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
        {[
          { label: "Cash Flow", value: 72, color: tokens.accent },
          { label: "Inventory Health", value: 85, color: tokens.success },
          { label: "Invoice Collection", value: 64, color: tokens.warn },
        ].map((d, i) => (
          <div key={i} style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 20, display: "flex", alignItems: "center", gap: 20 }}>
            <Donut value={d.value} max={100} color={d.color}/>
            <div>
              <div style={{ fontWeight: 700, color: tokens.text }}>{d.label}</div>
              <div style={{ fontSize: 12, color: tokens.textDim, marginTop: 4 }}>
                {d.value >= 80 ? "Excellent" : d.value >= 60 ? "Good" : "Needs attention"}
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: d.color, fontFamily: "Space Mono", marginTop: 4 }}>{d.value}/100</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// MODULE: ACCOUNTING
// ═══════════════════════════════════════════════════════════════════════════
const AccountingModule = () => {
  const [activeTab, setActiveTab] = useState("ledger");

  const journals = [
    ["JE-0091", "2024-12-01", "Sales Revenue", "Cash ↑ / Revenue ↑", "$8,400", "POSTED"],
    ["JE-0090", "2024-11-30", "COGS Recognition", "COGS ↑ / Inventory ↓", "$3,200", "POSTED"],
    ["JE-0089", "2024-11-28", "Payroll Expense", "Wages ↑ / Cash ↓", "$12,600", "POSTED"],
    ["JE-0088", "2024-11-25", "Supplier Invoice", "Accounts Payable ↑", "$5,100", "PENDING"],
    ["JE-0087", "2024-11-22", "Depreciation", "Dep. Expense ↑ / Asset ↓", "$900", "POSTED"],
  ];

  const coa = [
    { code: "1000", name: "Cash & Equivalents", type: "Asset", balance: "$142,500" },
    { code: "1100", name: "Accounts Receivable", type: "Asset", balance: "$84,200" },
    { code: "1500", name: "Inventory", type: "Asset", balance: "$112,300" },
    { code: "2000", name: "Accounts Payable", type: "Liability", balance: "$38,400" },
    { code: "3000", name: "Owner's Equity", type: "Equity", balance: "$300,600" },
    { code: "4000", name: "Sales Revenue", type: "Revenue", balance: "$284,590" },
    { code: "5000", name: "Cost of Goods Sold", type: "Expense", balance: "$128,400" },
    { code: "6000", name: "Operating Expenses", type: "Expense", balance: "$54,200" },
  ];

  const tabs = ["ledger", "journal", "pl", "balance"];

  return (
    <div>
      <SectionHeader title="Accounting & Bookkeeping"
        sub="Double-entry · Multi-currency · Tax-ready"
        action={<Btn icon="plus" variant="primary" small>New Journal Entry</Btn>}/>

      <div style={{ display: "flex", gap: 4, marginBottom: 20, background: tokens.bg, borderRadius: 8, padding: 4, border: `1px solid ${tokens.border}`, width: "fit-content" }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)} style={{
            padding: "6px 16px", borderRadius: 6, fontSize: 12, fontWeight: 600, fontFamily: "Syne",
            background: activeTab === t ? tokens.accent : "transparent",
            color: activeTab === t ? "#000" : tokens.textDim,
            transition: "all .2s", textTransform: "capitalize",
          }}>{t === "pl" ? "P&L" : t.charAt(0).toUpperCase() + t.slice(1)}</button>
        ))}
      </div>

      {activeTab === "ledger" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 20 }}>
            <div style={{ fontWeight: 700, marginBottom: 16 }}>Chart of Accounts</div>
            <Table cols={["Code", "Account", "Type", "Balance"]}
              rows={coa.map(a => [
                <span style={{ fontFamily: "Space Mono", fontSize: 11, color: tokens.accent }}>{a.code}</span>,
                a.name,
                <Badge status={a.type === "Asset" ? "active" : a.type === "Liability" ? "overdue" : a.type === "Revenue" ? "paid" : "pending"}/>,
                <span style={{ fontFamily: "Space Mono" }}>{a.balance}</span>
              ])}/>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {[
              { label: "Total Assets", value: "$338,000", color: tokens.accent },
              { label: "Total Liabilities", value: "$38,400", color: tokens.danger },
              { label: "Net Revenue (YTD)", value: "$101,990", color: tokens.success },
            ].map((s, i) => (
              <div key={i} style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ color: tokens.textDim, fontSize: 13 }}>{s.label}</div>
                <div style={{ fontFamily: "Space Mono", fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</div>
              </div>
            ))}
            <div style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 20 }}>
              <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 13 }}>Accounting Equation</div>
              <div style={{ fontFamily: "Space Mono", fontSize: 12, lineHeight: 2, color: tokens.textDim }}>
                <div>Assets = Liabilities + Equity</div>
                <div style={{ color: tokens.accent }}>$338,000 = $38,400 + $299,600</div>
                <div style={{ color: tokens.success, fontSize: 11, marginTop: 4 }}>✓ Balanced</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "journal" && (
        <div style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 20 }}>
          <Table cols={["Entry", "Date", "Description", "Effect", "Amount", "Status"]}
            rows={journals.map(j => [
              <span style={{ fontFamily: "Space Mono", fontSize: 11, color: tokens.accent }}>{j[0]}</span>,
              <span style={{ fontFamily: "Space Mono", fontSize: 11 }}>{j[1]}</span>,
              j[2], j[3],
              <span style={{ fontFamily: "Space Mono", fontWeight: 700 }}>{j[4]}</span>,
              <Badge status={j[5] === "POSTED" ? "paid" : "pending"}/>
            ])}/>
        </div>
      )}

      {activeTab === "pl" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {[
            { title: "Income Statement", items: [
              ["Revenue", "$284,590", true],["COGS", "($128,400)", false],["Gross Profit", "$156,190", true],
              ["Operating Expenses", "($54,200)", false],["EBITDA", "$101,990", true],
              ["Depreciation", "($10,800)", false],["Net Income", "$91,190", true],
            ]},
            { title: "Cash Flow Summary", items: [
              ["Operating CF", "$88,400", true],["Investing CF", "($24,000)", false],
              ["Financing CF", "($12,600)", false],["Net Cash Flow", "$51,800", true],
              ["Opening Balance", "$90,700", true],["Closing Balance", "$142,500", true],
            ]},
          ].map((s, i) => (
            <div key={i} style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 20 }}>
              <div style={{ fontWeight: 700, marginBottom: 16 }}>{s.title}</div>
              {s.items.map(([label, val, pos], j) => (
                <div key={j} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${tokens.border}20`, alignItems: "center" }}>
                  <span style={{ color: tokens.textDim, fontSize: 13 }}>{label}</span>
                  <span style={{ fontFamily: "Space Mono", fontWeight: 700, color: pos ? tokens.success : tokens.danger }}>{val}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {activeTab === "balance" && (
        <div style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontWeight: 700, marginBottom: 20 }}>Balance Sheet — Dec 2024</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
            {[
              { title: "Assets", items: [["Current Assets",""], ["Cash","$142,500"],["Accounts Receivable","$84,200"],["Inventory","$112,300"],["Total Current","$339,000"],["Fixed Assets",""],["Property & Equipment","$48,200"],["Accumulated Dep.","($10,800)"],["Total Assets","$376,400"]] },
              { title: "Liabilities & Equity", items: [["Current Liabilities",""],["Accounts Payable","$38,400"],["Accrued Expenses","$12,200"],["Total Liabilities","$50,600"],["Equity",""],["Owner's Capital","$300,600"],["Retained Earnings","$25,200"],["Total Equity","$325,800"],["Total L+E","$376,400"]] },
            ].map((s, i) => (
              <div key={i}>
                <div style={{ fontWeight: 700, color: tokens.accent, marginBottom: 12, fontSize: 13 }}>{s.title}</div>
                {s.items.map(([l, v], j) => v === "" ? (
                  <div key={j} style={{ fontSize: 11, color: tokens.textDim, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", marginTop: 12, marginBottom: 4 }}>{l}</div>
                ) : (
                  <div key={j} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px solid ${tokens.border}20` }}>
                    <span style={{ fontSize: 13, color: tokens.text }}>{l}</span>
                    <span style={{ fontFamily: "Space Mono", fontSize: 13, fontWeight: l.startsWith("Total") ? 700 : 400, color: l.startsWith("Total") ? tokens.accent : tokens.text }}>{v}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// MODULE: INVOICING
// ═══════════════════════════════════════════════════════════════════════════
const InvoicingModule = () => {
  const [selected, setSelected] = useState(null);
  const invoices = [
    { id: "INV-2891", client: "Acme Corp", amount: "$12,400", due: "2024-12-15", status: "paid", items: 3 },
    { id: "INV-2890", client: "TechFlow Ltd", amount: "$8,750", due: "2024-12-20", status: "pending", items: 5 },
    { id: "INV-2889", client: "BlueSky Media", amount: "$3,200", due: "2024-12-01", status: "overdue", items: 2 },
    { id: "INV-2888", client: "Nova Systems", amount: "$21,000", due: "2024-12-25", status: "pending", items: 8 },
    { id: "INV-2887", client: "GreenPath Inc", amount: "$5,600", due: "2025-01-05", status: "draft", items: 4 },
  ];

  return (
    <div>
      <SectionHeader title="Invoicing & Billing" sub="Create · Send · Track · Collect"
        action={<div style={{ display: "flex", gap: 8 }}>
          <Btn small icon="plus" variant="ghost">New Quote</Btn>
          <Btn small icon="plus" variant="primary">New Invoice</Btn>
        </div>}/>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 20 }}>
        {[
          { label: "Total Outstanding", value: "$34,150", color: tokens.warn },
          { label: "Overdue", value: "$3,200", color: tokens.danger },
          { label: "Paid (30d)", value: "$48,200", color: tokens.success },
          { label: "Avg. Days to Pay", value: "14.2d", color: tokens.accent },
        ].map((s, i) => (
          <div key={i} style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 11, color: tokens.textDim, letterSpacing: ".06em", textTransform: "uppercase", marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontFamily: "Space Mono", fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 400px", gap: 16 }}>
        <div style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontWeight: 700, marginBottom: 16 }}>Invoice List</div>
          <Table cols={["Invoice", "Client", "Amount", "Due Date", "Items", "Status"]}
            rows={invoices.map(inv => [
              <span onClick={() => setSelected(inv)} style={{ fontFamily: "Space Mono", fontSize: 11, color: tokens.accent, cursor: "pointer" }}>{inv.id}</span>,
              inv.client,
              <span style={{ fontFamily: "Space Mono", fontWeight: 700 }}>{inv.amount}</span>,
              <span style={{ fontFamily: "Space Mono", fontSize: 11 }}>{inv.due}</span>,
              inv.items,
              <Badge status={inv.status}/>
            ])}/>
        </div>

        {/* Invoice Preview */}
        <div style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 20 }}>
          {selected ? (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
                <div style={{ fontWeight: 700 }}>Invoice Preview</div>
                <Badge status={selected.status}/>
              </div>
              <div style={{ background: tokens.bg, borderRadius: 8, padding: 20, border: `1px solid ${tokens.border}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
                  <div>
                    <div style={{ fontFamily: "Space Mono", fontSize: 11, color: tokens.accent, marginBottom: 4 }}>NEXUS PLATFORM</div>
                    <div style={{ fontSize: 11, color: tokens.textDim }}>123 Tech Street, Milano IT</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: "Space Mono", fontWeight: 700, color: tokens.accent, fontSize: 18 }}>{selected.id}</div>
                    <div style={{ fontSize: 11, color: tokens.textDim }}>Due: {selected.due}</div>
                  </div>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 11, color: tokens.textDim, marginBottom: 4 }}>BILL TO</div>
                  <div style={{ fontWeight: 700 }}>{selected.client}</div>
                </div>
                <div style={{ background: tokens.surface, borderRadius: 6, padding: 12, marginBottom: 16 }}>
                  {[...Array(selected.items)].map((_, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: 12, borderBottom: i < selected.items - 1 ? `1px solid ${tokens.border}20` : "none" }}>
                      <span style={{ color: tokens.textDim }}>Service Item {i + 1}</span>
                      <span style={{ fontFamily: "Space Mono" }}>${(Math.random() * 2000 + 500).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ color: tokens.textDim, fontSize: 12 }}>TOTAL</span>
                  <span style={{ fontFamily: "Space Mono", fontSize: 22, fontWeight: 700, color: tokens.accent }}>{selected.amount}</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                <Btn small variant="primary" icon="check">Mark Paid</Btn>
                <Btn small variant="ghost" icon="scan">Send PDF</Btn>
              </div>
            </>
          ) : (
            <div style={{ textAlign: "center", padding: "40px 0", color: tokens.textDim }}>
              <Icon name="invoice" size={32} color={tokens.border}/>
              <div style={{ marginTop: 12, fontSize: 13 }}>Click an invoice to preview</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// MODULE: INVENTORY
// ═══════════════════════════════════════════════════════════════════════════
const InventoryModule = () => {
  const items = [
    { sku: "SKU-1001", name: "Mineral Water 500ml", cat: "Beverages", qty: 840, par: 200, price: "$1.20", supplier: "AquaPure", status: "ok", warehouse: "WH-A" },
    { sku: "SKU-1002", name: "Sparkling Water 1L", cat: "Beverages", qty: 320, par: 150, price: "$2.10", supplier: "AquaPure", status: "ok", warehouse: "WH-A" },
    { sku: "SKU-1042", name: "Mineral Water 1L", cat: "Beverages", qty: 12, par: 50, price: "$1.80", supplier: "AquaPure", status: "low", warehouse: "WH-B" },
    { sku: "SKU-2010", name: "Hand Sanitizer 500ml", cat: "Healthcare", qty: 55, par: 100, price: "$4.50", supplier: "CleanCo", status: "low", warehouse: "WH-A" },
    { sku: "SKU-3004", name: "Notebook A4 Pack", cat: "Stationery", qty: 210, par: 80, price: "$6.00", supplier: "OfficeMax", status: "ok", warehouse: "WH-C" },
    { sku: "SKU-3015", name: "Pen Set (12pc)", cat: "Stationery", qty: 88, par: 40, price: "$3.20", supplier: "OfficeMax", status: "ok", warehouse: "WH-C" },
  ];

  return (
    <div>
      <SectionHeader title="Inventory Management" sub="SKU tracking · Multi-warehouse · AI-assisted"
        action={<div style={{ display: "flex", gap: 8 }}>
          <Btn small icon="scan" variant="ghost">Scan Items</Btn>
          <Btn small icon="plus" variant="primary">Add SKU</Btn>
        </div>}/>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 20 }}>
        {[
          { label: "Total SKUs", value: "1,284", icon: "layers" },
          { label: "Low Stock Alerts", value: "23", icon: "alert", color: tokens.danger },
          { label: "Warehouses", value: "3 Active", icon: "warehouse", color: tokens.warn },
        ].map((s, i) => (
          <div key={i} style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 16, display: "flex", alignItems: "center", gap: 12 }}>
            <Icon name={s.icon} size={20} color={s.color || tokens.accent}/>
            <div>
              <div style={{ fontSize: 11, color: tokens.textDim, textTransform: "uppercase", letterSpacing: ".06em" }}>{s.label}</div>
              <div style={{ fontFamily: "Space Mono", fontWeight: 700, fontSize: 18, color: s.color || tokens.text }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 20, marginBottom: 16 }}>
        <Table cols={["SKU", "Product", "Category", "Stock", "Par Level", "Fill %", "Unit Price", "Warehouse", "Status"]}
          rows={items.map(item => {
            const pct = Math.min(100, (item.qty / item.par) * 100);
            return [
              <span style={{ fontFamily: "Space Mono", fontSize: 11, color: tokens.accent }}>{item.sku}</span>,
              item.name,
              item.cat,
              <span style={{ fontFamily: "Space Mono", fontWeight: item.status === "low" ? 700 : 400, color: item.status === "low" ? tokens.danger : tokens.text }}>{item.qty}</span>,
              <span style={{ fontFamily: "Space Mono" }}>{item.par}</span>,
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 60, height: 4, background: tokens.border, borderRadius: 2, overflow: "hidden" }}>
                  <div style={{ width: `${Math.min(100,pct)}%`, height: "100%", background: pct < 30 ? tokens.danger : pct < 70 ? tokens.warn : tokens.success, borderRadius: 2 }}/>
                </div>
                <span style={{ fontFamily: "Space Mono", fontSize: 10 }}>{Math.round(pct)}%</span>
              </div>,
              item.price,
              <span style={{ fontFamily: "Space Mono", fontSize: 11 }}>{item.warehouse}</span>,
              <Badge status={item.status}/>,
            ];
          })}/>
      </div>

      {/* Low stock panel */}
      <div style={{ background: `${tokens.danger}08`, border: `1px solid ${tokens.danger}30`, borderRadius: 12, padding: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, color: tokens.danger }}>
          <Icon name="alert" size={16}/>
          <span style={{ fontWeight: 700 }}>Reorder Recommendations — AI Powered</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12 }}>
          {items.filter(i => i.status === "low").map(item => (
            <div key={item.sku} style={{ background: tokens.bg, borderRadius: 8, padding: 16, border: `1px solid ${tokens.border}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <div style={{ fontWeight: 700 }}>{item.name}</div>
                <Badge status="low"/>
              </div>
              <div style={{ fontSize: 12, color: tokens.textDim, marginBottom: 12 }}>
                Current: <span style={{ color: tokens.danger, fontWeight: 700 }}>{item.qty}</span> · Par: {item.par} · Supplier: {item.supplier}
              </div>
              <div style={{ background: `${tokens.accent}10`, border: `1px solid ${tokens.accent}30`, borderRadius: 6, padding: "8px 12px", fontSize: 12, color: tokens.accent, marginBottom: 10 }}>
                🤖 AI Suggests: Order <strong>200 units</strong> — avg. lead time 3 days, demand trending up 12%
              </div>
              <Btn small variant="primary" icon="package">Create Purchase Order</Btn>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// MODULE: AI CAMERA VISION
// ═══════════════════════════════════════════════════════════════════════════
const CameraModule = () => {
  const [scanning, setScanning] = useState(false);
  const [detections, setDetections] = useState([
    { id: 1, label: "Mineral Water 500ml", conf: 0.97, count: 24, shelf: "A1", status: "ok", bbox: { x: 12, y: 18, w: 22, h: 30 } },
    { id: 2, label: "Sparkling Water 1L", conf: 0.94, count: 18, shelf: "A2", status: "ok", bbox: { x: 38, y: 20, w: 18, h: 28 } },
    { id: 3, label: "Hand Sanitizer", conf: 0.88, count: 4, shelf: "B1", status: "alert", bbox: { x: 60, y: 15, w: 14, h: 25 } },
    { id: 4, label: "Unknown Object", conf: 0.61, count: 1, shelf: "B2", status: "alert", bbox: { x: 78, y: 35, w: 10, h: 18 } },
  ]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (scanning) {
      const t = setInterval(() => setTick(n => n + 1), 800);
      return () => clearInterval(t);
    }
  }, [scanning]);

  return (
    <div>
      <SectionHeader title="AI Camera Vision" sub="Real-time shelf monitoring · YOLO v8 · Edge + Cloud hybrid"
        action={<div style={{ display: "flex", gap: 8 }}>
          <Btn small icon="scan" variant={scanning ? "danger" : "primary"} onClick={() => setScanning(s => !s)}>
            {scanning ? "Stop Feed" : "Start Detection"}
          </Btn>
        </div>}/>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 16 }}>
        {/* Camera viewport */}
        <div style={{ background: "#000", border: `1px solid ${tokens.border}`, borderRadius: 12, overflow: "hidden", position: "relative", aspectRatio: "16/9" }}>
          {/* Simulated shelf scene */}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #0a0e14 0%, #141820 100%)" }}>
            {/* Shelf lines */}
            {[30, 55, 80].map(y => (
              <div key={y} style={{ position: "absolute", left: 0, right: 0, top: `${y}%`, height: 1, background: `${tokens.border}60` }}/>
            ))}
            {/* Simulated products */}
            {["#2A6EBB", "#4CAF50", "#FF9F43", "#9B59B6"].map((c, i) => (
              Array.from({ length: 6 - i }).map((_, j) => (
                <div key={`${i}-${j}`} style={{
                  position: "absolute",
                  left: `${10 + i * 22 + j * 3.5}%`,
                  top: `${18 + i * 18}%`,
                  width: "2.8%", height: "20%",
                  background: c, borderRadius: "2px 2px 0 0", opacity: .8,
                }}/>
              ))
            ))}
            {/* Detection boxes */}
            {detections.map(d => (
              <div key={d.id} style={{
                position: "absolute",
                left: `${d.bbox.x}%`, top: `${d.bbox.y}%`,
                width: `${d.bbox.w}%`, height: `${d.bbox.h}%`,
                border: `2px solid ${d.status === "alert" ? tokens.danger : tokens.accent}`,
                borderRadius: 4, pointerEvents: "none",
                boxShadow: `0 0 8px ${d.status === "alert" ? tokens.danger : tokens.accent}50`,
              }}>
                <div style={{
                  position: "absolute", top: -18, left: 0, whiteSpace: "nowrap",
                  background: d.status === "alert" ? tokens.danger : tokens.accent,
                  color: "#000", fontSize: 9, fontFamily: "Space Mono", padding: "1px 5px", borderRadius: "3px 3px 0 0",
                }}>
                  {d.label} ×{d.count} {(d.conf * 100).toFixed(0)}%
                </div>
              </div>
            ))}
            {/* HUD overlay */}
            <div style={{ position: "absolute", top: 12, left: 12, fontFamily: "Space Mono", fontSize: 10, color: tokens.accent }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: scanning ? tokens.success : tokens.danger, animation: scanning ? "pulse 1s infinite" : "none" }}/>
                {scanning ? "LIVE · DETECTING" : "STANDBY"}
              </div>
              <div>CAM-01 · Zone A · 1920×1080</div>
              <div style={{ marginTop: 4, color: tokens.textDim }}>Model: YOLOv8-retail · {tick > 0 ? `${(12 + tick % 8).toFixed(1)}ms` : "--"}</div>
            </div>
            {/* Scanline when active */}
            {scanning && (
              <div style={{
                position: "absolute", left: 0, right: 0, height: 2, top: 0,
                background: `linear-gradient(transparent, ${tokens.accent}60, transparent)`,
                animation: "scanline 2s linear infinite",
              }}/>
            )}
          </div>
        </div>

        {/* Detection sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 16 }}>
            <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 13 }}>Detection Results</div>
            {detections.map(d => (
              <div key={d.id} style={{ padding: "10px 12px", background: tokens.bg, borderRadius: 8, marginBottom: 8, border: `1px solid ${d.status === "alert" ? tokens.danger + "40" : tokens.border}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{d.label}</span>
                  <Badge status={d.status}/>
                </div>
                <div style={{ display: "flex", gap: 12, fontSize: 11, fontFamily: "Space Mono", color: tokens.textDim }}>
                  <span>×{d.count}</span>
                  <span>Conf: {(d.conf * 100).toFixed(0)}%</span>
                  <span>{d.shelf}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Architecture info */}
          <div style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 16 }}>
            <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 13 }}>Inference Architecture</div>
            {[
              { label: "Model", value: "YOLOv8-nano (Edge) / DETR (Cloud)" },
              { label: "Edge Device", value: "NVIDIA Jetson Orin / Apple Neural" },
              { label: "Cloud Fallback", value: "AWS SageMaker endpoint" },
              { label: "Latency", value: "~18ms edge / ~120ms cloud" },
              { label: "Mobile SDK", value: "iOS CoreML · Android NNAPI" },
              { label: "Training", value: "Custom retail dataset · 50K imgs" },
            ].map((item, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: `1px solid ${tokens.border}20`, fontSize: 11 }}>
                <span style={{ color: tokens.textDim }}>{item.label}</span>
                <span style={{ color: tokens.text, fontFamily: "Space Mono", textAlign: "right", maxWidth: "55%" }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Anomaly log */}
      <div style={{ marginTop: 16, background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 20 }}>
        <div style={{ fontWeight: 700, marginBottom: 16 }}>Anomaly Detection Log</div>
        <Table cols={["Time", "Camera", "Type", "Description", "Confidence", "Action"]}
          rows={[
            ["14:32:01", "CAM-01", <Badge status="alert"/>, "Unknown object detected in Aisle 7", "61%", <Btn small variant="ghost" icon="eye">Review</Btn>],
            ["14:18:44", "CAM-03", <Badge status="alert"/>, "Shelf gap detected — possible theft", "89%", <Btn small variant="ghost" icon="eye">Review</Btn>],
            ["13:55:12", "CAM-02", <Badge status="ok"/>, "Restock detected — inventory updated", "97%", <Btn small variant="ghost" icon="check">Accepted</Btn>],
            ["13:40:07", "CAM-01", <Badge status="alert"/>, "Product misplacement (SKU-3004 in Zone B)", "82%", <Btn small variant="ghost" icon="eye">Review</Btn>],
          ]}/>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// MODULE: AI INSIGHTS
// ═══════════════════════════════════════════════════════════════════════════
const AIInsightsModule = () => {
  const forecasts = [
    { sku: "SKU-1001", name: "Mineral Water 500ml", current: 840, forecast30: 1200, confidence: 94, trend: "up" },
    { sku: "SKU-2010", name: "Hand Sanitizer 500ml", current: 55, forecast30: 90, confidence: 87, trend: "up" },
    { sku: "SKU-3004", name: "Notebook A4 Pack", current: 210, forecast30: 180, confidence: 78, trend: "down" },
  ];

  return (
    <div>
      <SectionHeader title="AI Business Insights" sub="Demand forecasting · Cash flow prediction · Smart reorder"
        action={<Btn small icon="zap" variant="primary">Regenerate Forecasts</Btn>}/>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        {/* Demand forecast */}
        <div style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontWeight: 700, marginBottom: 4 }}>Demand Forecasting</div>
          <div style={{ fontSize: 12, color: tokens.textDim, marginBottom: 16 }}>30-day projection using LSTM + XGBoost ensemble</div>
          {forecasts.map(f => (
            <div key={f.sku} style={{ padding: "12px", background: tokens.bg, borderRadius: 8, marginBottom: 8, border: `1px solid ${tokens.border}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{f.name}</div>
                  <div style={{ fontFamily: "Space Mono", fontSize: 10, color: tokens.textDim }}>{f.sku}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 11, color: tokens.textDim }}>30d forecast</div>
                  <div style={{ fontFamily: "Space Mono", fontWeight: 700, color: f.trend === "up" ? tokens.success : tokens.danger }}>{f.forecast30} units</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ flex: 1, height: 4, background: tokens.border, borderRadius: 2 }}>
                  <div style={{ width: `${f.confidence}%`, height: "100%", background: tokens.accent, borderRadius: 2 }}/>
                </div>
                <span style={{ fontSize: 10, fontFamily: "Space Mono", color: tokens.accent }}>{f.confidence}% conf.</span>
              </div>
            </div>
          ))}
        </div>

        {/* Cash flow prediction */}
        <div style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontWeight: 700, marginBottom: 4 }}>Cash Flow Prediction</div>
          <div style={{ fontSize: 12, color: tokens.textDim, marginBottom: 16 }}>Next 90 days — 85% confidence interval</div>
          <BarChart data={[62,74,68,82,91,78,95,88,102,110,98,115].map(v => [v, v * 0.65])} labels={["W1","W2","W3","W4","W5","W6","W7","W8","W9","W10","W11","W12"]}/>
          <div style={{ display: "flex", gap: 16, marginTop: 12 }}>
            <div style={{ flex: 1, background: tokens.bg, borderRadius: 8, padding: 12, border: `1px solid ${tokens.border}` }}>
              <div style={{ fontSize: 11, color: tokens.textDim }}>Projected Revenue</div>
              <div style={{ fontFamily: "Space Mono", fontWeight: 700, color: tokens.success, fontSize: 18 }}>$318K</div>
            </div>
            <div style={{ flex: 1, background: tokens.bg, borderRadius: 8, padding: 12, border: `1px solid ${tokens.border}` }}>
              <div style={{ fontSize: 11, color: tokens.textDim }}>Projected Expenses</div>
              <div style={{ fontFamily: "Space Mono", fontWeight: 700, color: tokens.danger, fontSize: 18 }}>$198K</div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Recommendations */}
      <div style={{ background: `${tokens.accent}06`, border: `1px solid ${tokens.accent}25`, borderRadius: 12, padding: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <Icon name="zap" size={16} color={tokens.accent}/>
          <span style={{ fontWeight: 700, color: tokens.accent }}>AI Smart Recommendations</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          {[
            { icon: "package", title: "Reorder SKU-1042", body: "Stock at 24% of par. Demand +12% trending. Order 200 units from AquaPure within 2 days.", priority: "HIGH" },
            { icon: "dollar", title: "Chase INV-2889", body: "Invoice overdue 14 days. Automate reminder sequence. Expected recovery: $3,200.", priority: "MED" },
            { icon: "trend_up", title: "Seasonal Surge Alert", body: "Historical data predicts 35% sales increase in January. Pre-stock beverages category by Dec 20.", priority: "HIGH" },
            { icon: "invoice", title: "Enable Recurring Invoice", body: "TechFlow Ltd has paid 8 consecutive monthly invoices. Switch to auto-recurring to save 2h/month.", priority: "LOW" },
            { icon: "eye", title: "Review Camera Zone B", body: "Anomaly detection rate +40% this week. Possible shelf layout issue or product mislabeling.", priority: "MED" },
            { icon: "ai", title: "Expense Categorization", body: "32 uncategorized transactions worth $8,400. AI auto-classification available — review + approve.", priority: "MED" },
          ].map((rec, i) => {
            const pColors = { HIGH: tokens.danger, MED: tokens.warn, LOW: tokens.accent };
            return (
              <div key={i} style={{ background: tokens.bg, borderRadius: 10, padding: 16, border: `1px solid ${tokens.border}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <Icon name={rec.icon} size={18} color={tokens.accent}/>
                  <span style={{ fontSize: 9, fontFamily: "Space Mono", color: pColors[rec.priority], background: `${pColors[rec.priority]}18`, padding: "2px 8px", borderRadius: 4 }}>{rec.priority}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>{rec.title}</div>
                <div style={{ fontSize: 12, color: tokens.textDim, lineHeight: 1.5 }}>{rec.body}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// ARCHITECTURE DIAGRAM
// ═══════════════════════════════════════════════════════════════════════════
const ArchModule = () => {
  const layers = [
    { name: "CLIENT LAYER", color: "#A78BFA", nodes: ["Web App (React/Next.js)", "Mobile App (React Native)", "Camera SDK (iOS/Android)", "Customer Portal"] },
    { name: "API GATEWAY", color: tokens.accent, nodes: ["Kong Gateway", "Rate Limiting", "JWT Auth", "Multi-tenant Routing"] },
    { name: "MICROSERVICES", color: tokens.warn, nodes: ["Accounting Service", "Invoice Service", "Inventory Service", "Vision AI Service", "Notification Service", "Auth Service"] },
    { name: "AI / ML LAYER", color: "#F472B6", nodes: ["YOLOv8 Inference", "LSTM Forecasting", "XGBoost Reorder", "LLM Categorization"] },
    { name: "DATA LAYER", color: tokens.success, nodes: ["PostgreSQL (OLTP)", "Redis Cache", "TimescaleDB (Metrics)", "S3 (Video/Images)", "Kafka (Events)"] },
  ];

  return (
    <div>
      <SectionHeader title="System Architecture" sub="Microservices · Event-driven · Multi-tenant · API-first"/>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {layers.map((layer, i) => (
          <div key={i} style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 10, fontFamily: "Space Mono", color: layer.color, letterSpacing: ".12em", marginBottom: 12 }}>{layer.name}</div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {layer.nodes.map((n, j) => (
                <div key={j} style={{ background: tokens.bg, border: `1px solid ${layer.color}40`, borderRadius: 6, padding: "6px 12px", fontSize: 12, color: tokens.text }}>
                  {n}
                </div>
              ))}
            </div>
            {i < layers.length - 1 && (
              <div style={{ textAlign: "center", color: tokens.textDim, fontSize: 18, marginTop: 8 }}>↓</div>
            )}
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginTop: 16 }}>
        {[
          { title: "Architecture Choice", body: "Modular Monolith → Microservices migration path. Start fast, decompose as scale demands. Bounded contexts enforced from day 1." },
          { title: "Multi-tenancy Strategy", body: "Row-level tenant isolation in PostgreSQL with tenant_id on all tables. Schema-per-tenant for enterprise tier. Shared infra, isolated data." },
          { title: "Edge vs Cloud AI", body: "YOLOv8-nano on-device (<20ms). Heavy model (DETR) in cloud for accuracy. Automatic fallback. Mobile SDK ships ONNX runtime model bundle." },
        ].map((c, i) => (
          <div key={i} style={{ background: tokens.surfaceHigh, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 16 }}>
            <div style={{ fontWeight: 700, marginBottom: 8, color: tokens.accent, fontSize: 13 }}>{c.title}</div>
            <div style={{ fontSize: 12, color: tokens.textDim, lineHeight: 1.6 }}>{c.body}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// APP SHELL
// ═══════════════════════════════════════════════════════════════════════════
export default function App() {
  const [active, setActive] = useState("dashboard");

  const navItems = [
    { id: "dashboard", icon: "dashboard", label: "Dashboard" },
    { id: "accounting", icon: "accounting", label: "Accounting" },
    { id: "invoicing", icon: "invoice", label: "Invoicing" },
    { id: "inventory", icon: "inventory", label: "Inventory" },
    { id: "camera", icon: "camera", label: "Vision AI" },
    { id: "ai", icon: "ai", label: "AI Insights" },
    { id: "arch", icon: "layers", label: "Architecture" },
  ];

  const modules = {
    dashboard: <DashboardModule/>,
    accounting: <AccountingModule/>,
    invoicing: <InvoicingModule/>,
    inventory: <InventoryModule/>,
    camera: <CameraModule/>,
    ai: <AIInsightsModule/>,
    arch: <ArchModule/>,
  };

  return (
    <>
      <style>{globalCss}</style>
      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gridTemplateRows: "52px 1fr", height: "100vh", overflow: "hidden" }}>
        {/* TOPBAR */}
        <div style={{
          gridColumn: "1/-1", background: tokens.surface, borderBottom: `1px solid ${tokens.border}`,
          display: "flex", alignItems: "center", padding: "0 20px", gap: 16,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 200 }}>
            <div style={{ width: 28, height: 28, borderRadius: 6, background: tokens.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="zap" size={16} color="#000"/>
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, letterSpacing: "-.2px", lineHeight: 1 }}>NEXUS</div>
              <div style={{ fontSize: 9, color: tokens.textDim, fontFamily: "Space Mono", letterSpacing: ".1em" }}>BUSINESS OS</div>
            </div>
          </div>

          <div style={{ flex: 1, maxWidth: 420, background: tokens.bg, border: `1px solid ${tokens.border}`, borderRadius: 8, display: "flex", alignItems: "center", gap: 8, padding: "0 12px", height: 32 }}>
            <Icon name="search" size={14} color={tokens.muted}/>
            <input placeholder="Search anything..." style={{ flex: 1, background: "none", border: "none", outline: "none", color: tokens.text, fontSize: 13 }}/>
          </div>

          <div style={{ flex: 1 }}/>

          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ fontSize: 12, fontFamily: "Space Mono", color: tokens.accent, background: `${tokens.accent}15`, padding: "4px 10px", borderRadius: 6 }}>
              STARTER · 3/5 AI Credits
            </div>
            <div style={{ position: "relative", cursor: "pointer", color: tokens.textDim }}>
              <Icon name="bell" size={18}/>
              <div style={{ position: "absolute", top: -3, right: -3, width: 8, height: 8, borderRadius: "50%", background: tokens.danger }}/>
            </div>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: `linear-gradient(135deg, ${tokens.accent}, #6366F1)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#000" }}>A</div>
          </div>
        </div>

        {/* SIDEBAR */}
        <div style={{ background: tokens.surface, borderRight: `1px solid ${tokens.border}`, padding: "16px 10px", display: "flex", flexDirection: "column", gap: 2, overflowY: "auto" }}>
          {navItems.map(item => (
            <button key={item.id} onClick={() => setActive(item.id)} style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "9px 12px", borderRadius: 8, width: "100%", textAlign: "left",
              background: active === item.id ? `${tokens.accent}18` : "transparent",
              color: active === item.id ? tokens.accent : tokens.textDim,
              fontSize: 13, fontWeight: active === item.id ? 700 : 500,
              border: `1px solid ${active === item.id ? tokens.accent + "40" : "transparent"}`,
              transition: "all .15s",
            }}
              onMouseEnter={e => { if (active !== item.id) { e.currentTarget.style.background = tokens.surfaceHigh; e.currentTarget.style.color = tokens.text; } }}
              onMouseLeave={e => { if (active !== item.id) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = tokens.textDim; } }}>
              <Icon name={item.icon} size={16} color="currentColor"/>
              {item.label}
              {item.id === "inventory" && <div style={{ marginLeft: "auto", width: 16, height: 16, borderRadius: "50%", background: tokens.danger, fontSize: 9, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Space Mono", color: "#fff" }}>2</div>}
              {item.id === "camera" && <div style={{ marginLeft: "auto", width: 6, height: 6, borderRadius: "50%", background: tokens.success, animation: "pulse 2s infinite" }}/>}
            </button>
          ))}

          <div style={{ flex: 1 }}/>
          <div style={{ borderTop: `1px solid ${tokens.border}`, paddingTop: 12, marginTop: 8 }}>
            <button style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 8, width: "100%", color: tokens.textDim, fontSize: 13 }}>
              <Icon name="settings" size={16}/>Settings
            </button>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div style={{ overflowY: "auto", padding: 24, background: tokens.bg }}>
          <div key={active} className="animate-in">
            {modules[active]}
          </div>
        </div>
      </div>
    </>
  );
}
