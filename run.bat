@echo off
echo =========================================
echo Starting SmartStock AI Platform...
echo =========================================

:: Start the FastAPI Backend
echo [1/2] Starting Python FastAPI Backend...
start "SmartStock AI Backend" cmd /k "cd backend && pip install -r requirements.txt && python -m uvicorn main:app --reload --port 8000"

:: Start the Vite React Frontend
echo [2/2] Starting React Frontend...
start "SmartStock AI Frontend" cmd /k "cd frontend && npm install && npm run dev"

echo -----------------------------------------
echo All services started in separate windows!
echo Backend API : http://localhost:8000
echo Frontend App: http://localhost:5173
echo =========================================
echo You can now close this window, the servers will continue running in their own windows.
pause
