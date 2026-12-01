@echo off
cd /d "%~dp0"
if not exist .env powershell -NoProfile -Command "$p=[guid]::NewGuid().ToString('N'); Set-Content -Encoding ASCII .env ('JENKINS_ADMIN_PASSWORD='+$p)"
docker compose up -d --build
if errorlevel 1 pause
