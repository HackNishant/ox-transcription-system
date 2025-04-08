import "dotenv/config";
import cors from "cors";
import express from "express";
import { jobsRouter } from "./routes/jobs";
import { createThreeCxRouter } from "./routes/threecx";
import { ThreeCxClient } from "./services/threecxClient";

const app = express();
const port = Number(process.env.PORT) || 4000;
const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:4200";

app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  })
);
app.use(express.json());

const threeCxClient = new ThreeCxClient({
  baseUrl: process.env.THREE_CX_BASE_URL || "",
  apiKey: process.env.THREE_CX_API_KEY || "",
  mock: process.env.THREE_CX_MOCK !== "false",
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "ox-transcription-api", timestamp: new Date().toISOString() });
});

app.use("/api/jobs", jobsRouter);
app.use("/api/3cx", createThreeCxRouter(threeCxClient));

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.listen(port, () => {
  console.log(`OX Transcription API listening on http://localhost:${port}`);
});
