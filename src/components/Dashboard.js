import React, { useState } from "react";
import Sidebar from "./Sidebar";
import DashboardPage from "./DashboardPage";
import AlertsPage from "./AlertsPage";
import CamerasPage from "./CamerasPage";
import RiskPage from "./RiskPage";
import ResourcesPage from "./ResourcesPage";
import MapPage from "./MapPage";
import AlarmBanner from "./AlarmBanner";
import { useSensorData } from "../hooks/useSensorData";

const PAGES = {
  dashboard: DashboardPage,
  map:       MapPage,
  alerts:    AlertsPage,
  cameras:   CamerasPage,
  risk:      RiskPage,
  resources: ResourcesPage,
};

export default function Dashboard() {
  const [activePage, setActivePage] = useState("dashboard");
  const PageComponent = PAGES[activePage];

  // Shared sensor data at top level — alarm works on ALL pages
  const sensorState = useSensorData();
  const { summary } = sensorState;

  return (
    <div style={{
      display:    "flex",
      height:     "100vh",
      background: "#080d08",
      color:      "#eef5ee",
      fontFamily: "'DM Sans', sans-serif",
      overflow:   "hidden",
    }}>
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
        {/* Alarm banner — always visible at top, all pages */}
        <div style={{ flexShrink:0, padding: summary?.risk !== "safe" ? "12px 24px 0" : "0" }}>
          <AlarmBanner summary={summary} />
        </div>

        {/* Page content */}
        <main style={{ flex:1, overflowY:"auto", padding:"20px 32px 32px" }}>
          <PageComponent />
        </main>
      </div>
    </div>
  );
}