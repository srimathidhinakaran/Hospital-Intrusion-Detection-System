@echo off
title Hospital IDS - System Launcher
echo ========================================================
echo       HOSPITAL INTRUSION DETECTION SYSTEM (IDPS)        
echo ========================================================
echo.
echo Starting all system components...
echo.

echo [1/4] Starting Flask ML Model Server (Port 10000)...
start "Flask ML Server" cmd /k "cd ml-model && python app.py"

echo [2/4] Starting Node.js Backend Server (Port 5000)...
start "Node.js Backend" cmd /k "cd backend-node && node server.js"

echo [3/4] Starting Real-time Network Sniffer...
start "Network Packet Sniffer" cmd /k "cd ml-model && python packet_sniffer.py"

echo [4/4] Starting React Frontend Application (Port 3000)...
start "React Frontend" cmd /k "cd frontend-react && npm start"

echo.
echo ========================================================
echo All components have been started in separate windows!
echo Please wait a few seconds for the React app to compile and open.
echo You can access the application at: http://localhost:3000
echo ========================================================
echo.
pause
