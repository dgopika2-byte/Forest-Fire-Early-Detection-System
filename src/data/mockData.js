// ─────────────────────────────────────────────────────────────
//  SINGLE SOURCE OF TRUTH — MKCE Campus, Karur
//  Live sensor data from iotwebserver.in overwrites these values
// ─────────────────────────────────────────────────────────────

export const NODES = [
  { id:"Node-01", lat:11.0168, lng:78.0851, label:"Main Gate",     area:"Main Gate Area"    },
  { id:"Node-02", lat:11.0185, lng:78.0870, label:"North Block",   area:"North Forest Edge" },
  { id:"Node-03", lat:11.0150, lng:78.0835, label:"South Campus",  area:"South Vegetation"  },
  { id:"Node-04", lat:11.0175, lng:78.0820, label:"West Boundary", area:"West Treeline"     },
  { id:"Node-05", lat:11.0155, lng:78.0875, label:"East Campus",   area:"East Field"        },
];

export const STATIONS = [
  { id:"FS-01", lat:10.9993, lng:78.0807, label:"Karur Fire Station",     trucks:5 },
  { id:"FS-02", lat:11.0280, lng:78.0950, label:"Thalavapalayam Outpost", trucks:2 },
];

// Mini-map hotspot positions on dashboard
export const hotspots = [
  { id:"Node-01", top:"50%", left:"45%", type:"safe"    },
  { id:"Node-02", top:"20%", left:"55%", type:"safe"    },
  { id:"Node-03", top:"72%", left:"38%", type:"safe"    },
  { id:"Node-04", top:"38%", left:"22%", type:"safe"    },
  { id:"Node-05", top:"60%", left:"70%", type:"safe"    },
];

// Shown before live data loads
export const sensorData = {
  temperature: { value:"—", status:"Loading", color:"#7a9e7a", change:"Connecting..." },
  humidity:    { value:"—", status:"Loading", color:"#7a9e7a", change:"Connecting..." },
  smoke:       { value:"—", status:"Loading", color:"#7a9e7a", change:"Connecting..." },
  flame:       { value:"—", status:"Loading", color:"#7a9e7a", change:"Connecting..." },
};

export const activeAlerts   = [];
export const temperatureTrend = { labels:["—","—","—","—","—","—","—"], data:[0,0,0,0,0,0,0] };
export const smokeLevels      = { labels:["N-01","N-02","N-03","N-04","N-05"], data:[0,0,0,0,0], colors:["#39d353","#39d353","#39d353","#39d353","#39d353"] };
export const fireProbability  = { labels:["N-01","N-02","N-03","N-04","N-05"], data:[0,0,0,0,0] };
export const radarData        = { labels:["Temperature","Humidity","Gas","Wind","Flame","Vegetation"], current:[0,0,0,0,0,0], threshold:[70,70,70,70,70,70] };
export const heatmapZones     = NODES.map((n,i) => ({ id:`N${i+1}`, risk:0.1 }));

export const cameras = [
  { id:"CAM-01", label:"Main Gate",     alert:false },
  { id:"CAM-02", label:"North Block",   alert:false },
  { id:"CAM-03", label:"South Campus",  alert:false },
  { id:"CAM-04", label:"West Boundary", alert:false },
];

export const fleetList = [
  { id:"FF-01", status:"Available",   gps:"Karur Station",       fuel:88, crew:4 },
  { id:"FF-02", status:"Available",   gps:"Karur Station",       fuel:75, crew:3 },
  { id:"FF-03", status:"Available",   gps:"Thalavapalayam Post", fuel:94, crew:4 },
  { id:"FF-04", status:"Maintenance", gps:"Base Station",        fuel:30, crew:0 },
];

export const resourceStats = { total:4, available:3, maintenance:1, deployed:0 };

export const riskTable = NODES.map(n => ({
  zone:     n.id,
  location: n.label,
  severity: "Normal",
  coords:   `${n.lat}°N ${n.lng}°E`,
  temp:     "—",
  smoke:    "—",
  time:     "Awaiting data",
}));

export const dispatchUnits = [
  { id:"FF-01", status:"Available",   zone:"—", eta:"—"  },
  { id:"FF-02", status:"Available",   zone:"—", eta:"—"  },
  { id:"FF-03", status:"Available",   zone:"—", eta:"—"  },
  { id:"FF-04", status:"Maintenance", zone:"—", eta:"~2h"},
];