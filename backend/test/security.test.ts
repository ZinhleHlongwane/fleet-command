import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

import app = require("../src/app");

test("sets Helmet security headers on API responses", async () => {
  const response = await request(app).get("/api/health");

  assert.equal(response.status, 200);
  assert.equal(response.headers["x-content-type-options"], "nosniff");
  assert.equal(response.headers["x-frame-options"], "SAMEORIGIN");
  assert.equal(response.headers["referrer-policy"], "no-referrer");
  assert.ok(response.headers["content-security-policy"]);
  assert.equal(response.headers["x-powered-by"], undefined);
});
