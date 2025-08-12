import { Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { JobQueueService } from "../services/jobQueueService";
import { RedisService } from "../services/redisService";

export class CompilerController {
  private jobQueueService: JobQueueService;
  private redisService: RedisService;

  constructor() {
    this.jobQueueService = new JobQueueService();
    this.redisService = RedisService.getInstance();
  }

  async executeCode(req: Request, res: Response): Promise<void> {
    try {
      const { language, code, input, clientId } = req.body;

      if (!language || !code) {
        res.status(400).json({ error: "언어와 코드는 필수입니다." });
        return;
      }

      // 고유 작업 ID 생성
      const jobId = uuidv4();

      // 작업을 큐에 추가
      const job = {
        id: jobId,
        request: { language, code, input },
        clientId, // SSE 클라이언트 ID
        timestamp: new Date().toISOString(),
      };

      await this.redisService.addToQueue(job);

      // 초기 상태를 Redis에 저장
      const initialResult = {
        id: jobId,
        status: "pending" as const,
        timestamp: new Date().toISOString(),
      };

      await this.redisService.saveResult(jobId, initialResult);

      console.log(`작업 ${jobId}가 큐에 추가되었습니다.`);

      // 작업 ID 반환
      res.json({ id: jobId, status: "pending" });
    } catch (error) {
      console.error("코드 실행 요청 오류:", error);
      res.status(500).json({ error: "코드 실행 요청 중 오류가 발생했습니다." });
    }
  }

  async getExecutionResult(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const result = await this.redisService.getResult(id);

      if (!result) {
        res.status(404).json({ error: "실행 결과를 찾을 수 없습니다." });
        return;
      }

      res.json(result);
    } catch (error) {
      console.error("실행 결과 조회 오류:", error);
      res.status(500).json({ error: "실행 결과 조회 중 오류가 발생했습니다." });
    }
  }
}
