import React, { useEffect, useRef } from "react";
import { fireProbability, radarData, heatmapZones } from "../data/mockData";

function riskColor(risk) {
  if (risk > 0.7) return { bg:"rgba(255,68,68,0.75)",  text:"#fca5a5", label:"Critical" };
  if (risk > 0.4) return { bg:"rgba(245,166,35,0.55)", text:"#fcd34d", label:"Warning"  };
  return               { bg:"rgba(57,211,83,0.18)",   text:"#39d353", label:"Safe"     };
}

export default function RiskPage() {
  const barRef   = useRef(null);
  const radarRef = useRef(null);
  const barChart  = useRef(null);
  const radarChart = useRef(null);

  useEffect(() => {
    if (!window.Chart) {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js";
      s.onload = renderCharts;
      document.head.appendChild(s);
    } else {
      renderCharts();
    }
    return () => { barChart.current?.destroy(); radarChart.current?.destroy(); };
  }, []);

  function renderCharts() {
    const C = window.Chart;
    if (barRef.current) {
      barChart.current = new C(barRef.current, {
        type:"bar",
        data:{
          labels: fireProbability.labels,
          datasets:[{
            data: fireProbability.data,
            backgroundColor: fireProbability.data.map(v => v>70?"rgba(255,68,68,0.7)":v>40?"rgba(245,166,35,0.65)":"rgba(57,211,83,0.55)"),
            borderColor: fireProbability.data.map(v => v>70?"#ff4444":v>40?"#f5a623":"#39d353"),
            borderWidth:1, borderRadius:6, borderSkipped:false,
          }],
        },
        options:{
          responsive:true, maintainAspectRatio:false,
          plugins:{legend:{display:false}},
          scales:{
            x:{ticks:{color:"#4a6a4a",font:{size:10}},grid:{display:false},border:{display:false}},
            y:{max:100,ticks:{color:"#4a6a4a",font:{size:10},callback:v=>v+"%"},grid:{color:"rgba(57,211,83,0.05)"},border:{display:false}},
          },
        },
      });
    }
    if (radarRef.current) {
      radarChart.current = new C(radarRef.current, {
        type:"radar",
        data:{
          labels: radarData.labels,
          datasets:[
            { label:"Current", data:radarData.current, borderColor:"#ff6b6b", backgroundColor:"rgba(255,107,107,0.1)", pointBackgroundColor:"#ff6b6b", borderWidth:2, pointRadius:3 },
            { label:"Threshold", data:radarData.threshold, borderColor:"rgba(245,166,35,0.5)", backgroundColor:"transparent", borderWidth:1, borderDash:[4,4], pointRadius:0 },
          ],
        },
        options:{
          responsive:true, maintainAspectRatio:false,
          plugins:{legend:{display:false}},
          scales:{
            r:{
              min:0, max:100,
              ticks:{color:"#4a6a4a",font:{size:9},stepSize:25,backdropColor:"transparent"},
              grid:{color:"rgba(57,211,83,0.08)"},
              pointLabels:{color:"#7a9e7a",font:{size:10}},
              angleLines:{color:"rgba(57,211,83,0.08)"},
            },
          },
        },
      });
    }
  }

  return (
    <div style={{display:"flex",flexDirection:"column",gap:20}} className="fade-in">
      <div>
        <h1 style={{fontFamily:"var(--font-display)",fontSize:22,fontWeight:700,letterSpacing:"-0.02em"}}>Risk Analysis</h1>
        <p style={{fontSize:13,color:"var(--text-muted)",marginTop:2}}>Probability models · Sensor heatmap · Radar analysis</p>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
        {/* Bar Chart */}
        <div style={{background:"var(--bg-card)",border:"1px solid var(--border-subtle)",borderRadius:14,overflow:"hidden"}}>
          <div style={{padding:"14px 18px",borderBottom:"1px solid var(--border-subtle)"}}>
            <div style={{fontFamily:"var(--font-display)",fontSize:13,fontWeight:600,color:"var(--text-primary)"}}>Fire Probability by Zone</div>
            <div style={{fontSize:11,color:"var(--text-muted)",marginTop:2}}>Combined sensor analysis</div>
          </div>
          <div style={{padding:"16px 18px"}}>
            <div style={{position:"relative",height:200}}><canvas ref={barRef}/></div>
          </div>
        </div>

        {/* Heatmap */}
        <div style={{background:"var(--bg-card)",border:"1px solid var(--border-subtle)",borderRadius:14,overflow:"hidden"}}>
          <div style={{padding:"14px 18px",borderBottom:"1px solid var(--border-subtle)"}}>
            <div style={{fontFamily:"var(--font-display)",fontSize:13,fontWeight:600,color:"var(--text-primary)"}}>Sensor Heatmap Grid</div>
            <div style={{fontSize:11,color:"var(--text-muted)",marginTop:2}}>10-zone risk matrix</div>
          </div>
          <div style={{padding:"16px 18px"}}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:6,marginBottom:14}}>
              {heatmapZones.map(z => {
                const c = riskColor(z.risk);
                return (
                  <div key={z.id} style={{
                    aspectRatio:"1",borderRadius:8,
                    background:c.bg,
                    display:"flex",flexDirection:"column",
                    alignItems:"center",justifyContent:"center",gap:2,
                    cursor:"pointer",transition:"transform 0.15s",
                  }}>
                    <span style={{fontSize:9,fontWeight:700,fontFamily:"var(--font-display)",color:c.text}}>{z.id}</span>
                    <span style={{fontSize:8,color:c.text,opacity:0.7}}>{Math.round(z.risk*100)}%</span>
                  </div>
                );
              })}
            </div>
            {/* Legend */}
            <div style={{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",background:"var(--bg-elevated)",borderRadius:8,border:"1px solid var(--border-subtle)"}}>
              <div style={{flex:1,height:6,borderRadius:3,background:"linear-gradient(90deg,rgba(57,211,83,0.4),rgba(245,166,35,0.6),rgba(255,68,68,0.8))"}}/> 
              <div style={{display:"flex",justifyContent:"space-between",fontSize:9,color:"var(--text-muted)",gap:12}}>
                <span>Low</span><span>Med</span><span>High</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Radar */}
      <div style={{background:"var(--bg-card)",border:"1px solid var(--border-subtle)",borderRadius:14,overflow:"hidden"}}>
        <div style={{padding:"14px 18px",borderBottom:"1px solid var(--border-subtle)",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div>
            <div style={{fontFamily:"var(--font-display)",fontSize:13,fontWeight:600,color:"var(--text-primary)"}}>Multi-Factor Risk Radar — Zone A-3</div>
            <div style={{fontSize:11,color:"var(--text-muted)",marginTop:2}}>Current readings vs. alert threshold</div>
          </div>
          <div style={{display:"flex",gap:14}}>
            {[["#ff6b6b","Current Risk"],["rgba(245,166,35,0.7)","Alert Threshold"]].map(([c,l])=>(
              <div key={l} style={{display:"flex",alignItems:"center",gap:6,fontSize:11,color:"var(--text-muted)"}}>
                <div style={{width:20,height:2,background:c,borderRadius:1}}/>{l}
              </div>
            ))}
          </div>
        </div>
        <div style={{padding:"16px 18px"}}>
          <div style={{position:"relative",height:220}}><canvas ref={radarRef}/></div>
        </div>
      </div>
    </div>
  );
}