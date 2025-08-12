import cors from "cors";
import express from "express";
import { CompilerController } from "./controllers/compilerController";
import { DockerService } from "./services/dockerService";
import { JobQueueService } from "./services/jobQueueService";

const app = express();
const port = process.env.PORT || 8000;

// 미들웨어
app.use(cors());
app.use(express.json());

// 컨트롤러 및 서비스 인스턴스 생성
const compilerController = new CompilerController();
const jobQueueService = new JobQueueService();
const dockerService = new DockerService();

// 작업 큐 처리 시작
jobQueueService.startProcessing().catch(console.error);

// SSE 연결을 위한 클라이언트 저장소
const sseClients = new Map<string, express.Response>();

// SSE 연결 엔드포인트
app.get("/api/events/:clientId", (req, res) => {
  const clientId = req.params.clientId;

  // SSE 헤더 설정
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Cache-Control",
  });

  // 클라이언트 연결 유지
  res.write("data: connected\n\n");

  // 클라이언트 저장
  sseClients.set(clientId, res);

  console.log(`SSE 클라이언트 연결: ${clientId}`);

  // 클라이언트 연결 해제 시 정리
  req.on("close", () => {
    sseClients.delete(clientId);
    console.log(`SSE 클라이언트 연결 해제: ${clientId}`);
  });
});

// 코드 실행 API (작업 큐 방식)
app.post("/api/execute", (req, res) =>
  compilerController.executeCode(req, res)
);

app.get("/api/result/:id", (req, res) =>
  compilerController.getExecutionResult(req, res)
);

// 헬스 체크
app.get("/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// API 문서
app.get("/api", (req, res) => {
  res.json({
    message: "온라인 컴파일러 API",
    endpoints: {
      "POST /api/execute": "코드 실행",
      "GET /api/result/:id": "실행 결과 조회",
      "GET /api/events/:clientId": "SSE 연결 (실시간 결과 수신)",
      "GET /health": "헬스 체크",
    },
  });
});

// 에러 핸들러
app.use(
  (
    err: Error,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error("서버 오류:", err);
    res.status(500).json({ error: "내부 서버 오류가 발생했습니다." });
  }
);

// SSE를 통해 결과 전송하는 함수 (다른 곳에서 사용)
export const sendSSEResult = (clientId: string, data: any) => {
  const client = sseClients.get(clientId);
  if (client) {
    client.write(`data: ${JSON.stringify(data)}\n\n`);
  }
};

app.listen(port, () => {
  console.log(`🚀 온라인 컴파일러 서버가 포트 ${port}에서 실행 중입니다.`);
  console.log(`📝 API 문서: http://localhost:${port}/api`);
  console.log(`🏥 헬스 체크: http://localhost:${port}/health`);
});
