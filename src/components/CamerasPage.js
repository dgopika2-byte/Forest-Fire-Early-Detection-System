import React, { useState } from "react";
import { cameras } from "../data/mockData";

export default function CamerasPage() {
  const [selected, setSelected] = useState(null);

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }} className="fade-in">
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <h1 style={{ fontFamily:"var(--font-display)", fontSize:22, fontWeight:700, letterSpacing:"-0.02em" }}>Live Camera Feed</h1>
          <p style={{ fontSize:13, color:"var(--text-muted)", marginTop:2 }}>4 sectors · Real-time surveillance</p>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:6, background:"rgba(255,68,68,0.08)", border:"1px solid rgba(255,68,68,0.2)", padding:"6px 14px", borderRadius:8 }}>
          <div style={{ width:6, height:6, borderRadius:"50%", background:"#ff4444", animation:"pulse-dot 1s infinite" }}/>
          <span style={{ fontSize:12, color:"#ff6b6b", fontWeight:500 }}>Fire detected — West Sector</span>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        {cameras.map((cam, i) => (
          <div
            key={cam.id}
            onClick={() => setSelected(selected===cam.id ? null : cam.id)}
            style={{
              background: "var(--bg-card)",
              border: `1px solid ${cam.alert ? "rgba(255,68,68,0.35)" : selected===cam.id ? "var(--border-strong)" : "var(--border-subtle)"}`,
              borderRadius: 14,
              overflow: "hidden",
              cursor: "pointer",
              transition: "border-color 0.2s",
            }}
          >
            {/* Camera Header */}
            <div style={{
              padding:"10px 14px",
              borderBottom:`1px solid ${cam.alert?"rgba(255,68,68,0.15)":"var(--border-subtle)"}`,
              display:"flex", alignItems:"center", justifyContent:"space-between",
              background: cam.alert ? "rgba(255,68,68,0.04)" : "transparent",
            }}>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <div style={{ width:8, height:8, borderRadius:"50%", background: cam.alert?"#ff4444":"#39d353", animation:"pulse-dot 1.5s infinite" }}/>
                <span style={{ fontFamily:"var(--font-display)", fontSize:13, fontWeight:600, color:"var(--text-primary)" }}>{cam.label}</span>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <span style={{ fontSize:10, color:"var(--text-muted)", fontFamily:"monospace" }}>{cam.id}</span>
                {cam.alert && <span style={{ fontSize:10, fontWeight:600, color:"#ff6b6b", background:"rgba(255,68,68,0.1)", border:"1px solid rgba(255,68,68,0.2)", padding:"2px 7px", borderRadius:5 }}>⚠ ALERT</span>}
                <span style={{ fontSize:10, fontWeight:600, color: cam.alert?"#ff6b6b":"#39d353", background: cam.alert?"rgba(255,68,68,0.08)":"rgba(57,211,83,0.08)", border:`1px solid ${cam.alert?"rgba(255,68,68,0.2)":"rgba(57,211,83,0.2)"}`, padding:"2px 7px", borderRadius:5 }}>LIVE</span>
              </div>
            </div>

            {/* Camera View */}
            <div style={{ position:"relative", aspectRatio:"16/9", background: cam.alert ? "#0d0808" : "#080d08", display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:10 }}>
              {/* Scan Line */}
              <div style={{
                position:"absolute", width:"100%", height:"1px",
                background: `linear-gradient(90deg, transparent, ${cam.alert?"rgba(255,68,68,0.4)":"rgba(57,211,83,0.3)"}, transparent)`,
                animation:`scan-line ${2+i*0.4}s linear infinite`,
                animationDelay:`${i*0.3}s`,
              }}/>
              {/* Corner brackets */}
              {["top-left","top-right","bottom-left","bottom-right"].map(pos => (
                <div key={pos} style={{
                  position:"absolute",
                  [pos.includes("top")?"top":"bottom"]: 12,
                  [pos.includes("left")?"left":"right"]: 12,
                  width:16, height:16,
                  borderTop: pos.includes("top") ? `1.5px solid ${cam.alert?"#ff4444":"#39d353"}44` : "none",
                  borderBottom: pos.includes("bottom") ? `1.5px solid ${cam.alert?"#ff4444":"#39d353"}44` : "none",
                  borderLeft: pos.includes("left") ? `1.5px solid ${cam.alert?"#ff4444":"#39d353"}44` : "none",
                  borderRight: pos.includes("right") ? `1.5px solid ${cam.alert?"#ff4444":"#39d353"}44` : "none",
                }}/>
              ))}
              {/* Content */}
              <div style={{ fontSize: cam.alert?40:32, opacity: cam.alert?0.6:0.15 }}>{cam.alert?"🔥":"📷"}</div>
              <div style={{ fontSize:11, color: cam.alert?"#ff6b6b40":"var(--text-muted)", fontFamily:"var(--font-display)" }}>
                {cam.alert ? "FIRE DETECTED — ALERT ACTIVE" : "Stream not connected"}
              </div>
              {/* Timestamp */}
              <div style={{ position:"absolute", bottom:10, right:12, fontFamily:"monospace", fontSize:9, color: cam.alert?"rgba(255,68,68,0.5)":"rgba(57,211,83,0.3)" }}>
                14:32:{String(Math.floor(Math.random()*60)).padStart(2,"0")}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}