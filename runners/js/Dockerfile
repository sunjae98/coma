FROM node:18-alpine

# 시스템 패키지 업데이트
RUN apk update && apk upgrade

# 작업 디렉토리 설정
WORKDIR /app

# 보안을 위한 비root 사용자 생성
RUN adduser -D -u 1001 nodeuser && chown -R nodeuser:nodeuser /app
USER nodeuser

# 실행 명령
CMD ["tail", "-f", "/dev/null"] 