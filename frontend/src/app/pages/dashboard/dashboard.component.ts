import { CommonModule } from "@angular/common";
import { Component, OnDestroy, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { Subscription, switchMap, timer } from "rxjs";
import type { ThreeCxRecordingRef, TranscriptionJob } from "../../models/job.model";
import { ApiService } from "../../services/api.service";

@Component({
  selector: "app-dashboard",
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: "./dashboard.component.html"
})
export class DashboardComponent implements OnInit, OnDestroy {
  private readonly api = inject(ApiService);
  private poll?: Subscription;

  jobs: TranscriptionJob[] = [];
  selectedFiles: File[] = [];
  uploading = false;
  uploadError: string | null = null;

  threeCxMock: boolean | null = null;
  threeCxHealth: string | null = null;
  recordings: ThreeCxRecordingRef[] = [];
  threeCxBusy = false;
  threeCxMessage: string | null = null;

  ngOnInit(): void {
    this.refreshJobs();
    this.refreshThreeCx();
    this.poll = timer(0, 4000)
      .pipe(switchMap(() => this.api.listJobs()))
      .subscribe({
        next: (res) => (this.jobs = res.jobs),
        error: () => (this.uploadError = "Unable to reach API. Is the backend running on :4000?")
      });
  }

  ngOnDestroy(): void {
    this.poll?.unsubscribe();
  }

  refreshJobs(): void {
    this.api.listJobs().subscribe({
      next: (res) => (this.jobs = res.jobs),
      error: () => (this.uploadError = "Unable to reach API.")
    });
  }

  onFilesPicked(evt: Event): void {
    const input = evt.target as HTMLInputElement;
    this.selectedFiles = input.files ? Array.from(input.files) : [];
    this.uploadError = null;
  }

  submitBulk(): void {
    if (!this.selectedFiles.length) {
      this.uploadError = "Select one or more audio files.";
      return;
    }
    this.uploading = true;
    this.uploadError = null;
    this.api.uploadBulk(this.selectedFiles).subscribe({
      next: () => {
        this.uploading = false;
        this.selectedFiles = [];
        this.refreshJobs();
      },
      error: (err) => {
        this.uploading = false;
        this.uploadError = err?.error?.error ?? "Upload failed.";
      }
    });
  }

  refreshThreeCx(): void {
    this.threeCxBusy = true;
    this.threeCxMessage = null;
    this.api.threeCxStatus().subscribe({
      next: (s) => {
        this.threeCxMock = s.mockMode;
        this.threeCxHealth = s.health.message;
        this.threeCxBusy = false;
      },
      error: () => {
        this.threeCxBusy = false;
        this.threeCxMessage = "3CX status unavailable.";
      }
    });
    this.api.threeCxRecordings(8).subscribe({
      next: (r) => (this.recordings = r.recordings),
      error: () => {}
    });
  }

  importFrom3cx(): void {
    this.threeCxBusy = true;
    this.threeCxMessage = null;
    this.api.threeCxImport(5).subscribe({
      next: (res) => {
        this.threeCxBusy = false;
        this.threeCxMessage = `Queued ${res.imported} job(s) from 3CX feed.`;
        this.refreshJobs();
      },
      error: (err) => {
        this.threeCxBusy = false;
        this.threeCxMessage = err?.error?.error ?? "Import failed.";
      }
    });
  }

  statusBadgeClass(status: TranscriptionJob["status"]): string {
    switch (status) {
      case "COMPLETED":
        return "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30";
      case "FAILED":
        return "bg-rose-500/15 text-rose-200 ring-rose-500/30";
      case "PROCESSING":
        return "bg-amber-500/15 text-amber-200 ring-amber-500/30";
      default:
        return "bg-slate-700 text-slate-200 ring-slate-600";
    }
  }
}
