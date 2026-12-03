import { test } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import request from "supertest";

import { createRateLimiter } from "../src/middleware/rateLimiter";

test("limits requests from the same client and returns a 429 response", async () => {
  const app = express();
  app.use(createRateLimiter(2, 60_000, "Test rate limit reached"));
  app.get("/resource", (_req, res) => res.json({ status: "ok" }));

  const first = await request(app).get("/resource");
  const second = await request(app).get("/resource");
  const third = await request(app).get("/resource");

  assert.equal(first.status, 200);
  assert.equal(second.status, 200);
  assert.equal(third.status, 429);
  assert.deepEqual(third.body, { error: "Test rate limit reached" });
  assert.equal(third.headers["x-ratelimit-limit"], "2");
  assert.equal(third.headers["x-ratelimit-remaining"], "0");
  assert.ok(Number(third.headers["retry-after"]) >= 1);
});
