#!/bin/bash
cd /home/z/my-project

# Start Next.js production server
npx next start -p 3000 &
NEXT_PID=$!
echo "Next.js PID: $NEXT_PID"

# Wait for it to be ready
for i in $(seq 1 30); do
  if curl -s -o /dev/null http://127.0.0.1:3000/ 2>/dev/null; then
    echo "Next.js ready!"
    break
  fi
  sleep 1
done

# Start Caddy
caddy run --config Caddyfile &
CADDY_PID=$!
echo "Caddy PID: $CADDY_PID"

# Keep script alive
wait
