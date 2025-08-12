# 온라인 컴파일러 서비스

웹 브라우저에서 바로 코드를 작성하고 컴파일, 실행할 수 있는 온라인 컴파일러 서비스입니다.

## 🚀 주요 기능

- **다양한 언어 지원**: Python, Java, C++, JavaScript
- **실시간 코드 실행**: Docker 컨테이너 기반 안전한 실행 환경
- **비동기 처리**: Redis 기반 작업 큐로 안정적인 실행
- **현대적인 UI**: React + TypeScript + Tailwind CSS

## 🏗️ 아키텍처

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Docker        │
│   (React)       │◄──►│   (Express)     │◄──►│   Runners       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │      Redis      │
                       │   (Job Queue)   │
                       └─────────────────┘
```

## 🛠️ 기술 스택

### Frontend

- React 18 + TypeScript
- Vite (빌드 도구)
- CodeMirror 6 (코드 에디터)
- Tailwind CSS (스타일링)
- shadcn/ui (UI 컴포넌트 라이브러리)
- Axios (HTTP 클라이언트)

### Backend

- Node.js + Express
- TypeScript
- Redis (작업 큐 및 세션)
- Docker (코드 실행 환경)
- CORS (교차 출처 리소스 공유)

### Infrastructure

- Docker Compose
- Redis 7
- 언어별 실행 컨테이너

## 📦 설치 및 실행

### 1. 저장소 클론

```bash
git clone <repository-url>
cd coma
```

### 2. 의존성 설치

```bash
# 루트 의존성 설치
npm install

# 프론트엔드 의존성 설치
cd frontend && npm install

# 백엔드 의존성 설치
cd ../backend && npm install
```

### 3. 환경 변수 설정

```bash
# 백엔드 환경 변수 설정
cp env.example .env
# .env 파일을 편집하여 필요한 설정을 수정
```

### 4. Docker 환경 구축

```bash
# Docker 컨테이너 빌드 및 실행
npm run docker:up

# 또는 개별 실행
docker-compose up -d
```

### 5. 개발 서버 실행

```bash
# 프론트엔드와 백엔드 동시 실행
npm run dev

# 또는 개별 실행
npm run dev:frontend  # 포트 3000
npm run dev:backend   # 포트 8000
```

## 🌐 접속

- **프론트엔드**: http://localhost:3000
- **백엔드 API**: http://localhost:8000
- **헬스 체크**: http://localhost:8000/health

## 📁 프로젝트 구조

```
coma/
├── frontend/                 # React 프론트엔드
│   ├── src/
│   │   ├── components/      # React 컴포넌트
│   │   │   ├── ui/         # UI 컴포넌트 (shadcn/ui)
│   │   │   ├── CodeEditor.tsx
│   │   │   ├── ExecutionResult.tsx
│   │   │   └── LanguageSelector.tsx
│   │   ├── hooks/          # 커스텀 훅
│   │   ├── types/          # TypeScript 타입
│   │   └── utils/          # 유틸리티 함수
│   ├── package.json
│   └── vite.config.ts
├── backend/                  # Express 백엔드
│   ├── src/
│   │   ├── controllers/     # API 컨트롤러
│   │   ├── services/        # 비즈니스 로직
│   │   ├── middleware/      # 미들웨어
│   │   └── types/          # TypeScript 타입
│   ├── package.json
│   └── tsconfig.json
├── runners/                  # Docker 실행 환경
│   ├── python/             # Python 러너
│   ├── java/               # Java 러너
│   ├── cpp/                # C++ 러너
│   └── js/                 # JavaScript 러너
├── docker-compose.yml       # Docker Compose 설정
└── package.json             # 루트 패키지 설정 (워크스페이스)
```

## 🔧 환경 변수

### Backend

```bash
PORT=8000                    # 서버 포트
NODE_ENV=development         # 실행 환경
REDIS_URL=redis://localhost:6379  # Redis 연결 URL
REDIS_HOST=localhost        # Redis 호스트
REDIS_PORT=6379            # Redis 포트
DOCKER_SOCKET_PATH=/var/run/docker.sock  # Docker 소켓 경로
```

### Frontend

```bash
VITE_API_BASE_URL=http://localhost:8000  # API 기본 URL
```

## 🚀 배포

### 프로덕션 빌드

```bash
# 프론트엔드 빌드
cd frontend && npm run build

# 백엔드 빌드
cd ../backend && npm run build
```

### Docker 배포

```bash
# 프로덕션 이미지 빌드
docker-compose build

# 프로덕션 환경 실행
docker-compose up -d
```

## 🧪 테스트

```bash
# 백엔드 테스트
cd backend && npm test

# 프론트엔드 린트
cd frontend && npm run lint
```

## 📝 API 문서

### 코드 실행

```http
POST /api/execute
Content-Type: application/json

{
  "language": "python",
  "code": "print('Hello, World!')",
  "input": ""
}
```

## 🔧 사용 가능한 스크립트

```bash
# 개발 환경
npm run dev              # 프론트엔드와 백엔드 동시 실행
npm run dev:frontend     # 프론트엔드만 실행
npm run dev:backend      # 백엔드만 실행

# 빌드
npm run build            # 모든 워크스페이스 빌드
npm run start            # 백엔드 프로덕션 실행

# Docker
npm run docker:build     # Docker 이미지 빌드
npm run docker:up        # Docker 컨테이너 실행
npm run docker:down      # Docker 컨테이너 중지
```
