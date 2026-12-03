// Telemetry is a simple time-series log per drone: battery level and
// position at a point in time. Recording a reading also updates the
// drone's "live" row so the dashboard always shows the latest state.

import db = require("../config/db");
import { ApiError } from "../middleware/errorHandler";
import asyncHandler = require("../utils/asyncHandler");
import { broadcastTelemetry } from "../realtime/telemetrySocket";

interface TelemetryRow {
  id: number;
  drone_id: number;
  battery_percent: number;
  pos_x: number;
  pos_y: number;
  recorded_at: Date | string;
}

interface RecordTelemetryBody {
  battery_percent: number;
  pos_x: number;
  pos_y: number;
}

const getTelemetryForDrone = asyncHandler(async (req, res) => {
  const { droneId } = req.params;

  const result = await db.query(
    `SELECT * FROM telemetry_logs
     WHERE drone_id = $1
     ORDER BY recorded_at DESC
     LIMIT 50`,
    [droneId]
  );

  res.json(result.rows as TelemetryRow[]);
});

const recordTelemetry = asyncHandler(async (req, res) => {
  const { droneId } = req.params;
  const { battery_percent, pos_x, pos_y } =
    req.body as RecordTelemetryBody;

  const droneExists = await db.query(
    "SELECT id FROM drones WHERE id = $1",
    [droneId]
  );

  if (droneExists.rows.length === 0) {
    throw new ApiError(404, "Drone not found");
  }

  const logResult = await db.query(
    `INSERT INTO telemetry_logs (drone_id, battery_percent, pos_x, pos_y)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [droneId, battery_percent, pos_x, pos_y]
  );

  await db.query(
    `UPDATE drones SET battery_percent = $1, pos_x = $2, pos_y = $3, last_seen_at = NOW()
     WHERE id = $4`,
    [battery_percent, pos_x, pos_y, droneId]
  );

  const telemetry = logResult.rows[0] as TelemetryRow;
  broadcastTelemetry(telemetry);

  res.status(201).json(telemetry);
});

export { getTelemetryForDrone, recordTelemetry };