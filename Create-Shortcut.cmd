@echo off
setlocal
pushd "%~dp0" || exit /b 1
chcp 65001 >nul

set "EXTRA_ARGS="
:parse_args
if "%~1"=="" goto run
if /i "%~1"=="--remove" (
    set "EXTRA_ARGS=%EXTRA_ARGS% -Remove"
) else if /i "%~1"=="-Remove" (
    set "EXTRA_ARGS=%EXTRA_ARGS% -Remove"
) else if /i "%~1"=="--no-start-menu" (
    set "EXTRA_ARGS=%EXTRA_ARGS% -NoStartMenu"
) else if /i "%~1"=="-NoStartMenu" (
    set "EXTRA_ARGS=%EXTRA_ARGS% -NoStartMenu"
) else if /i "%~1"=="--silent" (
    set "EXTRA_ARGS=%EXTRA_ARGS% -Silent"
) else if /i "%~1"=="-Silent" (
    set "EXTRA_ARGS=%EXTRA_ARGS% -Silent"
)
shift
goto parse_args

:run
powershell.exe -NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "%~dp0Install-Shortcut.ps1"%EXTRA_ARGS%
if errorlevel 1 pause
popd
