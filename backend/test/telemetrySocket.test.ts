process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret";

import { test, mock } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import request from "supertest";
import jwt from "jsonwebtoken";

const WebSocket: any = require("ws");
import app = require("../src/app");
import db = require("../src/config/db");
import { attachTelemetryWebSocket } from "../src/realtime/telemetrySocket";

type MockQueryResult = Awaited<ReturnType<typeof db.query>>;

function mockRows(rows: unknown[]): MockQueryResult {
  return { rows } as MockQueryResult;
}

test("broadcasts a saved telemetry reading to connected dashboard clients", async (t) => {
  const reading = {
    id: 42,
    drone_id: 3,
    battery_percent: 76,
    pos_x: 12,
    pos_y: 8,
    recorded_at: "2026-12-03T10:00:00.000Z",
  };

  let queryNumber = 0;
  const queryMock = mock.method(db, "query", async () => {
    queryNumber += 1;
    if (queryNumber === 1) return mockRows([{ id: 3 }]);
    if (queryNumber === 2) return mockRows([reading]);
    return mockRows([]);
  });

  const httpServer = createServer();
  const webSocketServer = attachTelemetryWebSocket(httpServer);

  await new Promise<void>((resolve) => httpServer.listen(0, "127.0.0.1", resolve));
  const address = httpServer.address();
  assert.ok(address && typeof address !== "string");

  const client = new WebSocket("ws://127.0.0.1:" + address.port + "/ws");

  t.after(async () => {
    queryMock.mock.restore();
    if (client.readyState === WebSocket.OPEN) {
      await new Promise<void>((resolve) => {
        client.once("close", () => resolve());
        client.close();
      });
    }
    await new Promise<void>((resolve) => webSocketServer.close(() => resolve()));
    await new Promise<void>((resolve) => httpServer.close(() => resolve()));
  });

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

  const token = jwt.sign({ id: 1 }, process.env.JWT_SECRET as string);
  const response = await request(app)
    .post("/api/telemetry/drone/3")
    .set("Authorization", "Bearer " + token)
    .send({
      battery_percent: reading.battery_percent,
      pos_x: reading.pos_x,
      pos_y: reading.pos_y,
    });

  assert.equal(response.status, 201);
  assert.deepEqual(response.body, reading);
  assert.deepEqual(await received, {
    type: "telemetry",
    data: reading,
  });
  assert.equal(queryMock.mock.callCount(), 3);
});
