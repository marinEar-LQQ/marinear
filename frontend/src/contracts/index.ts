// marinEar shared contracts (compact).
// Source of truth: 통합/백엔드/프론트 기술설명서 v1.0 공통 계약.
// These types are shared across the Worker engine, Mock adapter, and the
// optional PC/HTTP adapter. Keep names/meaning identical to the spec.

export type LangCode = "ko" | "my" | "id" | "en" | "fil" | "vi";

export type ComparisonKind =
  | "match"
  | "difference"
  | "ambiguous"
  | "unrelated"
  | "unknown";

export type ReasonCode =
  | "ASR_DISAGREEMENT"
  | "PLACE_NOT_IN_CATALOG"
  | "TARGET_UNCERTAIN"
  | "INSUFFICIENT_INFO";

export interface TaskVersion {
  taskId: string;
  version: number; // immutable, monotonic
  ownVessel: string;
  targetVessel: string | null;
  terminalId: string | null;
  berthId: string | null;
  note: string;
  createdAt: string; // ISO 8601
}

export interface Session {
  sessionId: string;
  taskId: string;
  source: "file" | "live";
  startedAt: string;
  endedAt: string | null;
  inputInfo: Record<string, unknown>;
  gapEvents: unknown[];
}

export interface Utterance {
  utteranceId: string;
  sessionId: string;
  taskId: string;
  taskVersion: number; // snapshot at utterance start
  startMs: number; // relative to session start
  endMs: number;
  capturedAt: string; // ISO 8601
  audioRefs: { raw?: string; enhanced?: string };
}

export interface Transcript {
  text: string;
  segments?: Array<{ startMs: number; endMs: number; text: string }>;
}

export interface Entities {
  vessel?: string | null;
  terminalId?: string | null;
  berthId?: string | null;
  time?: string | null;
  distance?: string | null;
  identifier?: string | null;
  changeIntent?: boolean | null;
}

export interface Uncertainty {
  field: string;
  alternatives: string[];
}

export interface AnalysisResult {
  schemaVersion: 1;
  utteranceId: string;
  sessionId: string;
  taskId: string;
  taskVersion: number;
  revision: number; // monotonic per utterance
  status: "partial" | "final";
  timing: { startMs: number; endMs: number };
  rawTranscript: Transcript;
  enhancedTranscript: Transcript;
  entities: Entities;
  comparison: { kind: ComparisonKind; reasonCodes: ReasonCode[] };
  uncertainties: Uncertainty[];
  crossCheck: "pending" | "complete";
  modelVersions: Record<string, string>;
  catalogVersion: string;
}

export interface Translation {
  utteranceId: string;
  sourceRevision: number;
  targetLang: LangCode;
  status: "loading" | "ok" | "unavailable" | "needs_review" | "error";
  text: string | null;
  protectedTokens: string[];
  modelVersion: string | null;
}

export interface ReviewEvent {
  eventId: string;
  utteranceId: string;
  resultRevision: number;
  action: "review" | "dismiss" | "apply";
  at: string; // ISO 8601
  confirmedByUser: boolean;
  taskVersionBefore: number;
  taskVersionAfter: number;
}

export interface ModelManifestEntry {
  modelId: string;
  version: string;
  sha256: string;
  bytes: number;
  role: "asr" | "enhance" | "translate" | "other";
  inputSpec: Record<string, unknown>;
  languages: LangCode[];
  license: string;
  runtimeVersion: string;
}

export interface CatalogManifest {
  catalogVersion: string;
  sourceRefs: Array<{ url: string; verifiedAt: string }>;
  verifiedAt: string;
}

// === EngineClient contract (Worker / Mock / optional PC adapter share this) ===

export type EngineEventType =
  | "input.status"
  | "analysis.progress"
  | "transcript.partial"
  | "analysis.final"
  | "translation.updated"
  | "review.updated"
  | "task.updated"
  | "engine.error";

export interface EngineEvent {
  schemaVersion: 1;
  eventId: string;
  requestId?: string;
  sessionId?: string;
  utteranceId?: string;
  seq: number;
  revision?: number;
  type: EngineEventType;
  payload: unknown;
}

export interface AudioFrame {
  sessionId: string;
  seq: number;
  startMs: number;
  sampleRate: number;
  channels: 1;
  pcm: Float32Array;
}

export interface EngineClient {
  loadAssets(manifest: ModelManifestEntry[]): Promise<void>;
  checkReadiness(): Promise<{ ready: boolean; missing: string[] }>;
  saveTask(draft: Omit<TaskVersion, "version" | "createdAt">, expectedVersion?: number): Promise<TaskVersion>;
  openSession(taskId: string, source: "file" | "live"): Promise<string>;
  appendAudio(sessionId: string, frame: AudioFrame): void;
  closeSession(sessionId: string): Promise<void>;
  requestTranslation(utteranceId: string, revision: number, lang: LangCode): Promise<void>;
  getAudioClip(utteranceId: string, variant: "raw" | "enhanced", startMs: number, endMs: number): Promise<Blob>;
  reviewUtterance(command: {
    utteranceId: string;
    action: "review" | "dismiss" | "apply";
    expectedTaskVersion?: number;
    expectedResultRevision?: number;
    patch?: Partial<Entities>;
    confirmedByUser?: boolean;
  }): Promise<void>;
  getTaskLog(taskId: string): Promise<unknown>;
  exportTaskLog(taskId: string, format: "json" | "txt"): Promise<Blob>;
  subscribe(listener: (e: EngineEvent) => void): () => void;
}
