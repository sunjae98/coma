import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Play, RotateCcw } from "lucide-react";
import { useState } from "react";
import { CodeEditor } from "./components/CodeEditor";
import { ExecutionResult } from "./components/ExecutionResult";
import { LanguageSelector } from "./components/LanguageSelector";
import { useCodeExecution } from "./hooks/useCodeExecution";

const defaultCode = {
  python: `print("Hello, World!")
print("온라인 컴파일러에 오신 것을 환영합니다!")`,
  java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
        System.out.println("온라인 컴파일러에 오신 것을 환영합니다!");
    }
}`,
  cpp: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    cout << "온라인 컴파일러에 오신 것을 환영합니다!" << endl;
    return 0;
}`,
  javascript: `console.log("Hello, World!");
console.log("온라인 컴파일러에 오신 것을 환영합니다!");`,
};

function App() {
  const [selectedLanguage, setSelectedLanguage] = useState("python");
  const [code, setCode] = useState(defaultCode.python);
  const { execute, reset, isRunning, result, error } = useCodeExecution();

  const handleLanguageChange = (language: string) => {
    setSelectedLanguage(language);
    setCode(
      defaultCode[language as keyof typeof defaultCode] || defaultCode.python
    );
    reset();
  };

  const handleRunCode = () => {
    execute({
      language: selectedLanguage,
      code,
    });
  };

  const handleReset = () => {
    setCode(
      defaultCode[selectedLanguage as keyof typeof defaultCode] ||
        defaultCode.python
    );
    reset();
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            온라인 컴파일러
          </h1>
          <p className="text-muted-foreground">
            웹 브라우저에서 바로 코드를 작성하고 실행해보세요
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 왼쪽: 코드 에디터 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>코드 에디터</span>
                <LanguageSelector
                  selectedLanguage={selectedLanguage}
                  onLanguageChange={handleLanguageChange}
                />
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <CodeEditor
                value={code}
                onChange={setCode}
                language={selectedLanguage}
              />

              <div className="flex space-x-3">
                <Button
                  onClick={handleRunCode}
                  disabled={isRunning}
                  className="flex-1"
                >
                  <Play className="h-4 w-4 mr-2" />
                  실행
                </Button>

                <Button
                  onClick={handleReset}
                  disabled={isRunning}
                  variant="outline"
                  className="flex-1"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  초기화
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 오른쪽: 실행 결과 */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>실행 결과</CardTitle>
              </CardHeader>
              <CardContent>
                <ExecutionResult
                  result={result}
                  isRunning={isRunning}
                  error={error}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
