import { Router } from "express";
import { ThreeCxClient } from "../services/threecxClient";
import * as jobStore from "../store/jobStore";
import { processJobAsync } from "../pipeline/processJob";

export function createThreeCxRouter(client: ThreeCxClient): Router {
  const r = Router();

  r.get("/status", async (_req, res) => {
    const health = await client.healthCheck();
    res.json({
      mockMode: client.isMock(),
      health,
    });
  });

  r.get("/recordings", async (req, res) => {
    try {
      const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
      const recordings = await client.listRecentRecordings(limit);
      res.json({ recordings });
    } catch (e) {
      const message = e instanceof Error ? e.message : "3CX list failed";
      res.status(502).json({ error: message });
    }
  });

  /**
   * Pull recordings from 3CX (mock or live) and enqueue transcription jobs.
   */
  r.post("/import", async (req, res) => {
    try {
      const limit = Math.min(20, Math.max(1, Number(req.body?.limit) || 5));
      const recordings = await client.listRecentRecordings(limit);
      const jobs = recordings.map((rec) => {
        const job = jobStore.createJob(`3cx-${rec.callId}-${rec.id}.wav`);
        void processJobAsync(job.id);
        return { job, recording: rec };
      });
      res.status(202).json({
        imported: jobs.length,
        items: jobs.map((j) => ({ jobId: j.job.id, recordingId: j.recording.id, callId: j.recording.callId })),
      });
    } catch (e) {
      const message = e instanceof Error ? e.message : "3CX import failed";
      res.status(502).json({ error: message });
    }
  });

  return r;
}
