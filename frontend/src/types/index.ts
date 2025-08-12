export interface CodeExecutionRequest {
  language: string;
  code: string;
  input?: string;
  clientId?: string; // SSE 클라이언트 ID (선택적)
}

export interface CodeExecutionResult {
  id: string;
  status: "pending" | "running" | "completed" | "error";
  output?: string;
  error?: string;
  executionTime?: number;
  memoryUsage?: number;
  timestamp: string;
}

export interface Language {
  id: string;
  name: string;
  extension: string;
  icon: string;
}

export interface EditorState {
  code: string;
  language: string;
  isRunning: boolean;
  result?: CodeExecutionResult;
}
