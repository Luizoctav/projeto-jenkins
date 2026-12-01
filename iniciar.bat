@echo off
cd /d "%~dp0"
if not exist .env powershell -NoProfile -Command "$p=[guid]::NewGuid().ToString('N'); @(('JENKINS_ADMIN_PASSWORD='+$p),'JENKINS_PORT=19090','APP_PORT=19091','DOCKER_GID=0') | Set-Content -Encoding ASCII .env"
docker compose up -d --build
if errorlevel 1 pause
