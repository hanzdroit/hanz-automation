import { createAppServer } from "./app.js";

const PORT = Number.parseInt(process.env.PORT ?? "3000", 10);
const server = createAppServer();

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Hanz Automation API listening on port ${PORT}`);
});

function shutdown(signal: string): void {
  console.log(`${signal} received; shutting down API server.`);
  server.close((error) => {
    if (error) {
      console.error("API shutdown failed:", error);
      process.exitCode = 1;
    }
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
