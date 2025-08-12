import { createClient, RedisClientType } from "redis";
import { CodeExecutionResult, JobQueueItem } from "../types";

export class RedisService {
  private static instance: RedisService;
  private client: RedisClientType;
  private isConnected = false;

  private constructor() {
    this.client = createClient({
      url: process.env.REDIS_URL || "redis://localhost:6379",
    });

    this.client.on("error", (err) => {
      console.error("Redis Client Error:", err);
      this.isConnected = false;
    });

    this.client.on("connect", () => {
      console.log("Redis Client Connected");
      this.isConnected = true;
    });
  }

  public static getInstance(): RedisService {
    if (!RedisService.instance) {
      RedisService.instance = new RedisService();
    }
    return RedisService.instance;
  }

  async connect(): Promise<void> {
    if (!this.isConnected) {
      await this.client.connect();
    }
  }

  async disconnect(): Promise<void> {
    if (this.isConnected) {
      await this.client.disconnect();
    }
  }

  async addToQueue(job: JobQueueItem): Promise<void> {
    await this.connect();
    await this.client.lPush("job_queue", JSON.stringify(job));
  }

  async getNextJob(): Promise<JobQueueItem | null> {
    await this.connect();
    const jobData = await this.client.rPop("job_queue");
    return jobData ? JSON.parse(jobData) : null;
  }

  async saveResult(id: string, result: CodeExecutionResult): Promise<void> {
    await this.connect();
    await this.client.setEx(`result:${id}`, 3600, JSON.stringify(result)); // 1시간 만료
  }

  async getResult(id: string): Promise<CodeExecutionResult | null> {
    await this.connect();
    const resultData = await this.client.get(`result:${id}`);
    return resultData ? JSON.parse(resultData) : null;
  }

  async updateJobStatus(id: string, status: string): Promise<void> {
    await this.connect();
    await this.client.setEx(`job_status:${id}`, 3600, status);
  }
}
