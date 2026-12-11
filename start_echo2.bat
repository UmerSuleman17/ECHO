@echo off
setlocal

echo ===================================================
echo     ECHO 2.0 - Full-Stack Desktop Web Launcher
echo ===================================================

where g++ >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    set GXX=g++
) else if exist "%USERPROFILE%\w64devkit\w64devkit\bin\g++.exe" (
    set GXX="%USERPROFILE%\w64devkit\w64devkit\bin\g++.exe"
) else (
    set GXX=
)

if not exist build mkdir build

if not exist build\echo_api.exe (
    if "%GXX%"=="" (
        echo [ERROR] build\echo_api.exe not found and g++ compiler not detected.
        exit /b 1
    )
    echo [1/3] Building C++17 Crow API Server...
    %GXX% -std=c++17 -O2 -Wall -Wextra -Ithird_party/crow -Ithird_party/asio -Isrc src/api/api_server.cpp src/utils.cpp src/ui.cpp src/profile.cpp src/scenario.cpp src/decision.cpp src/analysis.cpp src/fileio.cpp src/simulation.cpp -o build\echo_api.exe -lws2_32 -lmswsock
    if %ERRORLEVEL% NEQ 0 exit /b %ERRORLEVEL%
) else (
    echo [1/3] Using existing build\echo_api.exe
)

echo [2/3] Starting C++17 Crow REST API on http://127.0.0.1:18080 ...
start "ECHO 2.0 C++17 API Server" cmd /c "build\echo_api.exe"

timeout /t 2 /nobreak >nul

echo [3/3] Starting React + MUI Frontend on http://localhost:5173 ...
start "ECHO 2.0 Frontend" cmd /c "cd frontend && npm run dev"

timeout /t 3 /nobreak >nul
start "" http://localhost:5173
echo.
echo ECHO 2.0 is running! Close the server windows when finished.
