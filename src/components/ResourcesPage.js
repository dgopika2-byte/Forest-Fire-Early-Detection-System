import React from "react";
import { fleetList, resourceStats } from "../data/mockData";

const safeStats = resourceStats || { total:12, available:8, maintenance:2, deployed:2 };

const STATUS_STYLE = {
  Deployed:    { bg:"rgba(255,68,68,0.1)",  color:"#ff6b6b", border:"rgba(255,68,68,0.2)" },
  Available:   { bg:"rgba(57,211,83,0.1)",  color:"#39d353", border:"rgba(57,211,83,0.2)" },
  Maintenance: { bg:"rgba(245,166,35,0.1)", color:"#f5a623", border:"rgba(245,166,35,0.2)" },
};

const fuelColor = f => f > 60 ? "#39d353" : f > 30 ? "#f5a623" : "#ff4444";

const STAT_CARDS = [
  { label:"Total Fleet",    value: safeStats.total,       color:"#39d353", icon:"🚒" },
  { label:"Available",      value: safeStats.available,   color:"#39d353", icon:"✅" },
  { label:"In Maintenance", value: safeStats.maintenance, color:"#f5a623", icon:"🔧" },
  { label:"Deployed",       value: safeStats.deployed,    color:"#ff6b6b", icon:"🔴" },
];

const TH = { textAlign:"left", fontSize:10, fontWeight:600, color:"var(--text-muted)", textTransform:"uppercase", letterSpacing:"0.07em", padding:"10px 16px", borderBottom:"1px solid var(--border-subtle)" };
const TD = { padding:"13px 16px", fontSize:12, color:"var(--text-secondary)", borderBottom:"1px solid var(--border-subtle)" };

export default function ResourcesPage() {
  return (
    <div style={{display:"flex",flexDirection:"column",gap:20}} className="fade-in">
      <div>
        <h1 style={{fontFamily:"var(--font-display)",fontSize:22,fontWeight:700,letterSpacing:"-0.02em"}}>Resources</h1>
        <p style={{fontSize:13,color:"var(--text-muted)",marginTop:2}}>Fleet management · GPS tracking · Fuel status</p>
      </div>

      {/* Stat Cards */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
        {STAT_CARDS.map(s => (
          <div key={s.label} style={{
            background:"var(--bg-card)",
            border:"1px solid var(--border-subtle)",
            borderRadius:14, padding:"20px",
            display:"flex",flexDirection:"column",gap:8,
          }}>
            <div style={{fontSize:22}}>{s.icon}</div>
            <div style={{fontFamily:"var(--font-display)",fontSize:32,fontWeight:700,color:s.color,letterSpacing:"-0.03em",lineHeight:1}}>{s.value}</div>
            <div style={{fontSize:11,color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"0.06em"}}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Fleet Availability Bar */}
      <div style={{background:"var(--bg-card)",border:"1px solid var(--border-subtle)",borderRadius:14,padding:"16px 20px"}}>
        <div style={{fontFamily:"var(--font-display)",fontSize:13,fontWeight:600,marginBottom:12}}>Fleet Availability</div>
        <div style={{display:"flex",height:8,borderRadius:4,overflow:"hidden",gap:2}}>
          <div style={{flex:safeStats.available,background:"rgba(57,211,83,0.6)",borderRadius:4}}/>
          <div style={{flex:safeStats.deployed,background:"rgba(255,68,68,0.6)",borderRadius:4}}/>
          <div style={{flex:safeStats.maintenance,background:"rgba(245,166,35,0.6)",borderRadius:4}}/>
        </div>
        <div style={{display:"flex",gap:16,marginTop:8}}>
          {[["#39d353","Available",safeStats.available],["#ff6b6b","Deployed",safeStats.deployed],["#f5a623","Maintenance",safeStats.maintenance]].map(([c,l,v])=>(
            <div key={l} style={{display:"flex",alignItems:"center",gap:5,fontSize:11,color:"var(--text-muted)"}}>
              <div style={{width:8,height:8,borderRadius:2,background:c}}/>{l} ({v})
            </div>
          ))}
        </div>
      </div>

      {/* Fleet Table */}
      <div style={{background:"var(--bg-card)",border:"1px solid var(--border-subtle)",borderRadius:14,overflow:"hidden"}}>
        <div style={{padding:"16px 20px",borderBottom:"1px solid var(--border-subtle)",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{fontFamily:"var(--font-display)",fontSize:14,fontWeight:600}}>Fleet Registry</div>
          <span style={{fontSize:11,color:"var(--text-muted)"}}>{fleetList.length} units total</span>
        </div>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead>
              <tr>{["Unit ID","Status","GPS Location","Fuel Level","Crew"].map(h=><th key={h} style={TH}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {fleetList.map((t,i) => (
                <tr key={i}>
                  <td style={{...TD,fontFamily:"var(--font-display)",fontWeight:700,color:"var(--text-primary)",fontSize:13}}>{t.id}</td>
                  <td style={TD}>
                    <span style={{
                      fontSize:10,fontWeight:600,padding:"3px 8px",borderRadius:6,
                      background:STATUS_STYLE[t.status].bg,
                      color:STATUS_STYLE[t.status].color,
                      border:`1px solid ${STATUS_STYLE[t.status].border}`,
                    }}>{t.status}</span>
                  </td>
                  <td style={{...TD,fontFamily:"monospace",fontSize:11}}>{t.gps}</td>
                  <td style={{...TD,minWidth:160}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <div style={{flex:1,height:5,background:"rgba(57,211,83,0.08)",borderRadius:3,border:"1px solid rgba(57,211,83,0.1)"}}>
                        <div style={{width:`${t.fuel}%`,height:"100%",borderRadius:3,background:fuelColor(t.fuel),transition:"width 0.3s"}}/>
                      </div>
                      <span style={{fontSize:11,fontWeight:600,color:fuelColor(t.fuel),minWidth:32}}>{t.fuel}%</span>
                    </div>
                  </td>
                  <td style={TD}>
                    {t.crew > 0
                      ? <div style={{display:"flex",alignItems:"center",gap:4,fontSize:12,color:"var(--text-secondary)"}}>
                          <span>👥</span><span>{t.crew} crew</span>
                        </div>
                      : <span style={{color:"var(--text-muted)"}}>—</span>
                    }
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