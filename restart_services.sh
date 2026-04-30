#!/bin/bash

# Kill all previous processes
pkill -9 -f node || true
pkill -9 -f vite || true
pkill -9 -f lt || true
sleep 2

# Kill by port
kill -9 $(lsof -t -i:3000) 2>/dev/null || true
kill -9 $(lsof -t -i:5173) 2>/dev/null || true
sleep 2

# Start Backend
cd /home/team/shared/stayfund/backend
nohup npx ts-node src/index.ts < /dev/null > backend.log 2>&1 &

# Start Frontend
cd /home/team/shared/stayfund/frontend
nohup npx vite --host --port 5173 < /dev/null > frontend.log 2>&1 &

echo "Waiting for services to start..."
sleep 20

# Verify
echo "Backend Status:"
curl -I http://localhost:3000/api/projects || echo "Backend Down"
echo "Frontend Status:"
curl -I http://localhost:5173 || echo "Frontend Down"

# Start Tunnel
cd ~
nohup npx --yes localtunnel --port 5173 < /dev/null > ~/tunnel.log 2>&1 &
sleep 5
echo "Tunnel URL:"
cat ~/tunnel.log
