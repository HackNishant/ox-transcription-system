/**
 * 3CX Web API client stub — aligns with typical REST patterns (Bearer token, JSON).
 * Production: call ListActiveCalls, recordings endpoints, or CRM integrations per 3CX docs.
 * @see https://www.3cx.com/docs/web-api/
 */

export interface ThreeCxRecordingRef {
  id: string;
  callId: string;
  startedAt: string;
  durationSec: number;
  downloadUrl: string;
  callerNumber: string;
  calleeNumber: string;
}

export interface ThreeCxClientConfig {
  baseUrl: string;
  apiKey: string;
  mock: boolean;
}

export class ThreeCxClient {
  constructor(private readonly config: ThreeCxClientConfig) {}

  isMock(): boolean {
    return this.config.mock || !this.config.apiKey || !this.config.baseUrl;
  }

  /**
   * Simulates fetching recent call recordings eligible for transcription pipeline.
   */
  async listRecentRecordings(limit = 5): Promise<ThreeCxRecordingRef[]> {
    if (this.isMock()) {
      const now = new Date().toISOString();
      return Array.from({ length: Math.min(limit, 5) }).map((_, i) => ({
        id: `3cx-mock-rec-${i + 1}`,
        callId: `CALL-${1000 + i}`,
        startedAt: now,
        durationSec: 120 + i * 15,
        downloadUrl: `${this.config.baseUrl || "https://mock-3cx"}/recordings/mock-${i + 1}.wav`,
        callerNumber: `+1555000${1000 + i}`,
        calleeNumber: `+1800555010${i}`,
      }));
    }

    // Real integration placeholder — wire fetch/axios with auth headers.
    const res = await fetch(`${this.config.baseUrl}/recordings?limit=${limit}`, {
      headers: { Authorization: `Bearer ${this.config.apiKey}` },
    });
    if (!res.ok) {
      throw new Error(`3CX API error: ${res.status}`);
    }
    return (await res.json()) as ThreeCxRecordingRef[];
  }

  async healthCheck(): Promise<{ ok: boolean; message: string }> {
    if (this.isMock()) {
      return { ok: true, message: "Mock 3CX mode — no outbound request." };
    }
    try {
      const res = await fetch(`${this.config.baseUrl}/system/status`, {
        headers: { Authorization: `Bearer ${this.config.apiKey}` },
      });
      return { ok: res.ok, message: res.ok ? "3CX reachable" : `HTTP ${res.status}` };
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      return { ok: false, message: msg };
    }
  }
}
