FROM python:3.11-slim

# 시스템 패키지 업데이트 및 필요한 도구 설치
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# 작업 디렉토리 설정
WORKDIR /app

# Python 패키지 설치
RUN pip install --no-cache-dir \
    numpy \
    pandas \
    matplotlib \
    requests

# 보안을 위한 비root 사용자 생성
RUN useradd -m -u 1002 pythonuser && chown -R pythonuser:pythonuser /app
USER pythonuser

# 실행 명령
CMD ["tail", "-f", "/dev/null"] 