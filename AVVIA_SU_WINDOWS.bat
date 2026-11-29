@echo off
chcp 65001 >nul
cd /d "%~dp0"
where py >nul 2>&1
if %errorlevel% equ 0 (
    py -3 server.py
) else (
    where python >nul 2>&1
    if %errorlevel% equ 0 (
        python server.py
    ) else (
        echo Python 3 non risulta installato.
        echo Installa Python da python.org, poi riapri questo file.
    )
)
echo.
echo Se il programma non e' partito, copia il messaggio di errore.
pause
