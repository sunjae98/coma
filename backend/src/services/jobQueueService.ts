import { CodeExecutionResult, JobQueueItem } from "../types";
import { DockerService } from "./dockerService";
import { RedisService } from "./redisService";

export class JobQueueService {
  private isProcessing = false;
  private dockerService: DockerService;
  private redisService: RedisService;

  constructor() {
    this.dockerService = new DockerService();
    this.redisService = RedisService.getInstance();
  }

  async startProcessing(): Promise<void> {
    if (this.isProcessing) return;

    this.isProcessing = true;
    console.log("작업 큐 처리를 시작합니다...");

    while (this.isProcessing) {
      try {
        const job = await this.redisService.getNextJob();

        if (job) {
          await this.processJob(job);
        } else {
          // 작업이 없으면 잠시 대기
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      } catch (error) {
        console.error("작업 처리 중 오류 발생:", error);
        await new Promise((resolve) => setTimeout(resolve, 5000));
      }
    }
  }

  stopProcessing(): void {
    this.isProcessing = false;
    console.log("작업 큐 처리를 중지합니다...");
  }

  private async processJob(job: JobQueueItem): Promise<void> {
    try {
      console.log(`작업 ${job.id} 처리 시작: ${job.request.language}`);

      // 작업 상태를 실행 중으로 업데이트
      await this.redisService.updateJobStatus(job.id, "running");

      // Docker에서 코드 실행
      console.log(`Docker 실행 시작: ${job.request.language}`);
      const result = await this.dockerService.executeCode(
        job.request.language,
        job.request.code,
        job.request.input
      );
      console.log(`Docker 실행 결과:`, result);

      // 실행 결과 생성
      const executionResult: CodeExecutionResult = {
        id: job.id,
        status: result.success ? "completed" : "error",
        output: result.output,
        error: result.error,
        executionTime: result.executionTime,
        memoryUsage: result.memoryUsage,
        timestamp: new Date().toISOString(),
      };

      // 결과를 Redis에 저장
      console.log(`결과 저장 시작: ${job.id}`);
      await this.redisService.saveResult(job.id, executionResult);
      console.log(`결과 저장 완료: ${job.id}`);

      // SSE를 통해 결과 전송 (클라이언트 ID가 있는 경우)
      if (job.clientId) {
        try {
          const { sendSSEResult } = await import("../index");
          sendSSEResult(job.clientId, {
            type: "execution_complete",
            jobId: job.id,
            result: executionResult,
          });
          console.log(`SSE로 결과 전송 완료: ${job.clientId}`);
        } catch (sseError) {
          console.error("SSE 결과 전송 실패:", sseError);
        }
      }

      console.log(`작업 ${job.id} 처리 완료: ${executionResult.status}`);
    } catch (error) {
      console.error(`작업 ${job.id} 처리 실패:`, error);

      // 오류 결과 생성
      const errorResult: CodeExecutionResult = {
        id: job.id,
        status: "error",
        error: `작업 처리 중 오류 발생: ${error}`,
        timestamp: new Date().toISOString(),
      };

      await this.redisService.saveResult(job.id, errorResult);

      // SSE를 통해 오류 결과 전송
      if (job.clientId) {
        try {
          const { sendSSEResult } = await import("../index");
          sendSSEResult(job.clientId, {
            type: "execution_error",
            jobId: job.id,
            result: errorResult,
          });
        } catch (sseError) {
          console.error("SSE 오류 결과 전송 실패:", sseError);
        }
      }
    }
  }
}
