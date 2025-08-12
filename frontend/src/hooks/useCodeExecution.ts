import { useCallback, useEffect, useRef, useState } from "react";
import { CodeExecutionRequest, CodeExecutionResult } from "../types";
import { executeCode } from "../utils/api";

export const useCodeExecution = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<CodeExecutionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);
  const clientIdRef = useRef<string>(
    `client-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  );

  // SSE 연결 설정
  useEffect(() => {
    const clientId = clientIdRef.current;
    const eventSource = new EventSource(
      `http://localhost:8000/api/events/${clientId}`
    );

    eventSource.onopen = () => {
      console.log("SSE 연결됨");
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log("SSE 메시지 수신:", data);

        if (
          data.type === "execution_complete" ||
          data.type === "execution_error"
        ) {
          setResult(data.result);
          setIsRunning(false);
        }
      } catch (err) {
        console.error("SSE 메시지 파싱 오류:", err);
      }
    };

    eventSource.onerror = (error) => {
      console.error("SSE 연결 오류:", error);
    };

    eventSourceRef.current = eventSource;

    // 컴포넌트 언마운트 시 연결 해제
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  const execute = useCallback(async (request: CodeExecutionRequest) => {
    try {
      setIsRunning(true);
      setError(null);
      setResult(null);

      // 클라이언트 ID를 포함하여 코드 실행 요청
      const response = await executeCode({
        ...request,
        clientId: clientIdRef.current,
      });

      console.log("코드 실행 요청 완료:", response);

      // SSE를 통해 결과를 실시간으로 받음
      // 별도의 폴링 불필요
    } catch (err) {
      console.error("코드 실행 오류:", err);
      setError("코드 실행 중 오류가 발생했습니다.");
      setIsRunning(false);
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setIsRunning(false);
  }, []);

  return {
    execute,
    reset,
    isRunning,
    result,
    error,
  };
};
