import Docker from "dockerode";
import { DockerExecutionResult } from "../types";

export class DockerService {
  private docker: Docker;

  constructor() {
    this.docker = new Docker({
      socketPath: "/var/run/docker.sock",
    });
  }

  async executeCode(
    language: string,
    code: string,
    input?: string
  ): Promise<DockerExecutionResult> {
    const containerName = this.getContainerName(language);
    const startTime = Date.now();

    try {
      console.log(`컨테이너 ${containerName}에서 코드 실행 시작`);

      // 컨테이너에서 코드 실행
      const container = this.docker.getContainer(containerName);
      console.log(`컨테이너 상태 확인: ${containerName}`);

      // 코드를 파일로 저장하고 실행
      const execCommand = this.getExecutionCommand(language, code);
      console.log(`실행 명령:`, execCommand);

      // docker exec 명령어를 직접 사용
      const result = await this.executeWithDockerExec(
        containerName,
        execCommand,
        input
      );
      console.log(`수집된 결과:`, result);

      const executionTime = Date.now() - startTime;

      return {
        success: result.exitCode === 0,
        output: result.stdout,
        error: result.stderr,
        executionTime,
        memoryUsage: 0, // Docker 컨테이너에서 메모리 사용량 측정은 복잡함
      };
    } catch (error) {
      console.error("Docker execution error:", error);
      return {
        success: false,
        error: `Docker 실행 오류: ${error}`,
        executionTime: Date.now() - startTime,
        memoryUsage: 0,
      };
    }
  }

  private getContainerName(language: string): string {
    switch (language) {
      case "python":
        return "python-runner";
      case "java":
        return "java-runner";
      case "cpp":
        return "cpp-runner";
      case "javascript":
        return "js-runner";
      default:
        throw new Error(`지원하지 않는 언어: ${language}`);
    }
  }

  private getExecutionCommand(language: string, code: string): string[] {
    switch (language) {
      case "python":
        // Python 코드를 파일로 저장하고 실행, 출력을 직접 stdout으로
        return [
          "sh",
          "-c",
          `echo '${code}' > /tmp/code.py && python /tmp/code.py`,
        ];
      case "java":
        // Java는 코드를 파일로 저장하고 컴파일 후 실행
        return [
          "sh",
          "-c",
          `echo '${code}' > Main.java && javac Main.java && java Main`,
        ];
      case "cpp":
        return [
          "sh",
          "-c",
          `echo '${code}' > main.cpp && g++ -o main main.cpp && ./main`,
        ];
      case "javascript":
        return [
          "sh",
          "-c",
          `echo '${code}' > /tmp/code.js && node /tmp/code.js`,
        ];
      default:
        throw new Error(`지원하지 않는 언어: ${language}`);
    }
  }

  private async executeWithDockerExec(
    containerName: string,
    command: string[],
    input?: string
  ): Promise<{ stdout: string; stderr: string; exitCode: number }> {
    return new Promise(async (resolve) => {
      try {
        console.log("docker exec 명령어로 실행 시작");

        // docker exec 명령어 구성
        const dockerCommand = [
          "docker",
          "exec",
          "-i", // stdin 연결
          containerName,
          ...command,
        ];

        console.log("실행할 명령어:", dockerCommand.join(" "));

        // child_process를 사용하여 docker exec 실행
        const { spawn } = require("child_process");
        const process = spawn(dockerCommand[0], dockerCommand.slice(1), {
          stdio: ["pipe", "pipe", "pipe"],
        });

        let stdout = "";
        let stderr = "";

        // 입력 데이터 전송
        if (input) {
          process.stdin.write(input);
        }
        process.stdin.end();

        // stdout 수집
        process.stdout.on("data", (chunk: Buffer) => {
          const output = chunk.toString();
          console.log("stdout 데이터 수신:", output);
          stdout += output;
        });

        // stderr 수집
        process.stderr.on("data", (chunk: Buffer) => {
          const output = chunk.toString();
          console.log("stderr 데이터 수신:", output);
          stderr += output;
        });

        // 프로세스 종료 처리
        process.on("close", (code: number) => {
          console.log("프로세스 종료, exit code:", code);
          console.log("최종 stdout:", stdout);
          console.log("최종 stderr:", stderr);

          resolve({
            stdout: stdout.trim(),
            stderr: stderr.trim(),
            exitCode: code || 0,
          });
        });

        // 오류 처리
        process.on("error", (error: any) => {
          console.error("프로세스 오류:", error);
          resolve({
            stdout: stdout.trim(),
            stderr: stderr.trim() + `프로세스 오류: ${error}`,
            exitCode: 1,
          });
        });

        // 타임아웃 설정 (10초)
        setTimeout(() => {
          console.log("프로세스 타임아웃, 강제 종료");
          process.kill();
          resolve({
            stdout: stdout.trim() || "실행 완료",
            stderr: stderr.trim() + " (타임아웃)",
            exitCode: 1,
          });
        }, 10000);
      } catch (error) {
        console.error("docker exec 실행 오류:", error);
        resolve({
          stdout: "",
          stderr: `docker exec 실행 오류: ${error}`,
          exitCode: 1,
        });
      }
    });
  }
}
