export interface CodeExecutionRequest {
  language: string;
  code: string;
  input?: string;
}

export interface JobQueueItem {
  id: string;
  request: CodeExecutionRequest;
  clientId?: string; // SSE 클라이언트 ID (선택적)
  timestamp: string;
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

export interface DockerExecutionResult {
  success: boolean;
  output?: string;
  error?: string;
  executionTime: number;
  memoryUsage: number;
}
