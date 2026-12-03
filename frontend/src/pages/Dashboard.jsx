import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import StatusBadge from "../components/StatusBadge";
import FleetMap from "../components/FleetMap";
import { useAuth } from "../context/AuthContext";

function averageBattery(drones) {
  if (!drones.length) return 0;
  return Math.round(drones.reduce((total, drone) => total + Number(drone.battery_percent || 0), 0) / drones.length);
}

function formatStatus(status = "") {
  return status.replaceAll("_", " ");
}

export default function Dashboard() {
  const { operator } = useAuth();
  const [drones, setDrones] = useState([]);
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [callSign, setCallSign] = useState("");
  const [model, setModel] = useState("");
  const [socketConnected, setSocketConnected] = useState(false);

  useEffect(() => {
    let socket;
    let reconnectTimer;
    let disposed = false;

    function connect() {
      if (disposed) return;
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      socket = new WebSocket(protocol + "//" + window.location.host + "/ws");
      socket.onopen = () => setSocketConnected(true);
      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type !== "telemetry" || !message.data) return;
          const reading = message.data;
          setDrones((current) => current.map((drone) =>
            String(drone.id) === String(reading.drone_id)
              ? { ...drone, battery_percent: reading.battery_percent, pos_x: reading.pos_x, pos_y: reading.pos_y, last_seen_at: reading.recorded_at }
              : drone
          ));
        } catch {
          setError("Received an unreadable live telemetry update.");
        }
      };
      socket.onclose = () => {
        setSocketConnected(false);
        if (!disposed) reconnectTimer = window.setTimeout(connect, 3000);
      };
      socket.onerror = () => socket.close();
    }

    connect();
    return () => {
      disposed = true;
      window.clearTimeout(reconnectTimer);
      if (socket) {
        socket.onclose = null;
        socket.close();
      }
    };
  }, []);

  async function loadData() {
    try {
      const [droneData, missionData] = await Promise.all([api.getDrones(), api.getMissions()]);
      setDrones(droneData);
      setMissions(missionData);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  async function handleAddDrone(event) {
    event.preventDefault();
    try {
      await api.createDrone({ call_sign: callSign, model });
      setCallSign("");
      setModel("");
      setShowForm(false);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  const activeDrones = drones.filter((drone) => drone.status === "active");
  const completedMissions = missions.filter((mission) => mission.status === "completed");
  const alerts = drones.filter((drone) => ["offline", "maintenance"].includes(drone.status));
  const batteryAverage = averageBattery(drones);
  const fleetCounts = useMemo(() => ({
    active: drones.filter((drone) => drone.status === "active").length,
    idle: drones.filter((drone) => drone.status === "idle").length,
    other: drones.filter((drone) => !["active", "idle"].includes(drone.status)).length,
  }), [drones]);
  const total = Math.max(drones.length, 1);
  const activeDegrees = fleetCounts.active / total * 360;
  const idleDegrees = fleetCounts.idle / total * 360;
  const donutStyle = {
    background: `conic-gradient(#20c98b 0deg ${activeDegrees}deg, #3397f5 ${activeDegrees}deg ${activeDegrees + idleDegrees}deg, #f5b83d ${activeDegrees + idleDegrees}deg 360deg)`,
  };

  if (loading) return <p className="page-message">Loading fleet...</p>;

  return (
    <div className="page dashboard-page">
      <section className="dashboard-hero">
        <div className="hero-copy">
          <p className="eyebrow">FLEET MANAGEMENT PLATFORM</p>
          <h1>Fleet Command</h1>
          <h2>Monitor. Control. Deploy.</h2>
          <p>Real-time fleet management for a smarter, safer tomorrow.</p>
          <a className="hero-action" href="#live-fleet-map">↗ <span>View Live Map</span></a>
        </div>
        <div className="hero-drone-art" aria-hidden="true">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-drone">✥</div>
          <span className="hero-coordinate coordinate-one">LIVE TELEMETRY</span>
          <span className="hero-coordinate coordinate-two">FC / 01</span>
        </div>
      </section>

      <div className="dashboard-welcome-row">
        <div>
          <span className="welcome-kicker">COMMAND OVERVIEW</span>
          <p>Welcome back{operator?.name ? `, ${operator.name}` : ""}. Here's what's happening across your fleet.</p>
        </div>
        {operator && <button className="add-drone-button" onClick={() => setShowForm((previous) => !previous)}>{showForm ? "Cancel" : "+ Add Drone"}</button>}
      </div>

      {error && <p className="error-text">{error}</p>}
      {showForm && (
        <form onSubmit={handleAddDrone} className="inline-form dashboard-add-form">
          <input aria-label="Drone call sign" placeholder="Call sign (e.g. FALCON-3)" value={callSign} onChange={(event) => setCallSign(event.target.value)} required />
          <input aria-label="Drone model" placeholder="Model (e.g. Skyhawk X200)" value={model} onChange={(event) => setModel(event.target.value)} required />
          <button type="submit">Save Drone</button>
        </form>
      )}

      <section className="dashboard-stats redesigned-stats" aria-label="Fleet metrics">
        <article className="stat-card stat-purple"><span className="metric-icon">✥</span><div><span className="stat-label">Active Drones</span><strong className="stat-value">{activeDrones.length}</strong><span className="stat-description">Currently operational</span></div><span className="metric-trend">LIVE</span></article>
        <article className="stat-card stat-green"><span className="metric-icon">✓</span><div><span className="stat-label">Completed Missions</span><strong className="stat-value">{completedMissions.length}</strong><span className="stat-description">Successfully completed</span></div><span className="metric-trend">TOTAL</span></article>
        <article className="stat-card stat-amber"><span className="metric-icon">!</span><div><span className="stat-label">Fleet Alerts</span><strong className="stat-value">{alerts.length}</strong><span className="stat-description">Offline or maintenance</span></div><span className="metric-trend">STATUS</span></article>
        <article className="stat-card stat-blue"><span className="metric-icon">▣</span><div><span className="stat-label">Fleet Battery (Avg)</span><strong className="stat-value">{batteryAverage}%</strong><span className="stat-description">Across {drones.length} registered drones</span></div><span className="metric-trend">AVG</span></article>
      </section>

      <section className="dashboard-content-grid">
        <article className="dashboard-panel fleet-status-panel">
          <div className="section-heading"><div><h2>Fleet Status</h2><p>Current aircraft availability</p></div><span className="section-count">{drones.length} total</span></div>
          <div className="fleet-status-content">
            <div className="fleet-donut" style={donutStyle}><div><strong>{drones.length}</strong><span>Total</span></div></div>
            <div className="fleet-status-legend">
              <span><i className="legend-dot active" />Online <strong>{fleetCounts.active}</strong></span>
              <span><i className="legend-dot idle" />Idle <strong>{fleetCounts.idle}</strong></span>
              <span><i className="legend-dot warning" />Other <strong>{fleetCounts.other}</strong></span>
            </div>
          </div>
        </article>

        <div id="live-fleet-map" className="dashboard-map-slot">
          <FleetMap drones={drones} socketConnected={socketConnected} />
        </div>

        <article className="dashboard-panel recent-missions-panel">
          <div className="section-heading"><div><h2>Recent Missions</h2><p>Latest mission activity</p></div><Link to="/missions" className="section-link">View all →</Link></div>
          {missions.length === 0 ? <p className="page-message">No missions have been dispatched yet.</p> : (
            <div className="mission-list redesigned-mission-list">
              {missions.slice(0, 4).map((mission) => (
                <div className="mission-item" key={mission.id}>
                  <span className={`mission-symbol mission-${mission.status}`}>{mission.status === "completed" ? "✓" : mission.status === "active" ? "▶" : "◷"}</span>
                  <div className="mission-info"><strong>{mission.title}</strong><span>{mission.call_sign || "Unassigned drone"}</span></div>
                  <StatusBadge status={mission.status} />
                </div>
              ))}
            </div>
          )}
        </article>
      </section>

      <section className="dashboard-panel battery-panel">
        <div className="section-heading"><div><h2>Battery Levels</h2><p>Live battery readings from registered drones</p></div><span className="section-count">{drones.length} aircraft</span></div>
        {drones.length === 0 ? <p className="page-message">Add a drone to see its battery level here.</p> : (
          <div className="battery-fleet-grid">
            {drones.slice(0, 6).map((drone) => {
              const battery = Math.max(0, Math.min(100, Number(drone.battery_percent) || 0));
              return <Link className="battery-drone" to={`/drones/${drone.id}`} key={drone.id}>
                <span className="battery-drone-name">{drone.call_sign}</span>
                <span className="battery-drone-icon">✥</span>
                <span className="battery-track"><i className={battery <= 25 ? "low" : ""} style={{ width: `${battery}%` }} /></span>
                <strong>{battery}%</strong>
              </Link>;
            })}
          </div>
        )}
      </section>
    </div>
  );
}
