FROM openjdk:17-jdk-slim

# 시스템 패키지 업데이트
RUN apt-get update && apt-get install -y \
    && rm -rf /var/lib/apt/lists/*

# 작업 디렉토리 설정
WORKDIR /app

# 보안을 위한 비root 사용자 생성
RUN useradd -m -u 1003 javauser && chown -R javauser:javauser /app
USER javauser

# 실행 명령
CMD ["tail", "-f", "/dev/null"] 