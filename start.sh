#!/bin/bash
# Start Docker containers and optionally open browser 

echo "Starting Docker containers..."
docker compose up -d

echo "Waiting for services to be ready..."
sleep 5

echo "Opening browser at http://localhost:4200/ ..."
if command -v xdg-open >/dev/null 2>&1; then
  xdg-open "http://localhost:4200/" >/dev/null 2>&1
elif command -v open >/dev/null 2>&1; then
  open "http://localhost:4200/" >/dev/null 2>&1
elif command -v cmd.exe >/dev/null 2>&1; then
  cmd.exe /c start "" "http://localhost:4200/" >/dev/null 2>&1
else
  echo "Unable to detect browser opener. Open manually: http://localhost:4200/"
fi
