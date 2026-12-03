import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";

const WebSocket: any = require("ws");
import { attachTelemetryWebSocket, broadcastTelemetry } from "../src/realtime/telemetrySocket";

test("broadcasts telemetry readings to connected WebSocket clients", async () => {
  const httpServer = createServer();
  const webSocketServer = attachTelemetryWebSocket(httpServer);

  await new Promise<void>((resolve) => httpServer.listen(0, "127.0.0.1", resolve));
  const address = httpServer.address();
  assert.ok(address && typeof address !== "string");

  const client = new WebSocket("ws://127.0.0.1:" + address.port + "/ws");

  try {
    await new Promise<void>((resolve, reject) => {
      client.once("open", resolve);
      client.once("error", reject);
    });

    const received = new Promise<any>((resolve, reject) => {
      client.once("message", (payload: any) => {
        try {
          resolve(JSON.parse(payload.toString()));
        } catch (error) {
          reject(error);
        }
      });
    });

    const reading = {
      id: 42,
      drone_id: 3,
      battery_percent: 76,
      pos_x: 12,
      pos_y: 8,
      recorded_at: "2026-12-03T10:00:00.000Z",
    };

    broadcastTelemetry(reading);

    assert.deepEqual(await received, {
      type: "telemetry",
      data: reading,
    });
  } finally {
    if (client.readyState === WebSocket.OPEN) {
      await new Promise<void>((resolve) => client.once("close", resolve) && client.close());
    }
    await new Promise<void>((resolve) => webSocketServer.close(() => resolve()));
    await new Promise<void>((resolve) => httpServer.close(() => resolve()));
  }
});
