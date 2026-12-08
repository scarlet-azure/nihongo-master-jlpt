#!/usr/bin/env bash
set -e

echo "=== Pulling latest NihongoMaster from GitHub ==="
git pull origin main

echo "=== Rebuilding & restarting Docker containers (CloudPanel ports 8180/8181) ==="
docker compose up -d --build --remove-orphans postgres redis backend frontend

echo "=== Cleaning unused Docker images ==="
docker image prune -f

echo "=== Deploy selesai! Status container: ==="
docker compose ps
