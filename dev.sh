#!/bin/bash
ROOT="$(cd "$(dirname "$0")" && pwd)"

# 이미 실행 중이면 종료
lsof -ti :8000 | xargs kill -9 2>/dev/null
lsof -ti :3000 | xargs kill -9 2>/dev/null

cleanup() {
  echo ""
  echo "종료 중..."
  kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
  exit 0
}
trap cleanup INT TERM

echo "▶ 백엔드 시작 (port 8000)..."
cd "$ROOT"
source .venv/bin/activate
uvicorn app:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

echo "▶ 프론트엔드 시작 (port 3000)..."
cd "$ROOT/frontend"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "  백엔드:  http://127.0.0.1:8000"
echo "  프론트:  http://127.0.0.1:3000"
echo ""
echo "  종료: Ctrl+C"
echo ""

wait
