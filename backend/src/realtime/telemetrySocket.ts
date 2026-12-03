import type { Server } from "http";

const WebSocket = require("ws");

interface TelemetrySocketMessage {
  type: "telemetry";
  data: unknown;
}

const clients = new Set<any>();

function broadcastTelemetry(data: unknown): void {
  const message: TelemetrySocketMessage = { type: "telemetry", data };
  const payload = JSON.stringify(message);

  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    } else if (client.readyState === WebSocket.CLOSED) {
      clients.delete(client);
    }
  }
}

function attachTelemetryWebSocket(server: Server): any {
  const webSocketServer = new WebSocket.Server({
    server,
    path: "/ws",
  });

  webSocketServer.on("connection", (socket: any) => {
    clients.add(socket);

    socket.on("close", () => {
      clients.delete(socket);
    });

    socket.on("error", () => {
      clients.delete(socket);
    });
  });

  return webSocketServer;
}

export { attachTelemetryWebSocket, broadcastTelemetry };
