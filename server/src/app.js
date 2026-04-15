const express = require("express");
const cors = require("cors");
const routes = require("./routes");

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173"
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Trellis backend is running.",
    frontendUrl: "http://localhost:5173",
    healthUrl: "http://localhost:5000/api/health"
  });
});

app.use("/api", routes);
app.use("/api", (req, res) => {
  res.status(404).json({
    status: "error",
    message: `API route not found: ${req.method} ${req.originalUrl}`
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  return res.status(error.status || 500).json({
    status: "error",
    message: error.message || "Unexpected server error."
  });
});

module.exports = app;
