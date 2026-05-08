import React, { useState } from "react";
import { riskTable, dispatchUnits } from "../data/mockData";

const SEV = {
  Critical:    { bg:"rgba(255,68,68,0.1)",   color:"#ff6b6b",  border:"rgba(255,68,68,0.2)" },
  Warning:     { bg:"rgba(245,166,35,0.1)",  color:"#f5a623",  border:"rgba(245,166,35,0.2)" },
  Low:         { bg:"rgba(57,211,83,0.1)",   color:"#39d353",  border:"rgba(57,211,83,0.2)" },
  Deployed:    { bg:"rgba(255,68,68,0.1)",   color:"#ff6b6b",  border:"rgba(255,68,68,0.2)" },
  Available:   { bg:"rgba(57,211,83,0.1)",   color:"#39d353",  border:"rgba(57,211,83,0.2)" },
  Maintenance: { bg:"rgba(245,166,35,0.1)",  color:"#f5a623",  border:"rgba(245,166,35,0.2)" },
};

function Badge({ status }) {
  const s = SEV[status] || SEV.Low;
  return (
    <span style={{
      fontSize: 10, fontWeight: 600, padding: "3px 8px", borderRadius: 6,
      background: s.bg, color: s.color, border: `1px solid ${s.border}`,
    }}>{status}</span>
  );
}

const TH = { textAlign:"left", fontSize:10, fontWeight:600, color:"var(--text-muted)", textTransform:"uppercase", letterSpacing:"0.07em", padding:"10px 14px", borderBottom:"1px solid var(--border-subtle)" };
const TD = { padding:"12px 14px", fontSize:12, color:"var(--text-secondary)", borderBottom:"1px solid var(--border-subtle)" };

export default function AlertsPage() {
  const [dispatched, setDispatched] = useState({});

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }} className="fade-in">
      <div>
        <h1 style={{ fontFamily:"var(--font-display)", fontSize:22, fontWeight:700, letterSpacing:"-0.02em" }}>Alert Management</h1>
        <p style={{ fontSize:13, color:"var(--text-muted)", marginTop:2 }}>Active risks · Dispatch coordination</p>
      </div>

      {/* Summary Row */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12 }}>
        {[
          { label:"Critical Alerts", value:"2", color:"#ff6b6b", bg:"rgba(255,68,68,0.08)" },
          { label:"Warnings",        value:"2", color:"#f5a623", bg:"rgba(245,166,35,0.08)" },
          { label:"Units Deployed",  value:"1", color:"#39d353", bg:"rgba(57,211,83,0.08)" },
        ].map(s => (
          <div key={s.label} style={{ background:"var(--bg-card)", border:"1px solid var(--border-subtle)", borderRadius:14, padding:"16px 20px" }}>
            <div style={{ fontSize:28, fontWeight:700, fontFamily:"var(--font-display)", color:s.color }}>{s.value}</div>
            <div style={{ fontSize:11, color:"var(--text-muted)", marginTop:4, textTransform:"uppercase", letterSpacing:"0.06em" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Risk Table */}
      <div style={{ background:"var(--bg-card)", border:"1px solid var(--border-subtle)", borderRadius:14, overflow:"hidden" }}>
        <div style={{ padding:"16px 20px", borderBottom:"1px solid var(--border-subtle)", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div style={{ fontFamily:"var(--font-display)", fontSize:14, fontWeight:600 }}>Active Risk Zones</div>
          <span style={{ fontSize:11, color:"var(--text-muted)" }}>4 zones monitored</span>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr>{["Zone","Severity","Coordinates","Temperature","Smoke PPM","Timestamp","Action"].map(h=><th key={h} style={TH}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {riskTable.map((r,i) => (
                <tr key={i} style={{ transition:"background 0.15s" }}>
                  <td style={{ ...TD, fontFamily:"var(--font-display)", fontWeight:600, color:"var(--text-primary)" }}>{r.zone}</td>
                  <td style={TD}><Badge status={r.severity}/></td>
                  <td style={{ ...TD, fontFamily:"monospace", fontSize:11 }}>{r.coords}</td>
                  <td style={{ ...TD, color: r.severity==="Critical"?"#ff6b6b":"var(--text-secondary)" }}>{r.temp}</td>
                  <td style={{ ...TD, color: r.severity==="Critical"?"#f5a623":"var(--text-secondary)" }}>{r.smoke}</td>
                  <td style={{ ...TD, color:"var(--text-muted)" }}>{r.time}</td>
                  <td style={TD}>
                    <button
                      onClick={() => setDispatched(p => ({...p, [r.zone]: !p[r.zone]}))}
                      style={{
                        padding:"5px 14px", borderRadius:7, fontSize:11, fontWeight:600, cursor:"pointer",
                        background: dispatched[r.zone] ? "rgba(57,211,83,0.1)" : r.severity==="Critical" ? "rgba(255,68,68,0.12)" : "rgba(57,211,83,0.08)",
                        border: dispatched[r.zone] ? "1px solid rgba(57,211,83,0.3)" : r.severity==="Critical" ? "1px solid rgba(255,68,68,0.3)" : "1px solid rgba(57,211,83,0.2)",
                        color: dispatched[r.zone] ? "#39d353" : r.severity==="Critical" ? "#ff6b6b" : "#39d353",
                        fontFamily:"var(--font-body)",
                        transition:"all 0.15s",
                      }}
                    >{dispatched[r.zone] ? "✓ Dispatched" : r.severity==="Low" ? "Monitor" : "Dispatch"}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dispatch Table */}
      <div style={{ background:"var(--bg-card)", border:"1px solid var(--border-subtle)", borderRadius:14, overflow:"hidden" }}>
        <div style={{ padding:"16px 20px", borderBottom:"1px solid var(--border-subtle)" }}>
          <div style={{ fontFamily:"var(--font-display)", fontSize:14, fontWeight:600 }}>Fire Unit Dispatch</div>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr>{["Unit ID","Status","Assigned Zone","ETA","Action"].map(h=><th key={h} style={TH}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {dispatchUnits.map((u,i) => (
                <tr key={i}>
                  <td style={{ ...TD, fontFamily:"var(--font-display)", fontWeight:600, color:"var(--text-primary)" }}>{u.id}</td>
                  <td style={TD}><Badge status={u.status}/></td>
                  <td style={TD}>{u.zone}</td>
                  <td style={{ ...TD, color:"var(--text-muted)" }}>{u.eta}</td>
                  <td style={TD}>
                    <button
                      disabled={u.status==="Maintenance"}
                      style={{
                        padding:"5px 14px", borderRadius:7, fontSize:11, fontWeight:600,
                        cursor: u.status==="Maintenance" ? "not-allowed" : "pointer",
                        opacity: u.status==="Maintenance" ? 0.4 : 1,
                        background: u.status==="Deployed" ? "rgba(57,211,83,0.08)" : "rgba(255,68,68,0.1)",
                        border: u.status==="Deployed" ? "1px solid rgba(57,211,83,0.25)" : "1px solid rgba(255,68,68,0.25)",
                        color: u.status==="Deployed" ? "#39d353" : "#ff6b6b",
                        fontFamily:"var(--font-body)", transition:"all 0.15s",
                      }}
                    >{u.status==="Deployed"?"Recall":u.status==="Available"?"Deploy →":"Unavailable"}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}