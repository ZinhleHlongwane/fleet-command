import express from "express";
import {
  getTelemetryForDrone,
  recordTelemetry,
} from "../controllers/telemetry.controller";
import requireFields = require("../middleware/validate");
import requireAuth = require("../middleware/auth");

const router = express.Router();

// Telemetry history is readable by dashboard clients, but only an
// authenticated operator may submit readings that change fleet state.
router.get("/drone/:droneId", getTelemetryForDrone);

router.post(
  "/drone/:droneId",
  requireAuth,
  requireFields(["battery_percent", "pos_x", "pos_y"]),
  recordTelemetry
);

export = router;
