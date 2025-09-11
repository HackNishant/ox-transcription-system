import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from "../../environments/environment";
import type { ThreeCxRecordingRef, TranscriptionJob } from "../models/job.model";

@Injectable({ providedIn: "root" })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBase;

  health(): Observable<{ status: string }> {
    return this.http.get<{ status: string }>(`${this.base.replace("/api", "")}/api/health`);
  }

  listJobs(): Observable<{ jobs: TranscriptionJob[] }> {
    return this.http.get<{ jobs: TranscriptionJob[] }>(`${this.base}/jobs`);
  }

  getJob(id: string): Observable<TranscriptionJob> {
    return this.http.get<TranscriptionJob>(`${this.base}/jobs/${id}`);
  }

  uploadBulk(files: File[]): Observable<{ jobs: TranscriptionJob[] }> {
    const fd = new FormData();
    files.forEach((f) => fd.append("audio", f, f.name));
    return this.http.post<{ jobs: TranscriptionJob[] }>(`${this.base}/jobs/bulk`, fd);
  }

  threeCxStatus(): Observable<{ mockMode: boolean; health: { ok: boolean; message: string } }> {
    return this.http.get<{ mockMode: boolean; health: { ok: boolean; message: string } }>(
      `${this.base}/3cx/status`
    );
  }

  threeCxRecordings(limit = 10): Observable<{ recordings: ThreeCxRecordingRef[] }> {
    return this.http.get<{ recordings: ThreeCxRecordingRef[] }>(`${this.base}/3cx/recordings`, {
      params: { limit: String(limit) }
    });
  }

  threeCxImport(limit = 5): Observable<{ imported: number; items: Array<{ jobId: string; recordingId: string; callId: string }> }> {
    return this.http.post<{
      imported: number;
      items: Array<{ jobId: string; recordingId: string; callId: string }>;
    }>(`${this.base}/3cx/import`, { limit });
  }
}
