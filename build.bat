@echo off
setlocal

echo ===================================================
echo     ECHO - C++ Simulation Build Script
echo ===================================================

:: Detect g++ in PATH or standard installation directories
where g++ >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    set GXX=g++
) else if exist "%USERPROFILE%\w64devkit\w64devkit\bin\g++.exe" (
    set GXX="%USERPROFILE%\w64devkit\w64devkit\bin\g++.exe"
) else if exist "C:\w64devkit\bin\g++.exe" (
    set GXX="C:\w64devkit\bin\g++.exe"
) else if exist "C:\MinGW\bin\g++.exe" (
    set GXX="C:\MinGW\bin\g++.exe"
) else (
    echo [ERROR] g++ compiler not found.
    exit /b 1
)

if not exist build mkdir build

echo [1/2] Compiling C++ source files using %GXX%...
%GXX% -std=c++17 -Wall -Wextra -O2 src\*.cpp -o build\echo.exe

if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Compilation failed!
    exit /b %ERRORLEVEL%
)

echo [2/2] Build successful! Output: build\echo.exe
echo.
echo Launching ECHO...
build\echo.exe
