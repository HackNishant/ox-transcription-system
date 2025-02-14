import { runMockComprehend } from "../services/mockComprehend";
import { runMockTranscription } from "../services/mockTranscribe";
import * as jobStore from "../store/jobStore";

export async function processJobAsync(jobId: string): Promise<void> {
  const job = jobStore.getJob(jobId);
  if (!job) return;

  jobStore.updateJob(jobId, { status: "PROCESSING" });

  try {
    const { transcriptText, languageCode } = await runMockTranscription(job.fileName);
    const comprehend = await runMockComprehend(transcriptText);

    jobStore.updateJob(jobId, {
      status: "COMPLETED",
      transcriptText,
      languageCode,
      sentiment: {
        label: comprehend.sentiment.label,
        scores: comprehend.sentiment.scores,
      },
      entities: comprehend.entities,
      keyPhrases: comprehend.keyPhrases,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Processing failed";
    jobStore.updateJob(jobId, { status: "FAILED", errorMessage: message });
  }
}
