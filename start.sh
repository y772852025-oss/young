#!/bin/bash

set -e

echo "========================================="
echo "  Young GYM 后台系统部署启动脚本"
echo "========================================="

APP_DIR=$(cd "$(dirname "$0")" && pwd)
cd "$APP_DIR"

if [ ! -d "node_modules" ]; then
    echo "安装依赖..."
    npm install
fi

echo "构建后端..."
npm run build:backend

echo "启动服务..."
npm run dev:backend
