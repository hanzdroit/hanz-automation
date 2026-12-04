import { createServer, type IncomingMessage, type ServerResponse } from "node:http";

const API_VERSION = "0.1.0";

type WorkflowSummary = {
  id: string;
  name: string;
  description: string;
  status: "planned" | "ready";
  triggers: Array<"manual" | "automatic">;
};

const workflows: WorkflowSummary[] = [
  {
    id: "crown-quotation",
    name: "Crown Quotation Automation",
    description: "Find a matching enquiry email, extract its details, and prepare a quotation form.",
    status: "planned",
    triggers: ["manual", "automatic"]
  }
];

function sendJson(response: ServerResponse, statusCode: number, body: unknown): void {
  response.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  response.end(JSON.stringify(body));
}

function getPath(request: IncomingMessage): string {
  return new URL(request.url ?? "/", "http://localhost").pathname;
}

export function createAppServer() {
  return createServer((request, response) => {
    const path = getPath(request);

    if (request.method === "GET" && path === "/health") {
      sendJson(response, 200, {
        status: "ok",
        service: "hanz-automation-api",
        version: API_VERSION,
        timestamp: new Date().toISOString()
      });
      return;
    }

    if (request.method === "GET" && path === "/api/v1/workflows") {
      sendJson(response, 200, {
        items: workflows,
        total: workflows.length
      });
      return;
    }

    if (request.method === "GET" && path === "/") {
      sendJson(response, 200, {
        name: "Hanz Automation API",
        version: API_VERSION,
        health: "/health",
        workflows: "/api/v1/workflows"
      });
      return;
    }

    sendJson(response, 404, {
      error: "not_found",
      message: "The requested API route does not exist."
    });
  });
}
