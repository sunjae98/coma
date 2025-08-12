import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Clock, Loader2, Play, XCircle } from "lucide-react";
import React from "react";
import { CodeExecutionResult } from "../types";

interface ExecutionResultProps {
  result: CodeExecutionResult | null;
  isRunning: boolean;
  error: string | null;
}

export const ExecutionResult: React.FC<ExecutionResultProps> = ({
  result,
  isRunning,
  error,
}) => {
  if (isRunning) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>코드를 실행하고 있습니다...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-destructive">
        <CardContent className="pt-6">
          <div className="flex items-center space-x-2 text-destructive">
            <XCircle className="h-4 w-4" />
            <span>오류: {error}</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!result) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-2 text-muted-foreground">
            <Play className="h-4 w-4" />
            <span>코드를 실행해보세요</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStatusIcon = () => {
    switch (result.status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "error":
        return <XCircle className="h-4 w-4 text-red-600" />;
      case "running":
        return <Loader2 className="h-4 w-4 animate-spin text-blue-600" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-600" />;
    }
  };

  const getStatusText = () => {
    switch (result.status) {
      case "completed":
        return "실행 완료";
      case "error":
        return "실행 오류";
      case "running":
        return "실행 중";
      default:
        return "대기 중";
    }
  };

  const getStatusVariant = () => {
    switch (result.status) {
      case "completed":
        return "default";
      case "error":
        return "destructive";
      case "running":
        return "secondary";
      default:
        return "outline";
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getStatusIcon()}
            <CardTitle className="text-base">{getStatusText()}</CardTitle>
          </div>
          {result.executionTime && (
            <Badge variant="outline" className="text-xs">
              {result.executionTime}ms
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {result.output && (
          <div>
            <h4 className="font-medium mb-2 text-sm">출력:</h4>
            <pre className="bg-muted p-3 rounded text-sm overflow-x-auto font-mono">
              {result.output}
            </pre>
          </div>
        )}

        {result.error && (
          <div>
            <h4 className="font-medium mb-2 text-sm text-destructive">오류:</h4>
            <pre className="bg-destructive/10 p-3 rounded text-sm text-destructive overflow-x-auto font-mono">
              {result.error}
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
