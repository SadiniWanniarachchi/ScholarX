@echo off
rem Shares the site with a temporary public link. The link works while both windows stay open.
cd /d "%~dp0"
echo Building the site...
call npm run build
if errorlevel 1 (
  echo The build failed. See the message above.
  pause
  exit /b 1
)
start "ScholarX site" /min cmd /c "npm run preview -- --port 4199 --strictPort"
timeout /t 5 >nul
echo.
echo Copy the link below that ends with .trycloudflare.com and send it.
echo To stop sharing, close this window and the minimised "ScholarX site" window.
echo.
call npx --yes cloudflared tunnel --url http://localhost:4199 --http-host-header localhost:4199
pause
