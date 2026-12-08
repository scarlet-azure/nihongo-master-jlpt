#!/usr/bin/env bash
set -e

echo "=== Pulling latest NihongoMaster from GitHub ==="
git pull origin main

echo "=== Building services sequentially (low-RAM safe for 2GB VPS) ==="
docker compose build backend
docker compose build frontend

echo "=== Restarting containers (CloudPanel ports 8180/8181) ==="
docker compose up -d --remove-orphans postgres backend frontend

echo "=== Cleaning unused Docker images ==="
docker image prune -f

echo "=== Deploy selesai! Status & memori container: ==="
docker compose ps
docker stats --no-stream
