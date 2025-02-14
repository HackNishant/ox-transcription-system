import { Router } from "express";
import multer from "multer";
import * as jobStore from "../store/jobStore";
import { processJobAsync } from "../pipeline/processJob";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });

export const jobsRouter = Router();

jobsRouter.get("/", (_req, res) => {
  res.json({ jobs: jobStore.listJobs() });
});

jobsRouter.get("/:id", (req, res) => {
  const job = jobStore.getJob(req.params.id);
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  res.json(job);
});

jobsRouter.post("/", upload.single("audio"), (req, res) => {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: "Missing audio file (field name: audio)" });
    return;
  }
  const job = jobStore.createJob(file.originalname);
  void processJobAsync(job.id);
  res.status(202).json(job);
});

/** Bulk upload: multiple files in one request */
jobsRouter.post("/bulk", upload.array("audio", 20), (req, res) => {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files?.length) {
    res.status(400).json({ error: "Missing audio files (field name: audio, multiple allowed)" });
    return;
  }
  const created = files.map((f) => {
    const job = jobStore.createJob(f.originalname);
    void processJobAsync(job.id);
    return job;
  });
  res.status(202).json({ jobs: created });
});
