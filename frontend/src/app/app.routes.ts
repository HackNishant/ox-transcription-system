import { Routes } from "@angular/router";
import { DashboardComponent } from "./pages/dashboard/dashboard.component";
import { JobDetailComponent } from "./pages/job-detail/job-detail.component";

export const routes: Routes = [
  { path: "", component: DashboardComponent },
  { path: "jobs/:id", component: JobDetailComponent },
  { path: "**", redirectTo: "" }
];
