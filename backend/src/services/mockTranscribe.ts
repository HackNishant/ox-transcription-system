import * as fs from "fs";
import * as path from "path";

export interface TranscribeResult {
  transcriptText: string;
  languageCode: string;
  raw: unknown;
}

function loadSample(): unknown {
  const p = path.join(__dirname, "../../data/mocks/transcribe-job-complete.json");
  return JSON.parse(fs.readFileSync(p, "utf-8"));
}

/**
 * MVP stand-in for AWS Transcribe StartTranscriptionJob + GetTranscriptionJob.
 * Returns deterministic sample output shaped like Transcribe JSON.
 */
export async function runMockTranscription(fileName: string): Promise<TranscribeResult> {
  const raw = loadSample() as {
    languageCode?: string;
    transcript?: { results?: { transcripts?: Array<{ transcript?: string }> } };
  };
  const transcriptText =
    raw.transcript?.results?.transcripts?.[0]?.transcript ??
    `Mock transcript for ${fileName}. Replace with Transcribe streaming or batch job in production.`;
  return {
    transcriptText,
    languageCode: raw.languageCode ?? "en-US",
    raw,
  };
}
