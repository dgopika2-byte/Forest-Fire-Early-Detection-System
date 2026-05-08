import React, { useEffect, useRef } from "react";
import { useSensorData } from "../hooks/useSensorData";
import { sensorData as fallbackSensors, activeAlerts as fallbackAlerts, temperatureTrend as fallbackTemp, smokeLevels as fallbackSmoke, hotspots as fallbackHotspots } from "../data/mockData";

const SEV = {
  Critical:{ bg:"rgba(255,68,68,0.1)",  color:"#ff6b6b", border:"rgba(255,68,68,0.2)"  },
  High:    { bg:"rgba(255,68,68,0.1)",  color:"#ff6b6b", border:"rgba(255,68,68,0.2)"  },
  Low:     { bg:"rgba(245,166,35,0.1)", color:"#f5a623", border:"rgba(245,166,35,0.2)" },
  Elevated:{ bg:"rgba(245,166,35,0.1)", color:"#f5a623", border:"rgba(245,166,35,0.2)" },
  Danger:  { bg:"rgba(255,68,68,0.1)",  color:"#ff6b6b", border:"rgba(255,68,68,0.2)"  },
  Normal:  { bg:"rgba(57,211,83,0.1)",  color:"#39d353", border:"rgba(57,211,83,0.2)"  },
  Safe:    { bg:"rgba(57,211,83,0.1)",  color:"#39d353", border:"rgba(57,211,83,0.2)"  },
  Loading: { bg:"rgba(122,158,122,0.1)",color:"#7a9e7a", border:"rgba(122,158,122,0.2)"},
};

const HS = {
  danger: { bg:"rgba(255,68,68,0.2)",  border:"#ff4444", color:"#ff8080", size:54 },
  warning:{ bg:"rgba(245,166,35,0.15)",border:"#f5a623", color:"#f5a623", size:46 },
  safe:   { bg:"rgba(57,211,83,0.1)",  border:"#39d353", color:"#39d353", size:38 },
};

const SENSORS = [
  { key:"temperature", label:"Temperature", icon:"🌡️", accent:"#ff6b6b" },
  { key:"humidity",    label:"Humidity",    icon:"💧", accent:"#39d353" },
  { key:"smoke",       label:"Gas / Smoke", icon:"💨", accent:"#f5a623" },
  { key:"flame",       label:"Flame",       icon:"🔥", accent:"#ff6b6b" },
];

function Card({ children, style={} }) {
  return <div style={{ background:"#111a11", border:"1px solid rgba(57,211,83,0.12)", borderRadius:14, ...style }}>{children}</div>;
}

function SensorCard({ sensor, data, delay }) {
  const s = SEV[data?.status] || SEV.Loading;
  return (
    <div className={`fade-in-delay-${delay}`} style={{ background:"#111a11", border:"1px solid rgba(57,211,83,0.12)", borderRadius:14, padding:"18px 20px" }}>
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:14 }}>
        <div style={{ fontSize:11, color:"#4a6a4a", fontWeight:500, textTransform:"uppercase", letterSpacing:"0.06em" }}>{sensor.label}</div>
        <div style={{ width:32, height:32, borderRadius:9, background:`${sensor.accent}18`, border:`1px solid ${sensor.accent}30`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>{sensor.icon}</div>
      </div>
      <div style={{ fontSize:24, fontWeight:700, color:data?.color || sensor.accent, letterSpacing:"-0.02em", marginBottom:10, lineHeight:1 }}>
        {data?.value || "—"}
      </div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <span style={{ fontSize:10, fontWeight:600, padding:"3px 8px", borderRadius:6, background:s.bg, color:s.color, border:`1px solid ${s.border}` }}>{data?.status || "—"}</span>
        <span style={{ fontSize:10, color:"#4a6a4a", maxWidth:130, textAlign:"right", lineHeight:1.3 }}>{data?.change || ""}</span>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { summary, loading, error, lastUpdate, proxyStatus, refetch } = useSensorData();
  const lineRef = useRef(null);
  const barRef  = useRef(null);
  const lineChart = useRef(null);
  const barChart  = useRef(null);

  const sensors    = summary?.sensorData   || fallbackSensors;
  const alerts     = summary?.flameEvents?.length ? summary.flameEvents : fallbackAlerts;
  const tempTrend  = summary?.tempTrend    || fallbackTemp;
  const gasLevels  = summary?.gasLevels    || fallbackSmoke;
  const liveHots   = summary?.hotspots     || fallbackHotspots;
  const latest     = summary?.latest;
  const activeNode = summary?.activeNode;

  useEffect(() => {
    if (!window.Chart) {
      const s = document.createElement("script");
      s.src   = "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js";
      s.onload = renderCharts;
      document.head.appendChild(s);
    } else {
      renderCharts();
    }
    return () => { lineChart.current?.destroy(); barChart.current?.destroy(); };
  }, []);

  useEffect(() => { if (window.Chart && summary) renderCharts(); }, [summary]);

  function renderCharts() {
    const C = window.Chart;
    lineChart.current?.destroy();
    barChart.current?.destroy();

    if (lineRef.current) {
      lineChart.current = new C(lineRef.current, {
        type:"line",
        data:{
          labels: tempTrend.labels,
          datasets:[{ data:tempTrend.data, borderColor:"#ff6b6b", backgroundColor:"rgba(255,107,107,0.06)", fill:true, tension:0.4, pointRadius:3, pointBackgroundColor:"#ff6b6b", pointBorderColor:"#0e160e", pointBorderWidth:2, borderWidth:2 }],
        },
        options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ display:false } }, scales:{
          x:{ ticks:{ color:"#4a6a4a", font:{size:9}, maxTicksLimit:7 }, grid:{ color:"rgba(57,211,83,0.05)" }, border:{ display:false } },
          y:{ ticks:{ color:"#4a6a4a", font:{size:9} }, grid:{ color:"rgba(57,211,83,0.05)" }, border:{ display:false } },
        }},
      });
    }

    if (barRef.current) {
      barChart.current = new C(barRef.current, {
        type:"bar",
        data:{
          labels: gasLevels.labels,
          datasets:[{ data:gasLevels.data, backgroundColor:gasLevels.colors.map(c=>c+"cc"), borderColor:gasLevels.colors, borderWidth:1, borderRadius:6, borderSkipped:false }],
        },
        options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ display:false } }, scales:{
          x:{ ticks:{ color:"#4a6a4a", font:{size:9} }, grid:{ display:false }, border:{ display:false } },
          y:{ ticks:{ color:"#4a6a4a", font:{size:9} }, grid:{ color:"rgba(57,211,83,0.05)" }, border:{ display:false } },
        }},
      });
    }
  }

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>

      {/* Header */}
      <div className="fade-in" style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:700, letterSpacing:"-0.02em" }}>Overview Dashboard</h1>
          <p style={{ fontSize:13, color:"#4a6a4a", marginTop:2 }}>
            MKCE Campus · Thalavapalayam, Karur ·{" "}
            {loading
              ? <span style={{ color:"#f5a623" }}>Connecting to sensor...</span>
              : error
              ? <span style={{ color:"#ff6b6b" }}>⚠ {proxyStatus}</span>
              : <span style={{ color:"#39d353" }}>● Live — {proxyStatus}</span>}
          </p>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          {lastUpdate && <span style={{ fontSize:11, color:"#4a6a4a" }}>Updated {lastUpdate.toLocaleTimeString()}</span>}
          <button onClick={refetch} style={{ padding:"6px 14px", borderRadius:8, fontSize:11, fontWeight:600, cursor:"pointer", background:"rgba(57,211,83,0.08)", border:"1px solid rgba(57,211,83,0.2)", color:"#39d353", fontFamily:"inherit" }}>↻ Refresh</button>
        </div>
      </div>

      {/* Active node info */}
      {activeNode && (
        <div style={{ background:"rgba(57,211,83,0.04)", border:"1px solid rgba(57,211,83,0.12)", borderRadius:10, padding:"10px 16px", display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ fontSize:16 }}>📡</div>
          <div>
            <div style={{ fontSize:12, fontWeight:600, color:"#eef5ee" }}>Active Sensor: {activeNode.id} — {activeNode.label}</div>
            <div style={{ fontSize:11, color:"#4a6a4a", marginTop:2 }}>Area: {activeNode.area} · Lat: {activeNode.lat}°N · Lng: {activeNode.lng}°E</div>
          </div>
        </div>
      )}

      {/* Flame alert banner */}
      {latest?.flame === 1 && (
        <div style={{ background:"rgba(255,68,68,0.08)", border:"1px solid rgba(255,68,68,0.3)", borderRadius:12, padding:"12px 18px", display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ fontSize:20 }}>🚨</div>
          <div>
            <div style={{ fontSize:13, fontWeight:600, color:"#ff6b6b" }}>
              FLAME DETECTED — {activeNode ? `${activeNode.id} (${activeNode.label})` : `Node #${latest.id}`}
            </div>
            <div style={{ fontSize:11, color:"#4a6a4a", marginTop:2 }}>
              Temp: {latest.temperature}°C · Humidity: {latest.humidity}% · Gas: {latest.gas}ppm · {latest.time}
            </div>
          </div>
        </div>
      )}

      {/* Sensor Cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12 }}>
        {SENSORS.map((s,i) => <SensorCard key={s.key} sensor={s} data={sensors[s.key]} delay={i+1} />)}
      </div>

      {/* Map + Alerts */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 300px", gap:14 }}>
        <Card style={{ padding:0, overflow:"hidden", minHeight:260 }}>
          <div style={{ padding:"14px 18px", borderBottom:"1px solid rgba(57,211,83,0.1)", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div style={{ fontSize:13, fontWeight:600 }}>MKCE Campus — Sensor Nodes</div>
            <div style={{ display:"flex", gap:12 }}>
              {[["#ff4444","Fire"],["#f5a623","Warning"],["#39d353","Safe"]].map(([c,l]) => (
                <div key={l} style={{ display:"flex", alignItems:"center", gap:5, fontSize:10, color:"#4a6a4a" }}>
                  <div style={{ width:7, height:7, borderRadius:"50%", background:c }}/>{l}
                </div>
              ))}
            </div>
          </div>
          <div style={{ position:"relative", height:210, overflow:"hidden" }}>
            <div style={{ position:"absolute", inset:0, backgroundImage:"linear-gradient(rgba(57,211,83,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(57,211,83,0.04) 1px,transparent 1px)", backgroundSize:"28px 28px" }}/>
            {liveHots.map(h => {
              const hs = HS[h.type] || HS.safe;
              return (
                <div key={h.id} style={{ position:"absolute", width:hs.size, height:hs.size, top:h.top, left:h.left, transform:"translate(-50%,-50%)", borderRadius:"50%", background:hs.bg, border:`1.5px solid ${hs.border}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:9, fontWeight:700, color:hs.color, cursor:"pointer" }}
                  title={h.id}>
                  {h.id.replace("Node-0","N")}
                </div>
              );
            })}
            <div style={{ position:"absolute", bottom:10, left:14, fontSize:10, color:"#4a6a4a", background:"rgba(8,13,8,0.7)", padding:"3px 8px", borderRadius:5 }}>
              → Go to Live Map tab for full routing
            </div>
          </div>
        </Card>

        <Card style={{ padding:0, overflow:"hidden" }}>
          <div style={{ padding:"14px 16px", borderBottom:"1px solid rgba(57,211,83,0.1)", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <div style={{ fontSize:13, fontWeight:600 }}>Live Alerts</div>
            {alerts.length > 0
              ? <span style={{ background:"rgba(255,68,68,0.12)", color:"#ff6b6b", border:"1px solid rgba(255,68,68,0.2)", fontSize:10, fontWeight:600, padding:"2px 7px", borderRadius:6 }}>{alerts.length} alert{alerts.length>1?"s":""}</span>
              : <span style={{ background:"rgba(57,211,83,0.1)", color:"#39d353", border:"1px solid rgba(57,211,83,0.2)", fontSize:10, fontWeight:600, padding:"2px 7px", borderRadius:6 }}>All clear</span>}
          </div>
          <div style={{ padding:"10px 12px", display:"flex", flexDirection:"column", gap:8, maxHeight:220, overflowY:"auto" }}>
            {alerts.length > 0 ? alerts.map((a,i) => (
              <div key={i} style={{ padding:"10px 12px", borderRadius:10, background:"#0e160e", border:`1px solid ${a.color}22`, borderLeft:`3px solid ${a.color}` }}>
                <div style={{ fontSize:12, fontWeight:500, color:"#eef5ee", marginBottom:3 }}>
                  🔴 {a.zone} — {a.event}
                </div>
                <div style={{ fontSize:10, color:"#4a6a4a" }}>🌡 {a.temp} · 💨 {a.smoke} · {a.time}</div>
              </div>
            )) : (
              <div style={{ padding:"24px 12px", textAlign:"center", color:"#4a6a4a", fontSize:12 }}>
                ✅ No active flame alerts<br/>
                <span style={{ fontSize:10, marginTop:4, display:"block" }}>All MKCE nodes normal</span>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        <Card style={{ padding:0, overflow:"hidden" }}>
          <div style={{ padding:"14px 18px", borderBottom:"1px solid rgba(57,211,83,0.1)" }}>
            <div style={{ fontSize:13, fontWeight:600 }}>Temperature Trend</div>
            <div style={{ fontSize:11, color:"#4a6a4a", marginTop:2 }}>Last 20 readings · iotwebserver.in</div>
          </div>
          <div style={{ padding:"16px 18px" }}><div style={{ position:"relative", height:140 }}><canvas ref={lineRef}/></div></div>
        </Card>
        <Card style={{ padding:0, overflow:"hidden" }}>
          <div style={{ padding:"14px 18px", borderBottom:"1px solid rgba(57,211,83,0.1)" }}>
            <div style={{ fontSize:13, fontWeight:600 }}>Gas / Smoke Readings</div>
            <div style={{ fontSize:11, color:"#4a6a4a", marginTop:2 }}>Last 10 readings · ppm</div>
          </div>
          <div style={{ padding:"16px 18px" }}><div style={{ position:"relative", height:140 }}><canvas ref={barRef}/></div></div>
        </Card>
      </div>

      {/* Sensor Log */}
      <Card style={{ padding:0, overflow:"hidden" }}>
        <div style={{ padding:"14px 18px", borderBottom:"1px solid rgba(57,211,83,0.1)", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div style={{ fontSize:13, fontWeight:600 }}>Live Sensor Log — MKCE Campus</div>
          <span style={{ fontSize:11, color:"#4a6a4a" }}>iotwebserver.in · Auto-refresh 10s</span>
        </div>
        <div style={{ overflowX:"auto", maxHeight:240, overflowY:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead style={{ position:"sticky", top:0, background:"#111a11", zIndex:1 }}>
              <tr>
                {["#","Node","Temp °C","Humidity %","Gas ppm","Flame","Time","Status"].map(h => (
                  <th key={h} style={{ textAlign:"left", fontSize:10, fontWeight:600, color:"#4a6a4a", textTransform:"uppercase", letterSpacing:"0.06em", padding:"8px 14px", borderBottom:"1px solid rgba(57,211,83,0.1)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(summary?.all || []).slice().reverse().slice(0,20).map((row, i) => {
                const nIdx = (row.id - 1) % 5;
                const node = ["Main Gate","North Block","South Campus","West Boundary","East Campus"][nIdx];
                const risk = row.flame===1||row.temperature>45?"danger":row.temperature>38?"warning":"safe";
                return (
                  <tr key={i} style={{ background:row.flame===1?"rgba(255,68,68,0.04)":"transparent" }}>
                    <td style={{ padding:"8px 14px", fontSize:11, color:"#4a6a4a", borderBottom:"1px solid rgba(57,211,83,0.06)" }}>{row.id}</td>
                    <td style={{ padding:"8px 14px", fontSize:11, color:"#7a9e7a", borderBottom:"1px solid rgba(57,211,83,0.06)" }}>
                      N-0{nIdx+1} {node}
                    </td>
                    <td style={{ padding:"8px 14px", fontSize:12, color:row.temperature>40?"#ff6b6b":"#7a9e7a", fontWeight:row.temperature>40?600:400, borderBottom:"1px solid rgba(57,211,83,0.06)" }}>{row.temperature}°C</td>
                    <td style={{ padding:"8px 14px", fontSize:12, color:row.humidity<30?"#f5a623":"#7a9e7a", borderBottom:"1px solid rgba(57,211,83,0.06)" }}>{row.humidity}%</td>
                    <td style={{ padding:"8px 14px", fontSize:12, color:row.gas>100?"#f5a623":"#7a9e7a", borderBottom:"1px solid rgba(57,211,83,0.06)" }}>{row.gas}</td>
                    <td style={{ padding:"8px 14px", borderBottom:"1px solid rgba(57,211,83,0.06)" }}>
                      <span style={{ fontSize:10, fontWeight:600, padding:"2px 8px", borderRadius:5, background:row.flame===1?"rgba(255,68,68,0.12)":"rgba(57,211,83,0.1)", color:row.flame===1?"#ff6b6b":"#39d353", border:`1px solid ${row.flame===1?"rgba(255,68,68,0.2)":"rgba(57,211,83,0.2)"}` }}>
                        {row.flame===1?"🔥 Yes":"✅ No"}
                      </span>
                    </td>
                    <td style={{ padding:"8px 14px", fontSize:11, color:"#4a6a4a", borderBottom:"1px solid rgba(57,211,83,0.06)" }}>{row.time}</td>
                    <td style={{ padding:"8px 14px", borderBottom:"1px solid rgba(57,211,83,0.06)" }}>
                      <span style={{ fontSize:10, fontWeight:600, padding:"2px 7px", borderRadius:5, background:risk==="danger"?"rgba(255,68,68,0.1)":risk==="warning"?"rgba(245,166,35,0.1)":"rgba(57,211,83,0.08)", color:risk==="danger"?"#ff6b6b":risk==="warning"?"#f5a623":"#39d353" }}>
                        {risk==="danger"?"Critical":risk==="warning"?"Warning":"Normal"}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {!summary && (
                <tr><td colSpan={8} style={{ padding:"24px", textAlign:"center", color:"#4a6a4a", fontSize:12 }}>
                  {loading ? "⏳ Connecting to iotwebserver.in..." : "No data available"}
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}