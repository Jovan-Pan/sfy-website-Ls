#!/bin/bash
cd /home/z/my-project/next-service-dist
export PORT=3000
export HOSTNAME=0.0.0.0
node server.js &
SERVER_PID=$!
echo "Server started with PID $SERVER_PID"
# Keep this script running forever
wait $SERVER_PID
