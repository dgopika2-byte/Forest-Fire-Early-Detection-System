import React, { useEffect, useRef, useState } from "react";
import { useSensorData } from "../hooks/useSensorData";

const SENSOR_NODES = [
  { id: "Node-01", lat: 11.0168, lng: 78.0851, label: "MKCE Main Campus",    area: "Main Gate Area" },
  { id: "Node-02", lat: 11.0185, lng: 78.0870, label: "North Block",          area: "North Forest Edge" },
  { id: "Node-03", lat: 11.0150, lng: 78.0835, label: "South Campus",         area: "South Vegetation" },
  { id: "Node-04", lat: 11.0175, lng: 78.0820, label: "West Boundary",        area: "West Treeline" },
  { id: "Node-05", lat: 11.0155, lng: 78.0875, label: "East Campus",          area: "East Field" },
];

const STATIONS = [
  { id: "FS-01", lat: 10.9993, lng: 78.0807, label: "Karur Fire Station",      trucks: 5 },
  { id: "FS-02", lat: 11.0280, lng: 78.0950, label: "Thalavapalayam Outpost", trucks: 2 },
];

export default function MapPage() {
  const mapRef      = useRef(null);
  const mapInstance = useRef(null);
  const markersRef  = useRef([]);
  const routeLayer  = useRef(null);
  const [leafletReady,    setLeafletReady]    = useState(false);
  const [selectedStation, setSelectedStation] = useState("");
  const [selectedNode,    setSelectedNode]    = useState("");
  const [routeInfo,       setRouteInfo]       = useState(null);
  const [routeLoading,    setRouteLoading]    = useState(false);

  const { summary, loading: sensorLoading, lastUpdate } = useSensorData();
  const latest  = summary?.latest;
  const risk    = summary?.risk || "safe";

  // Step 1: Load Leaflet CSS + JS
  useEffect(() => {
    // CSS
    if (!document.getElementById("leaflet-css")) {
      const link  = document.createElement("link");
      link.id     = "leaflet-css";
      link.rel    = "stylesheet";
      link.href   = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    // JS
    if (window.L) {
      setLeafletReady(true);
      return;
    }

    const script    = document.createElement("script");
    script.src      = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async    = true;
    script.onload   = () => setLeafletReady(true);
    script.onerror  = () => console.error("Leaflet failed to load");
    document.head.appendChild(script);

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  // Step 2: Init map once Leaflet is ready
  useEffect(() => {
    if (!leafletReady || !mapRef.current || mapInstance.current) return;

    const L   = window.L;
    const map = L.map(mapRef.current, {
      center:      [11.0168, 78.0851],
      zoom:        15,
      zoomControl: false,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: "© OpenStreetMap © CARTO",
      subdomains:  "abcd",
      maxZoom:     20,
    }).addTo(map);

    L.control.zoom({ position: "topright" }).addTo(map);

    // Campus boundary
    L.circle([11.0168, 78.0851], {
      radius: 350, color: "#39d353", fillColor: "#39d353",
      fillOpacity: 0.04, weight: 1.5, dashArray: "6,4",
    }).addTo(map);

    mapInstance.current = map;
    addMarkers(map, L, risk, latest);
  }, [leafletReady]);

  // Step 3: Refresh markers when sensor data updates
  useEffect(() => {
    if (!mapInstance.current || !window.L) return;
    addMarkers(mapInstance.current, window.L, risk, latest);
  }, [summary]);

  function addMarkers(map, L, currentRisk, latestData) {
    // Remove old markers
    markersRef.current.forEach(m => { try { map.removeLayer(m); } catch(e){} });
    markersRef.current = [];

    SENSOR_NODES.forEach((node, idx) => {
      const nodeType =
        idx === 0 ? currentRisk :
        idx === 1 && currentRisk === "danger"  ? "danger"  :
        idx === 2 && currentRisk !== "safe"    ? "warning" : "safe";

      const color = nodeType === "danger" ? "#ff4444" : nodeType === "warning" ? "#f5a623" : "#39d353";
      const emoji = nodeType === "danger" ? "🔥"      : nodeType === "warning" ? "⚠️"      : "✅";

      const icon = L.divIcon({
        className: "",
        html: `<div style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;position:relative;">
          <div style="position:absolute;width:44px;height:44px;border-radius:50%;border:2px solid ${color};background:${color}25;"></div>
          <span style="font-size:18px;position:relative;z-index:1;">${emoji}</span>
        </div>`,
        iconSize:   [44, 44],
        iconAnchor: [22, 22],
      });

      const temp = latestData ? `${latestData.temperature}°C` : "—";
      const hum  = latestData ? `${latestData.humidity}%`     : "—";
      const gas  = latestData ? `${latestData.gas} ppm`       : "—";
      const flm  = latestData ? (latestData.flame === 1 ? "🔥 Detected" : "✅ Clear") : "—";
      const time = latestData ? latestData.time : "No data yet";

      const marker = L.marker([node.lat, node.lng], { icon }).addTo(map);
      marker.bindPopup(`
        <div style="font-family:sans-serif;min-width:200px;padding:4px;">
          <div style="font-weight:700;font-size:13px;color:${color};margin-bottom:6px;">${emoji} ${node.label}</div>
          <div style="font-size:11px;color:#aaa;margin-bottom:8px;">📍 ${node.area}</div>
          <div style="background:rgba(255,255,255,0.06);border-radius:8px;padding:8px;">
            <div style="font-size:10px;color:#666;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.05em;">Live Readings</div>
            <table style="width:100%;font-size:11px;">
              <tr><td style="color:#aaa;padding:2px 0;">🌡 Temperature</td><td style="color:#ff6b6b;font-weight:600;text-align:right;">${temp}</td></tr>
              <tr><td style="color:#aaa;padding:2px 0;">💧 Humidity</td><td style="color:#39d353;font-weight:600;text-align:right;">${hum}</td></tr>
              <tr><td style="color:#aaa;padding:2px 0;">💨 Gas</td><td style="color:#f5a623;font-weight:600;text-align:right;">${gas}</td></tr>
              <tr><td style="color:#aaa;padding:2px 0;">🔥 Flame</td><td style="font-weight:600;text-align:right;color:${latestData?.flame===1?"#ff6b6b":"#39d353"}">${flm}</td></tr>
            </table>
          </div>
          <div style="margin-top:6px;font-size:10px;color:#555;">Updated: ${time}</div>
          <div style="margin-top:6px;padding:4px 8px;background:${color}22;border-radius:5px;font-size:10px;color:${color};font-weight:600;">
            ${nodeType === "danger" ? "🚨 CRITICAL" : nodeType === "warning" ? "⚠ WARNING" : "✅ SAFE"}
          </div>
        </div>
      `);

      const circle = L.circle([node.lat, node.lng], {
        radius: 120, color, fillColor: color,
        fillOpacity: nodeType === "danger" ? 0.12 : 0.05, weight: 1,
      }).addTo(map);

      markersRef.current.push(marker, circle);
    });

    // Fire stations
    STATIONS.forEach(s => {
      const icon = L.divIcon({
        className: "",
        html: `<div style="background:rgba(57,211,83,0.15);border:2px solid #39d353;border-radius:8px;width:40px;height:40px;display:flex;align-items:center;justify-content:center;font-size:20px;">🚒</div>`,
        iconSize:   [40, 40],
        iconAnchor: [20, 20],
      });
      const m = L.marker([s.lat, s.lng], { icon }).addTo(map);
      m.bindPopup(`
        <div style="font-family:sans-serif;padding:4px;">
          <div style="font-weight:700;color:#39d353;margin-bottom:4px;">🚒 ${s.label}</div>
          <div style="font-size:11px;color:#aaa;">Trucks: <b style="color:#eee">${s.trucks}</b></div>
        </div>
      `);
      markersRef.current.push(m);
    });
  }

  async function drawRoute() {
    const L   = window.L;
    const map = mapInstance.current;
    if (!map || !L || !selectedStation || !selectedNode) return;

    const station = STATIONS.find(s => s.id === selectedStation);
    const node    = SENSOR_NODES.find(n => n.id === selectedNode);
    if (!station || !node) return;

    setRouteLoading(true);
    setRouteInfo(null);
    if (routeLayer.current) { try { map.removeLayer(routeLayer.current); } catch(e){} routeLayer.current = null; }

    try {
      const url  = `https://router.project-osrm.org/route/v1/driving/${station.lng},${station.lat};${node.lng},${node.lat}?overview=full&geometries=geojson`;
      const res  = await fetch(url);
      const data = await res.json();

      if (data.code === "Ok" && data.routes[0]) {
        const route  = data.routes[0];
        const coords = route.geometry.coordinates.map(c => [c[1], c[0]]);
        const distKm = (route.distance / 1000).toFixed(2);
        const mins   = Math.ceil(route.duration / 60);

        const line = L.polyline(coords, { color:"#39d353", weight:4, opacity:0.9, dashArray:"10,6" }).addTo(map);
        const s1   = L.circleMarker([station.lat, station.lng], { radius:7, color:"#39d353", fillColor:"#39d353", fillOpacity:1 }).addTo(map);
        const e1   = L.circleMarker([node.lat, node.lng],       { radius:7, color:"#ff4444", fillColor:"#ff4444", fillOpacity:1 }).addTo(map);

        routeLayer.current = L.layerGroup([line, s1, e1]).addTo(map);
        map.fitBounds(line.getBounds(), { padding:[50,50] });
        setRouteInfo({ from:station.label, to:node.label, distance:distKm, duration:mins });
      }
    } catch(e) {
      console.error("Routing error:", e);
    } finally {
      setRouteLoading(false);
    }
  }

  function clearRoute() {
    if (routeLayer.current && mapInstance.current) {
      try { mapInstance.current.removeLayer(routeLayer.current); } catch(e){}
      routeLayer.current = null;
    }
    setRouteInfo(null);
    setSelectedStation("");
    setSelectedNode("");
    if (mapInstance.current) mapInstance.current.setView([11.0168, 78.0851], 15);
  }

  const riskColor = risk === "danger" ? "#ff6b6b" : risk === "warning" ? "#f5a623" : "#39d353";
  const riskLabel = risk === "danger" ? "🔴 CRITICAL" : risk === "warning" ? "🟡 WARNING" : "🟢 SAFE";

  const selectStyle = {
    width:"100%", padding:"9px 12px",
    background:"#111a11", border:"1px solid rgba(57,211,83,0.2)",
    borderRadius:9, color:"#eef5ee",
    fontSize:12, fontFamily:"inherit", cursor:"pointer", outline:"none",
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16, height:"calc(100vh - 56px)" }}>
      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:700, letterSpacing:"-0.02em" }}>Live Map</h1>
          <p style={{ fontSize:13, color:"#4a6a4a", marginTop:2 }}>
            MKCE Campus · Thalavapalayam, Karur ·{" "}
            {!leafletReady
              ? <span style={{ color:"#f5a623" }}>Loading map...</span>
              : sensorLoading
              ? <span style={{ color:"#f5a623" }}>Loading sensors...</span>
              : <span style={{ color:"#39d353" }}>● Live</span>}
          </p>
        </div>
        <div style={{ background:`${riskColor}15`, border:`1px solid ${riskColor}40`, borderRadius:10, padding:"8px 16px", textAlign:"center" }}>
          <div style={{ fontSize:10, color:"#4a6a4a", marginBottom:3, textTransform:"uppercase", letterSpacing:"0.06em" }}>Risk Level</div>
          <div style={{ fontSize:14, fontWeight:700, color:riskColor }}>{riskLabel}</div>
          {latest && <div style={{ fontSize:10, color:"#4a6a4a", marginTop:2 }}>{latest.temperature}°C · {latest.humidity}% · Flame:{latest.flame===1?"Yes":"No"}</div>}
        </div>
      </div>

      {/* Route Planner */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr auto", gap:10, flexShrink:0, alignItems:"end" }}>
        <div>
          <div style={{ fontSize:10, color:"#4a6a4a", textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:5 }}>🚒 From Station</div>
          <select value={selectedStation} onChange={e => setSelectedStation(e.target.value)} style={selectStyle}>
            <option value="">Select fire station...</option>
            {STATIONS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
        <div>
          <div style={{ fontSize:10, color:"#4a6a4a", textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:5 }}>📡 To Sensor Node</div>
          <select value={selectedNode} onChange={e => setSelectedNode(e.target.value)} style={selectStyle}>
            <option value="">Select sensor node...</option>
            {SENSOR_NODES.map(n => <option key={n.id} value={n.id}>{n.id} — {n.label}</option>)}
          </select>
        </div>
        {routeInfo ? (
          <div style={{ background:"#111a11", border:"1px solid rgba(57,211,83,0.2)", borderRadius:9, padding:"8px 14px" }}>
            <div style={{ fontSize:10, color:"#4a6a4a", marginBottom:4 }}>Shortest Route</div>
            <div style={{ display:"flex", gap:16 }}>
              <div><div style={{ fontSize:18, fontWeight:700, color:"#39d353" }}>{routeInfo.distance} km</div><div style={{ fontSize:9, color:"#4a6a4a" }}>Distance</div></div>
              <div><div style={{ fontSize:18, fontWeight:700, color:"#f5a623" }}>{routeInfo.duration} min</div><div style={{ fontSize:9, color:"#4a6a4a" }}>ETA</div></div>
            </div>
          </div>
        ) : (
          <div style={{ background:"#111a11", border:"1px solid rgba(57,211,83,0.1)", borderRadius:9, padding:"8px 14px" }}>
            <div style={{ fontSize:10, color:"#4a6a4a", marginBottom:4 }}>Route Info</div>
            <div style={{ fontSize:11, color:"#4a6a4a" }}>Select both to route</div>
          </div>
        )}
        <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
          <button onClick={drawRoute} disabled={!selectedStation || !selectedNode || routeLoading} style={{
            padding:"9px 18px", borderRadius:9, fontSize:12, fontWeight:600, whiteSpace:"nowrap",
            cursor: selectedStation && selectedNode && !routeLoading ? "pointer" : "not-allowed",
            opacity: selectedStation && selectedNode && !routeLoading ? 1 : 0.4,
            background:"rgba(57,211,83,0.12)", border:"1px solid rgba(57,211,83,0.3)",
            color:"#39d353", fontFamily:"inherit",
          }}>{routeLoading ? "Routing..." : "▶ Find Route"}</button>
          {routeInfo && (
            <button onClick={clearRoute} style={{
              padding:"6px 18px", borderRadius:9, fontSize:11, fontWeight:500, cursor:"pointer",
              background:"rgba(255,68,68,0.08)", border:"1px solid rgba(255,68,68,0.2)",
              color:"#ff6b6b", fontFamily:"inherit",
            }}>✕ Clear</button>
          )}
        </div>
      </div>

      {/* Map */}
      <div style={{ flex:1, borderRadius:14, overflow:"hidden", border:"1px solid rgba(57,211,83,0.15)", position:"relative", minHeight:400 }}>
        {!leafletReady && (
          <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", background:"#0e160e", zIndex:10, flexDirection:"column", gap:12 }}>
            <div style={{ fontSize:32 }}>🗺</div>
            <div style={{ color:"#4a6a4a", fontSize:13 }}>Loading map...</div>
          </div>
        )}
        <div ref={mapRef} style={{ width:"100%", height:"100%" }} />

        {/* Legend */}
        <div style={{ position:"absolute", bottom:16, left:16, zIndex:1000, background:"rgba(14,22,14,0.93)", border:"1px solid rgba(57,211,83,0.2)", borderRadius:10, padding:"10px 14px" }}>
          <div style={{ fontSize:10, color:"#4a6a4a", textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:7 }}>Legend</div>
          {[["#ff4444","🔥 Fire Detected"],["#f5a623","⚠️ Warning"],["#39d353","✅ Safe / Sensor"],["#39d353","🚒 Fire Station"],["#39d353","— Shortest Path"]].map(([c,l]) => (
            <div key={l} style={{ display:"flex", alignItems:"center", gap:7, fontSize:11, color:"#7a9e7a", marginBottom:4 }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:c, flexShrink:0 }} />{l}
            </div>
          ))}
        </div>

        {/* Flame alert */}
        {latest?.flame === 1 && (
          <div style={{ position:"absolute", top:12, left:12, zIndex:1000, background:"rgba(255,68,68,0.15)", border:"1px solid rgba(255,68,68,0.4)", borderRadius:7, padding:"6px 12px", fontSize:11, color:"#ff6b6b" }}>
            🔥 FLAME DETECTED — Node #{latest.id}
          </div>
        )}

        {/* Route overlay */}
        {routeInfo && (
          <div style={{ position:"absolute", top:12, right:12, zIndex:1000, background:"rgba(14,22,14,0.93)", border:"1px solid rgba(57,211,83,0.25)", borderRadius:10, padding:"12px 16px", minWidth:190 }}>
            <div style={{ fontSize:10, color:"#4a6a4a", textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:8 }}>Active Route</div>
            <div style={{ fontSize:11, color:"#7a9e7a", marginBottom:3 }}>From: <span style={{ color:"#39d353" }}>{routeInfo.from}</span></div>
            <div style={{ fontSize:11, color:"#7a9e7a", marginBottom:10 }}>To: <span style={{ color:"#ff6b6b" }}>{routeInfo.to}</span></div>
            <div style={{ display:"flex", gap:14 }}>
              <div><div style={{ fontSize:20, fontWeight:700, color:"#39d353" }}>{routeInfo.distance} km</div><div style={{ fontSize:9, color:"#4a6a4a" }}>Distance</div></div>
              <div><div style={{ fontSize:20, fontWeight:700, color:"#f5a623" }}>{routeInfo.duration} min</div><div style={{ fontSize:9, color:"#4a6a4a" }}>ETA</div></div>
            </div>
          </div>
        )}

        {lastUpdate && (
          <div style={{ position:"absolute", bottom:16, right:16, zIndex:1000, background:"rgba(14,22,14,0.85)", border:"1px solid rgba(57,211,83,0.1)", borderRadius:7, padding:"5px 10px", fontSize:10, color:"#4a6a4a" }}>
            Sensor: {lastUpdate.toLocaleTimeString()}
          </div>
        )}
      </div>

      <style>{`
        .leaflet-popup-content-wrapper{background:#0e160e!important;border:1px solid rgba(57,211,83,0.2)!important;border-radius:10px!important;color:#eef5ee!important;box-shadow:0 8px 24px rgba(0,0,0,0.5)!important;}
        .leaflet-popup-tip{background:#0e160e!important;}
        .leaflet-popup-close-button{color:#7a9e7a!important;}
        .leaflet-control-zoom a{background:#0e160e!important;color:#39d353!important;border-color:rgba(57,211,83,0.2)!important;}
        .leaflet-control-zoom a:hover{background:#182018!important;}
        .leaflet-control-attribution{background:rgba(8,13,8,0.8)!important;color:#4a6a4a!important;font-size:9px!important;}
      `}</style>
    </div>
  );
}