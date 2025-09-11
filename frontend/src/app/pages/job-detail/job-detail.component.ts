import { CommonModule } from "@angular/common";
import { Component, OnDestroy, OnInit, inject } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { Subscription, switchMap, timer } from "rxjs";
import type { TranscriptionJob } from "../../models/job.model";
import { ApiService } from "../../services/api.service";

@Component({
  selector: "app-job-detail",
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: "./job-detail.component.html"
})
export class JobDetailComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiService);
  private sub?: Subscription;

  job: TranscriptionJob | null = null;
  error: string | null = null;

  ngOnInit(): void {
    this.sub = this.route.paramMap
      .pipe(
        switchMap((params) => {
          const id = params.get("id");
          if (!id) throw new Error("missing id");
          return timer(0, 3000).pipe(switchMap(() => this.api.getJob(id)));
        })
      )
      .subscribe({
        next: (j) => {
          this.job = j;
          this.error = null;
        },
        error: () => (this.error = "Job not found or API unreachable.")
      });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  sentimentEntries(): Array<{ key: string; value: number }> {
    const s = this.job?.sentiment?.scores;
    if (!s) return [];
    return Object.keys(s).map((key) => ({ key, value: s[key] }));
  }
}
