@echo off
setlocal
pushd "%~dp0" || exit /b 1
chcp 65001 >nul
set "ASTRA_CHECK=%~1"
powershell.exe -NoLogo -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; $pkg=Get-AppxPackage -Name OpenAI.Codex | Select-Object -First 1; if(!$pkg){throw 'Install Codex from Microsoft Store first.'}; $exe=Join-Path $pkg.InstallLocation 'app\ChatGPT.exe'; if(!(Test-Path -LiteralPath $exe)){throw 'Unsupported Codex layout.'}; $node=Join-Path $pkg.InstallLocation 'app\resources\cua_node\bin\node.exe'; if(!(Test-Path -LiteralPath $node)){ $node=Get-AppxPackage OpenAI.CodexPrimaryRuntime* | Sort-Object Version -Descending | ForEach-Object {Join-Path $_.InstallLocation 'dependencies\node\bin\node.exe'} | Where-Object {Test-Path -LiteralPath $_} | Select-Object -First 1 }; if(!$node){$node=(Get-Command node.exe -ErrorAction SilentlyContinue).Source}; if(!$node){throw 'Install Node.js LTS from nodejs.org'}; if($env:ASTRA_CHECK -eq '--check'){ & $node loader.cjs $exe --check; exit $LASTEXITCODE }; if(Get-Process ChatGPT -ErrorAction SilentlyContinue | Where-Object {$_.Path -eq $exe}){throw 'Quit Codex from the system tray first.'}; $child=Start-Process -FilePath $node -WorkingDirectory (Get-Location).Path -ArgumentList ('loader.cjs '+[char]34+$exe+[char]34) -WindowStyle Hidden -PassThru; if($child.WaitForExit(1800)){throw 'Launch failed. Check the log and fully quit Codex first.'}"
if errorlevel 1 pause
popd
