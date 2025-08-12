import axios from "axios";
import { CodeExecutionRequest, CodeExecutionResult } from "../types";

const API_BASE_URL = "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const executeCode = async (
  request: CodeExecutionRequest
): Promise<{ id: string; status: string }> => {
  const response = await api.post("/execute", request);
  return response.data;
};

export const getExecutionResult = async (
  id: string
): Promise<CodeExecutionResult> => {
  const response = await api.get(`/result/${id}`);
  return response.data;
};

export const getSupportedLanguages = async (): Promise<string[]> => {
  const response = await api.get("/languages");
  return response.data;
};
