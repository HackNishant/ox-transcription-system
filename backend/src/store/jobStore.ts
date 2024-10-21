import { v4 as uuid } from "uuid";
import type { TranscriptionJob } from "../types";

const jobs = new Map<string, TranscriptionJob>();

export function createJob(fileName: string): TranscriptionJob {
  const job: TranscriptionJob = {
    id: uuid(),
    fileName,
    createdAt: new Date().toISOString(),
    status: "QUEUED",
  };
  jobs.set(job.id, job);
  return job;
}

export function getJob(id: string): TranscriptionJob | undefined {
  return jobs.get(id);
}

export function listJobs(): TranscriptionJob[] {
  return [...jobs.values()].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export function updateJob(id: string, patch: Partial<TranscriptionJob>): TranscriptionJob | undefined {
  const cur = jobs.get(id);
  if (!cur) return undefined;
  const next = { ...cur, ...patch };
  jobs.set(id, next);
  return next;
}
