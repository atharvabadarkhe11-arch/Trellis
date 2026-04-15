const http = require("http");
const https = require("https");

const target = process.argv[2] || "http://localhost:5000/api/health";
const timeoutMs = Number(process.argv[3]) || 30000;
const intervalMs = 500;
const startTime = Date.now();
const url = new URL(target);

function getClient() {
  return url.protocol === "https:" ? https : http;
}

function waitForHealth() {
  const request = getClient().request(
    {
      hostname: url.hostname,
      port: url.port,
      path: `${url.pathname}${url.search}`,
      method: "GET"
    },
    (response) => {
      response.resume();

      if (response.statusCode && response.statusCode < 500) {
        console.log(`Health check ready at ${target}`);
        process.exit(0);
      }

      retry(`HTTP ${response.statusCode}`);
    }
  );

  request.setTimeout(2000, () => {
    request.destroy(new Error("timeout"));
  });

  request.on("error", (error) => {
    retry(error.code || error.message);
  });

  request.end();
}

function retry(reason) {
  if (Date.now() - startTime >= timeoutMs) {
    console.error(`Timed out waiting for ${target}. Last error: ${reason}`);
    process.exit(1);
  }

  setTimeout(waitForHealth, intervalMs);
}

console.log(`Waiting for backend health at ${target}...`);
waitForHealth();
