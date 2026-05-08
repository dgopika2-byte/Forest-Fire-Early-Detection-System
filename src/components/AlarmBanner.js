import React, { useEffect, useState, useRef } from "react";
import {
  startFireAlarm,
  startWarningAlarm,
  stopAlarm,
  isAlarmPlaying,
  unlockAudio,
} from "../utils/alarmSound";

export default function AlarmBanner({ summary }) {
  const [muted,        setMuted]        = useState(false);
  const [dismissed,    setDismissed]    = useState(false);
  const [audioUnlocked,setAudioUnlocked]= useState(false);
  const prevRisk = useRef(null);

  const risk    = summary?.risk || "safe";
  const latest  = summary?.latest;
  const node    = summary?.activeNode;

  // Unlock audio on first user click anywhere on page
  useEffect(() => {
    const unlock = () => {
      unlockAudio();
      setAudioUnlocked(true);
      document.removeEventListener("click", unlock);
    };
    document.addEventListener("click", unlock);
    return () => document.removeEventListener("click", unlock);
  }, []);

  // Trigger alarm when risk changes
  useEffect(() => {
    if (!summary) return;

    const riskChanged = prevRisk.current !== risk;
    prevRisk.current  = risk;

    if (muted) return;

    if (risk === "danger") {
      // Reset dismissed when new danger starts
      if (riskChanged) setDismissed(false);
      startFireAlarm();
    } else if (risk === "warning") {
      if (riskChanged) setDismissed(false);
      startWarningAlarm();
    } else {
      stopAlarm();
    }

    return () => {};
  }, [risk, muted, summary]);

  // Stop alarm when component unmounts
  useEffect(() => {
    return () => stopAlarm();
  }, []);

  function handleMute() {
    setMuted(true);
    stopAlarm();
  }

  function handleUnmute() {
    setMuted(false);
  }

  function handleDismiss() {
    setDismissed(true);
    stopAlarm();
  }

  // Don't show banner if safe or dismissed
  if (risk === "safe" || dismissed) return null;

  const isDanger  = risk === "danger";
  const bgColor   = isDanger ? "rgba(255,68,68,0.1)"   : "rgba(245,166,35,0.08)";
  const border    = isDanger ? "rgba(255,68,68,0.4)"   : "rgba(245,166,35,0.35)";
  const textColor = isDanger ? "#ff6b6b"               : "#f5a623";
  const icon      = isDanger ? "🚨"                    : "⚠️";
  const title     = isDanger ? "FIRE DETECTED — IMMEDIATE ACTION REQUIRED" : "WARNING — Elevated Risk Detected";
  const detail    = latest
    ? `Temp: ${latest.temperature}°C · Humidity: ${latest.humidity}% · Gas: ${latest.gas}ppm · Flame: ${latest.flame === 1 ? "YES 🔥" : "No"}`
    : "Sensor data updating...";
  const location  = node ? `${node.id} — ${node.label} (${node.area})` : "MKCE Campus";

  return (
    <div style={{
      background:   bgColor,
      border:       `1px solid ${border}`,
      borderLeft:   `4px solid ${textColor}`,
      borderRadius: 12,
      padding:      "14px 18px",
      display:      "flex",
      alignItems:   "center",
      gap:          14,
      animation:    isDanger ? "ring-pulse 2s infinite" : "none",
      flexShrink:   0,
    }}>
      {/* Icon */}
      <div style={{ fontSize: 28, flexShrink: 0 }}>{icon}</div>

      {/* Text */}
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: textColor, letterSpacing: "-0.01em" }}>
          {title}
        </div>
        <div style={{ fontSize: 11, color: "#7a9e7a", marginTop: 3 }}>
          📍 {location}
        </div>
        <div style={{ fontSize: 11, color: "#4a6a4a", marginTop: 2 }}>
          {detail}
        </div>
      </div>

      {/* Sound indicator */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, flexShrink: 0 }}>
        {!muted ? (
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: textColor }}>
            <SoundWave color={textColor} />
            <span>Alarm active</span>
          </div>
        ) : (
          <div style={{ fontSize: 11, color: "#4a6a4a" }}>🔇 Muted</div>
        )}
        {!audioUnlocked && (
          <div style={{ fontSize: 10, color: "#4a6a4a", textAlign: "center" }}>
            Click anywhere to<br/>enable sound
          </div>
        )}
      </div>

      {/* Buttons */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 }}>
        {!muted ? (
          <button onClick={handleMute} style={{
            padding: "6px 12px", borderRadius: 7, fontSize: 11, fontWeight: 600,
            cursor: "pointer", background: "rgba(0,0,0,0.2)",
            border: `1px solid ${border}`, color: textColor, fontFamily: "inherit",
            whiteSpace: "nowrap",
          }}>🔇 Mute</button>
        ) : (
          <button onClick={handleUnmute} style={{
            padding: "6px 12px", borderRadius: 7, fontSize: 11, fontWeight: 600,
            cursor: "pointer", background: "rgba(0,0,0,0.2)",
            border: `1px solid ${border}`, color: textColor, fontFamily: "inherit",
            whiteSpace: "nowrap",
          }}>🔔 Unmute</button>
        )}
        <button onClick={handleDismiss} style={{
          padding: "6px 12px", borderRadius: 7, fontSize: 11, fontWeight: 500,
          cursor: "pointer", background: "transparent",
          border: "1px solid rgba(122,158,122,0.2)", color: "#4a6a4a",
          fontFamily: "inherit", whiteSpace: "nowrap",
        }}>✕ Dismiss</button>
      </div>
    </div>
  );
}

// Animated sound wave icon
function SoundWave({ color }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 2, height: 16 }}>
      {[1, 2, 3, 2, 1].map((h, i) => (
        <div key={i} style={{
          width: 3, borderRadius: 2,
          background: color,
          height: `${h * 4}px`,
          animation: `pulse-dot ${0.5 + i * 0.1}s ease infinite alternate`,
          animationDelay: `${i * 0.1}s`,
        }} />
      ))}
    </div>
  );
}