import { Link } from "react-router-dom";

const topics = [
  { title: "Dashboard", description: "The dashboard summarises registered drones, active and idle aircraft, mission activity, fleet positions and recent missions." },
  { title: "Drone status", description: "Idle means available; in mission means assigned to an active operation; charging means the aircraft is charging; maintenance means it is unavailable for operations." },
  { title: "Drone details", description: "Select a drone from the fleet overview or map to inspect its battery level, operational coordinates, home base, mission history and recorded telemetry." },
  { title: "Missions", description: "The Missions page lists assignments, their destination coordinates and current status. Planned missions have not started; active missions are in progress; completed and aborted missions are terminal states." },
  { title: "Telemetry", description: "Telemetry records capture reported battery and position readings. A drone with no records may simply not have submitted telemetry yet." },
];

export default function Help() {
  return (
    <div className="page">
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">FLEET MANAGEMENT</p>
          <h1>Help centre</h1>
          <p className="dashboard-subtitle">A quick guide to using Fleet Command.</p>
        </div>
      </div>

      <section className="help-grid">
        {topics.map((topic, index) => (
          <article className="dashboard-panel help-topic" key={topic.title}>
            <span className="help-topic-number">{String(index + 1).padStart(2, "0")}</span>
            <h2>{topic.title}</h2>
            <p>{topic.description}</p>
          </article>
        ))}
      </section>

      <section className="dashboard-panel help-contact">
        <h2>Need to find something?</h2>
        <p>Use the main navigation to return to your fleet overview or review mission assignments.</p>
        <div className="help-actions">
          <Link className="section-link" to="/">Go to dashboard</Link>
          <Link className="section-link" to="/missions">View missions</Link>
        </div>
      </section>
    </div>
  );
}
