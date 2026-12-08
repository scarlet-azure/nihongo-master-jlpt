#!/usr/bin/env bash
set -e

echo "=== Pulling latest NihongoMaster from GitHub ==="
git pull origin main

echo "=== Rebuilding & restarting Docker containers ==="
docker compose up -d --build --remove-orphans

echo "=== Cleaning unused Docker images ==="
docker image prune -f

echo "=== Deploy selesai! Cek status: ==="
docker compose ps
