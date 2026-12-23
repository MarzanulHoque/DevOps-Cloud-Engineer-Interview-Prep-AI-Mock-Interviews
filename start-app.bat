@echo off
setlocal EnableExtensions
title DevOps ^& Cloud Interview Prep Server
cd /d "%~dp0"

set "PORT=8000"
set "URL=http://127.0.0.1:%PORT%"

if not exist "app\index.html" goto :missing_app

python --version >nul 2>&1
if not errorlevel 1 goto :use_python

py --version >nul 2>&1
if not errorlevel 1 goto :use_py

node --version >nul 2>&1
if not errorlevel 1 goto :use_node

echo Neither Python nor Node.js was found in PATH.
echo Install Python 3 or Node.js, then run this file again.
pause
exit /b 1

:use_python
echo Starting DevOps ^& Cloud Interview Prep at %URL% (Python)...
echo Press Ctrl+C or close this window to stop the server.
echo.
start "" "%URL%"
python -m http.server %PORT% --bind 127.0.0.1 --directory app
goto :end

:use_py
echo Starting DevOps ^& Cloud Interview Prep at %URL% (Python Launcher)...
echo Press Ctrl+C or close this window to stop the server.
echo.
start "" "%URL%"
py -m http.server %PORT% --bind 127.0.0.1 --directory app
goto :end

:use_node
echo Starting DevOps ^& Cloud Interview Prep at %URL% (Node.js)...
echo Press Ctrl+C or close this window to stop the server.
echo.
start "" "%URL%"
node -e "const http=require('http'),fs=require('fs'),path=require('path');const root=path.resolve('app');const port=Number(process.env.PORT)||8000;const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon','.mp3':'audio/mpeg'};http.createServer((req,res)=>{const clean=decodeURIComponent(req.url.split('?')[0]);const rel=clean==='/'?'index.html':clean.replace(/^\/+/,'');const file=path.resolve(root,rel);if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(403);return res.end('Forbidden');}if(!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);return res.end('Not found');}res.writeHead(200,{'Content-Type':mime[path.extname(file).toLowerCase()]||'application/octet-stream','Cache-Control':'no-cache'});fs.createReadStream(file).pipe(res);}).listen(port,'127.0.0.1',()=>console.log('Serving app/ at http://127.0.0.1:'+port));"
goto :end

:missing_app
echo Could not find "app\index.html" next to this script.
pause
exit /b 1

:end
endlocal
