import "dotenv/config";
import app = require("./app");
import { attachTelemetryWebSocket } from "./realtime/telemetrySocket";

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`Fleet Command API listening on http://localhost:${PORT}`);
});

attachTelemetryWebSocket(server);
