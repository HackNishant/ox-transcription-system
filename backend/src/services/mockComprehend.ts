import * as fs from "fs";
import * as path from "path";

export interface ComprehendSummary {
  sentiment: { label: string; scores: Record<string, number> };
  entities: Array<{ text: string; type: string; score: number }>;
  keyPhrases: Array<{ text: string; score: number }>;
  raw: unknown;
}

function loadSample(): unknown {
  const p = path.join(__dirname, "../../data/mocks/comprehend-sentiment-entities.json");
  return JSON.parse(fs.readFileSync(p, "utf-8"));
}

/**
 * MVP stand-in for DetectSentiment + DetectEntities + batch key phrases.
 */
export async function runMockComprehend(text: string): Promise<ComprehendSummary> {
  const raw = loadSample() as {
    Sentiment?: string;
    SentimentScore?: Record<string, number>;
    Entities?: Array<{ Text: string; Type: string; Score: number }>;
    KeyPhrases?: Array<{ Text: string; Score: number }>;
  };

  const baseScores = raw.SentimentScore ?? {
    Positive: 0.5,
    Negative: 0.1,
    Neutral: 0.3,
    Mixed: 0.1,
  };

  const lengthFactor = Math.min(1, text.length / 400);
  const scores: Record<string, number> = {
    Positive: Number((baseScores.Positive * (0.85 + 0.15 * lengthFactor)).toFixed(4)),
    Negative: Number((baseScores.Negative * 0.9).toFixed(4)),
    Neutral: Number((baseScores.Neutral * 1.05).toFixed(4)),
    Mixed: Number((baseScores.Mixed * 0.95).toFixed(4)),
  };

  const entities =
    raw.Entities?.map((e) => ({
      text: e.Text,
      type: e.Type,
      score: e.Score,
    })) ?? [];

  const keyPhrases =
    raw.KeyPhrases?.map((k) => ({
      text: k.Text,
      score: k.Score,
    })) ?? [];

  return {
    sentiment: {
      label: raw.Sentiment ?? "NEUTRAL",
      scores,
    },
    entities,
    keyPhrases,
    raw: { ...raw, inputCharCount: text.length },
  };
}
