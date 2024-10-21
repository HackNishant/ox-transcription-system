export type JobStatus = "QUEUED" | "PROCESSING" | "COMPLETED" | "FAILED";

export interface TranscriptionJob {
  id: string;
  fileName: string;
  createdAt: string;
  status: JobStatus;
  transcriptText?: string;
  languageCode?: string;
  sentiment?: {
    label: string;
    scores: Record<string, number>;
  };
  entities?: Array<{
    text: string;
    type: string;
    score: number;
  }>;
  keyPhrases?: Array<{ text: string; score: number }>;
  errorMessage?: string;
}

export interface ThreeCxConnectionStatus {
  configured: boolean;
  mockMode: boolean;
  lastSyncAt?: string;
  extensionFilter?: string;
}
