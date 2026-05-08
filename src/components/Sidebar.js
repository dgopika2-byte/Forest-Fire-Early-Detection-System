import React from "react";
// Import the image from your assets folder
import ForestLogo from "../assets/forest-logo.png";

const NAV = [
  {
    id: "dashboard", label: "Dashboard",
    icon: <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>,
  },
  {
    id: "map", label: "Live Map",
    icon: <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>,
    dot: true,
  },
  {
    id: "alerts", label: "Alert Management",
    icon: <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    badge: 3,
  },
  {
    id: "cameras", label: "Live Camera",
    icon: <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>,
    dot: true,
  },
  {
    id: "risk", label: "Risk Analysis",
    icon: <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
  },
  {
    id: "resources", label: "Resources",
    icon: <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>,
  },
];

export default function Sidebar({ activePage, setActivePage }) {
  return (
    <aside style={{
      width: 220,
      minHeight: "100vh",
      background: "var(--bg-surface)",
      borderRight: "1px solid var(--border-subtle)",
      display: "flex",
      flexDirection: "column",
      flexShrink: 0,
    }}>
      <div style={{ padding: "28px 20px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {/* LOGO IMAGE SECTION */}
          <div style={{
            width: 34, height: 34,
            background: "linear-gradient(135deg, #1e7a2f, #39d353)",
            borderRadius: 10, 
            display: "flex", 
            alignItems: "center",
            justifyContent: "center", 
            flexShrink: 0,
            boxShadow: "0 4px 12px rgba(57,211,83,0.25)",
            overflow: "hidden" // This ensures the image stays inside the rounded corners
          }}>
            <img 
              src={ForestLogo} 
              alt="ForestGuard Logo" 
              style={{ width: "100%", height: "100%", objectFit: "cover" }} 
            />
          </div>
          {/* END LOGO IMAGE SECTION */}
          <div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 13, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.01em" }}>ForestGuard</div>
            <div style={{ fontSize: 10, color: "var(--text-muted)", letterSpacing: "0.05em", textTransform: "uppercase" }}>Detection System</div>
          </div>
        </div>
      </div>

      <div style={{ margin: "0 14px 20px", background: "rgba(57,211,83,0.06)", border: "1px solid var(--border-mid)", borderRadius: 10, padding: "10px 12px" }}>
        <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>System Status</div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--accent-green)", animation: "pulse-dot 2s infinite" }} />
          <span style={{ fontSize: 12, color: "var(--accent-green)", fontWeight: 500 }}>All sensors online</span>
        </div>
        <div style={{ marginTop: 6, fontSize: 11, color: "var(--text-muted)" }}>47 nodes · 3 alerts active</div>
      </div>

      <div style={{ padding: "0 20px 8px", fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Navigation</div>

      <nav style={{ flex: 1, padding: "0 10px" }}>
        {NAV.map((item) => {
          const active = activePage === item.id;
          return (
            <div key={item.id} onClick={() => setActivePage(item.id)} style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "10px 12px", borderRadius: 9, marginBottom: 2,
              cursor: "pointer", fontSize: 13,
              fontWeight: active ? 500 : 400,
              color: active ? "var(--accent-green)" : "var(--text-secondary)",
              background: active ? "rgba(57,211,83,0.08)" : "transparent",
              border: active ? "1px solid rgba(57,211,83,0.12)" : "1px solid transparent",
              transition: "all 0.15s ease",
            }}>
              <span style={{ opacity: active ? 1 : 0.7 }}>{item.icon}</span>
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.badge && (
                <span style={{ background: "var(--accent-red)", color: "#fff", fontSize: 10, fontWeight: 600, padding: "1px 6px", borderRadius: 20 }}>{item.badge}</span>
              )}
              {item.dot && (
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent-green)", animation: "pulse-dot 1.5s infinite" }} />
              )}
            </div>
          );
        })}
      </nav>

      <div style={{ padding: "16px 14px", borderTop: "1px solid var(--border-subtle)" }}>
        <div style={{ background: "var(--bg-card)", borderRadius: 9, padding: "10px 12px", border: "1px solid var(--border-subtle)" }}>
          <div style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 4 }}>Last Sync</div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>2 seconds ago</div>
          <div style={{ marginTop: 6, height: 3, background: "rgba(57,211,83,0.1)", borderRadius: 2 }}>
            <div style={{ width: "92%", height: "100%", background: "var(--accent-green)", borderRadius: 2 }} />
          </div>
        </div>
      </div>
    </aside>
  );
}