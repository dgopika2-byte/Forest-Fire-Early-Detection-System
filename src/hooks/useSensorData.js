import { useState, useEffect, useCallback } from "react";
import { NODES } from "../data/mockData";

const DIRECT_URL = "https://iotwebserver.in/table.php?id=mnijg90l";

const CORS_PROXIES = [
  `https://api.allorigins.win/raw?url=${encodeURIComponent(DIRECT_URL)}`,
  `https://corsproxy.io/?${encodeURIComponent(DIRECT_URL)}`,
  `https://thingproxy.freeboard.io/fetch/${DIRECT_URL}`,
];

// ── Parse HTML table from iotwebserver.in ─────────────────────
function parseHTML(html) {
  try {
    const doc  = new DOMParser().parseFromString(html, "text/html");
    const rows = Array.from(doc.querySelectorAll("table tr"));
    const data = [];
    rows.forEach((row, i) => {
      if (i === 0) return;
      const c = Array.from(row.querySelectorAll("td"));
      if (c.length >= 6) {
        const id   = parseInt(c[0].textContent.trim());
        const temp = parseFloat(c[1].textContent.trim());
        const hum  = parseFloat(c[2].textContent.trim());
        const gas  = parseFloat(c[3].textContent.trim());
        const flm  = parseInt(c[4].textContent.trim());
        const time = c[5].textContent.trim();
        if (!isNaN(id) && !isNaN(temp)) {
          data.push({ id, temperature:temp, humidity:hum, gas, flame:flm, time });
        }
      }
    });
    return data;
  } catch (e) { return []; }
}

// ── Risk level ────────────────────────────────────────────────
export function getRiskLevel(temp, hum, gas, flame) {
  if (flame === 1 || temp > 45 || gas > 300) return "danger";
  if (temp > 38  || hum < 25  || gas > 100) return "warning";
  return "safe";
}

// ── Map risk to hotspot type for mini-map ─────────────────────
function hotspotType(risk, index) {
  // Node-01 (Main Gate) always reflects the actual sensor reading
  // Other nodes get slightly varied types for visual interest
  if (index === 0) return risk;
  if (risk === "danger")  return index < 3 ? "danger"  : "warning";
  if (risk === "warning") return index < 2 ? "warning" : "safe";
  return "safe";
}

// ── Build full dashboard summary ──────────────────────────────
function buildSummary(rows) {
  if (!rows.length) return null;

  const latest = rows[rows.length - 1];
  const recent = rows.slice(-20);
  const risk   = getRiskLevel(latest.temperature, latest.humidity, latest.gas, latest.flame);

  // Which node gets the alert — cycle through based on reading ID
  const nodeIndex  = (latest.id - 1) % NODES.length;
  const activeNode = NODES[nodeIndex];

  return {
    latest,
    recent,
    all: rows,
    risk,
    activeNode,   // which MKCE node the latest reading maps to

    // ── Sensor cards ─────────────────────────────────────────
    sensorData: {
      temperature: {
        value:  `${latest.temperature}°C`,
        status: latest.temperature > 45 ? "Critical" : latest.temperature > 38 ? "High" : "Normal",
        color:  latest.temperature > 45 ? "#ff6b6b" : latest.temperature > 38 ? "#f5a623" : "#39d353",
        change: `${activeNode.label} · ${latest.time}`,
      },
      humidity: {
        value:  `${latest.humidity}%`,
        status: latest.humidity < 20 ? "Critical" : latest.humidity < 30 ? "Low" : "Normal",
        color:  latest.humidity < 20 ? "#ff6b6b" : latest.humidity < 30 ? "#f5a623" : "#39d353",
        change: latest.humidity < 30 ? "Dry conditions" : "Normal humidity",
      },
      smoke: {
        value:  `${latest.gas} ppm`,
        status: latest.gas > 300 ? "Danger" : latest.gas > 100 ? "Elevated" : "Normal",
        color:  latest.gas > 300 ? "#ff6b6b" : latest.gas > 100 ? "#f5a623" : "#39d353",
        change: `${rows.length} readings stored`,
      },
      flame: {
        value:  latest.flame === 1 ? "DETECTED 🔥" : "Clear ✅",
        status: latest.flame === 1 ? "Danger" : "Safe",
        color:  latest.flame === 1 ? "#ff6b6b" : "#39d353",
        change: latest.flame === 1 ? `${activeNode.label} — Act now!` : "No flame detected",
      },
    },

    // ── Mini-map hotspots — use MKCE node names ───────────────
    hotspots: NODES.map((n, i) => ({
      id:   n.id,
      top:  ["50%","20%","72%","38%","60%"][i],
      left: ["45%","55%","38%","22%","70%"][i],
      type: hotspotType(risk, i),
    })),

    // ── Charts ────────────────────────────────────────────────
    tempTrend: {
      labels: recent.map(r => r.time.split(" ").pop()),
      data:   recent.map(r => r.temperature),
    },
    gasLevels: {
      labels: recent.slice(-10).map(r => `#${r.id}`),
      data:   recent.slice(-10).map(r => r.gas),
      colors: recent.slice(-10).map(r =>
        r.gas > 300 ? "#ff4444" : r.gas > 100 ? "#f5a623" : "#39d353"
      ),
    },

    // ── Alerts panel — use MKCE node names ───────────────────
    flameEvents: rows
      .filter(r => r.flame === 1)
      .slice(-5)
      .reverse()
      .map(r => {
        const nIdx = (r.id - 1) % NODES.length;
        const node = NODES[nIdx];
        return {
          zone:     `${node.id} — ${node.label}`,
          event:    "Flame Detected",
          severity: "critical",
          temp:     `${r.temperature}°C`,
          smoke:    `${r.gas}ppm`,
          time:     r.time,
          color:    "#ff4444",
        };
      }),

    // ── Risk table — all 5 nodes, latest reading on active node
    riskTable: NODES.map((n, i) => ({
      zone:     n.id,
      location: n.label,
      severity: i === nodeIndex
        ? (risk === "danger" ? "Critical" : risk === "warning" ? "Warning" : "Normal")
        : "Normal",
      coords:   `${n.lat}°N ${n.lng}°E`,
      temp:     i === nodeIndex ? `${latest.temperature}°C` : "—",
      smoke:    i === nodeIndex ? `${latest.gas}ppm`        : "—",
      time:     i === nodeIndex ? latest.time               : "No recent data",
    })),

    // ── Heatmap ───────────────────────────────────────────────
    heatmapZones: NODES.map((n, i) => ({
      id:   `N${i+1}`,
      label: n.label,
      risk: i === nodeIndex
        ? (risk === "danger" ? 0.9 : risk === "warning" ? 0.55 : 0.1)
        : 0.1,
    })),

    // ── Radar ─────────────────────────────────────────────────
    radarData: {
      labels:    ["Temperature","Humidity","Gas/Smoke","Wind","Flame","Vegetation"],
      current: [
        Math.min((latest.temperature / 50) * 100, 100),
        Math.min(((100 - latest.humidity) / 100) * 100, 100),
        Math.min((latest.gas / 400) * 100, 100),
        40,
        latest.flame === 1 ? 100 : 5,
        risk === "danger" ? 80 : risk === "warning" ? 50 : 20,
      ],
      threshold: [70, 70, 70, 70, 70, 70],
    },

    // ── Fire probability per node ─────────────────────────────
    fireProbability: {
      labels: NODES.map(n => n.id.replace("Node-0","N")),
      data:   NODES.map((n, i) => {
        const base = risk === "danger" ? 85 : risk === "warning" ? 50 : 10;
        const vary = [0, -15, -20, -10, -25];
        return Math.max(5, Math.min(99, base + vary[i] + (i === nodeIndex ? 5 : 0)));
      }),
    },
  };
}

// ── Hook ──────────────────────────────────────────────────────
export function useSensorData() {
  const [summary,     setSummary]     = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);
  const [lastUpdate,  setLastUpdate]  = useState(null);
  const [proxyStatus, setProxyStatus] = useState("Connecting...");

  const tryFetch = async (url) => {
    const res  = await fetch(url, { cache:"no-store", signal:AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html   = await res.text();
    const parsed = parseHTML(html);
    if (!parsed.length) throw new Error("No rows found");
    return parsed;
  };

  const fetchData = useCallback(async () => {
    const sources = [
      { url: DIRECT_URL,        label: "Direct ✓"     },
      { url: CORS_PROXIES[0],   label: "Proxy 1 ✓"    },
      { url: CORS_PROXIES[1],   label: "Proxy 2 ✓"    },
      { url: CORS_PROXIES[2],   label: "Proxy 3 ✓"    },
    ];

    for (const { url, label } of sources) {
      try {
        setProxyStatus(`Trying ${label}...`);
        const parsed = await tryFetch(url);
        setSummary(buildSummary(parsed));
        setLastUpdate(new Date());
        setError(null);
        setProxyStatus(label);
        setLoading(false);
        return;
      } catch (e) {
        console.warn(`${label} failed:`, e.message);
      }
    }

    setError("Cannot reach sensor API — CORS blocked");
    setProxyStatus("Failed ✗");
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
    const t = setInterval(fetchData, 10000);
    return () => clearInterval(t);
  }, [fetchData]);

  return { summary, loading, error, lastUpdate, proxyStatus, refetch: fetchData };
}