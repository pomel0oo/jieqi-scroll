@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动《时序雅韵 · 二十四节气 AI 交互数字画卷》本地预览服务...
start "" http://localhost:8765
python -m http.server 8765
