param(
    [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Add-Type -AssemblyName System.Windows.Forms

function Ensure-AstraWin32 {
    if (-not ('AstraWin32' -as [type])) {
        $cs = 'using System; using System.Text; using System.Runtime.InteropServices; public static class AstraWin32 { [DllImport("user32.dll")] public static extern bool ShowWindowAsync(IntPtr hWnd, int nCmdShow); [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr hWnd); [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd); [DllImport("kernel32.dll", SetLastError=true)] public static extern IntPtr OpenProcess(uint access, bool inherit, int pid); [DllImport("kernel32.dll", SetLastError=true)] public static extern bool CloseHandle(IntPtr h); [DllImport("kernel32.dll", CharSet=CharSet.Unicode)] public static extern int GetPackageFullName(IntPtr hProcess, ref uint len, StringBuilder name); public static string QueryPackage(int pid) { IntPtr h = OpenProcess(0x1000, false, pid); if (h == IntPtr.Zero) return "OPEN_ERR:" + Marshal.GetLastWin32Error(); try { uint len = 256; var sb = new StringBuilder(256); int rc = GetPackageFullName(h, ref len, sb); return rc == 0 ? "OK:" + sb.ToString() : "ERR:" + rc; } finally { CloseHandle(h); } } }'
        Add-Type -TypeDefinition $cs
    }
}

function Show-AstraDialog {
    param(
        [string]$Message,
        [string]$Title = 'Codex · 暮星',
        [System.Windows.Forms.MessageBoxButtons]$Buttons = [System.Windows.Forms.MessageBoxButtons]::OK,
        [System.Windows.Forms.MessageBoxIcon]$Icon = [System.Windows.Forms.MessageBoxIcon]::Information
    )
    return [System.Windows.Forms.MessageBox]::Show($Message, $Title, $Buttons, $Icon)
}

function Focus-WindowHandle {
    param([IntPtr]$Hwnd)
    if ($Hwnd -eq [IntPtr]::Zero) { return $false }
    Ensure-AstraWin32
    if ([AstraWin32]::IsIconic($Hwnd)) {
        [void][AstraWin32]::ShowWindowAsync($Hwnd, 9) # SW_RESTORE
    } else {
        [void][AstraWin32]::ShowWindowAsync($Hwnd, 5) # SW_SHOW
    }
    return [AstraWin32]::SetForegroundWindow($Hwnd)
}

function Resolve-CodexAlias {
    param([string]$PackageFamilyName)
    $localApp = $env:LOCALAPPDATA
    if (-not $localApp) { return $null }
    $candidates = @()
    if ($PackageFamilyName) {
        $candidates += (Join-Path (Join-Path (Join-Path $localApp 'Microsoft\WindowsApps') $PackageFamilyName) 'chatgpt-desktop.exe')
    }
    $candidates += (Join-Path (Join-Path $localApp 'Microsoft\WindowsApps') 'chatgpt-desktop.exe')
    foreach ($c in $candidates) {
        if (Test-Path -LiteralPath $c) { return $c }
    }
    return $null
}

$createdNew = $false
$mutex = New-Object System.Threading.Mutex($true, 'Local\CodexAstraLauncherLock', [ref]$createdNew)
if (-not $createdNew) {
    exit 0
}

try {
    $pkg = Get-AppxPackage -Name OpenAI.Codex | Select-Object -First 1
    if (-not $pkg) {
        if ($DryRun) { Write-Output 'ERROR:NO_APPX'; exit 1 }
        [void](Show-AstraDialog -Message '未检测到 Microsoft Store 版 Codex，请先安装后再启动。' -Icon Error)
        exit 1
    }

    $exe = Join-Path $pkg.InstallLocation 'app\ChatGPT.exe'
    if (-not (Test-Path -LiteralPath $exe)) {
        if ($DryRun) { Write-Output 'ERROR:NO_EXE'; exit 1 }
        [void](Show-AstraDialog -Message "未找到 Codex 主程序：`n$exe" -Icon Error)
        exit 1
    }

    $aliasExe = Resolve-CodexAlias -PackageFamilyName $pkg.PackageFamilyName

    $node = Join-Path $pkg.InstallLocation 'app\resources\cua_node\bin\node.exe'
    if (-not (Test-Path -LiteralPath $node)) {
        $node = Get-AppxPackage OpenAI.CodexPrimaryRuntime* |
            Sort-Object Version -Descending |
            ForEach-Object { Join-Path $_.InstallLocation 'dependencies\node\bin\node.exe' } |
            Where-Object { Test-Path -LiteralPath $_ } |
            Select-Object -First 1
    }
    if (-not $node) {
        $cmd = Get-Command node.exe -ErrorAction SilentlyContinue
        if ($cmd) { $node = $cmd.Source }
    }
    if (-not $node) {
        if ($DryRun) { Write-Output 'ERROR:NO_NODE'; exit 1 }
        [void](Show-AstraDialog -Message '未找到 Node.js 运行时，请先安装 Node.js LTS 或更新 Codex。' -Icon Error)
        exit 1
    }

    $loader = Join-Path $scriptDir 'loader.cjs'
    if (-not (Test-Path -LiteralPath $loader)) {
        if ($DryRun) { Write-Output 'ERROR:NO_LOADER'; exit 1 }
        [void](Show-AstraDialog -Message "未找到皮肤加载器：`n$loader" -Icon Error)
        exit 1
    }

    # Inspect running Codex processes & check Windows Package Identity
    $codexProcs = @(Get-CimInstance Win32_Process -Filter "Name='ChatGPT.exe'" -ErrorAction SilentlyContinue |
        Where-Object { $_.ExecutablePath -like '*OpenAI.Codex*' })
    $mainProcs = @($codexProcs | Where-Object { ($_.CommandLine -as [string]) -notmatch '--type=' })
    $astraMain = $mainProcs | Where-Object { ($_.CommandLine -as [string]) -match '--remote-debugging-pipe' } | Select-Object -First 1

    $pkgIdentity = 'NONE'
    $hasPkgIdentity = $false
    if ($astraMain) {
        Ensure-AstraWin32
        $pkgIdentity = [AstraWin32]::QueryPackage([int]$astraMain.ProcessId)
        $hasPkgIdentity = $pkgIdentity.StartsWith('OK:')
    } elseif ($mainProcs.Count -gt 0) {
        Ensure-AstraWin32
        $pkgIdentity = [AstraWin32]::QueryPackage([int]$mainProcs[0].ProcessId)
        $hasPkgIdentity = $pkgIdentity.StartsWith('OK:')
    }

    if ($DryRun) {
        $mode = if ($astraMain -and $hasPkgIdentity) {
            "ASTRA_RUNNING_PACKAGED(pid=$($astraMain.ProcessId))"
        } elseif ($astraMain) {
            "ASTRA_RUNNING_NO_PACKAGE(pid=$($astraMain.ProcessId))"
        } elseif ($codexProcs.Count -gt 0) {
            "VANILLA_RUNNING(count=$($codexProcs.Count))"
        } else {
            'NOT_RUNNING'
        }
        Write-Output "DRYRUN_OK | mode=$mode | pkgIdentity=$pkgIdentity | alias=$(if($aliasExe){$aliasExe}else{'NONE'}) | exe=$exe | node=$node"
        exit 0
    }

    if ($astraMain -and $hasPkgIdentity) {
        # Already running with Astra skin AND valid Windows Package Identity: restore & focus existing window
        $hwnd = [IntPtr]::Zero
        try {
            $gp = Get-Process -Id $astraMain.ProcessId -ErrorAction SilentlyContinue
            if ($gp) { $hwnd = $gp.MainWindowHandle }
        } catch {}
        if ($hwnd -ne [IntPtr]::Zero) {
            [void](Focus-WindowHandle -Hwnd $hwnd)
        } else {
            # Minimized to system tray: invoke AppExecutionAlias to trigger Electron second-instance show cleanly
            $wakeExe = if ($aliasExe) { $aliasExe } else { $exe }
            Start-Process -FilePath $wakeExe -WorkingDirectory (Split-Path -Parent $exe) | Out-Null
        }
        exit 0
    }

    if ($codexProcs.Count -gt 0) {
        $promptMsg = if ($astraMain) {
            "检测到当前运行的暮星 Codex 缺少 Windows 程序包身份（会导致 Skydive 报 15700 错误）。`n`n是否结束当前旧进程，并以「保留程序包身份」模式重新启动暮星？"
        } else {
            "检测到原版 Codex 正在运行（可能驻留在系统托盘）。`n`n是否结束当前原版进程，并以「暮星皮肤（保留程序包身份）」重新启动？"
        }
        $ans = Show-AstraDialog -Message $promptMsg -Buttons YesNo -Icon Question
        if ($ans -ne [System.Windows.Forms.DialogResult]::Yes) {
            exit 0
        }

        # Graceful close first, then clean terminate remaining Codex processes
        foreach ($mp in $mainProcs) {
            try {
                $gp = Get-Process -Id $mp.ProcessId -ErrorAction SilentlyContinue
                if ($gp) { [void]$gp.CloseMainWindow() }
            } catch {}
        }
        Start-Sleep -Milliseconds 1200

        $deadline = (Get-Date).AddSeconds(5)
        while ((Get-Date) -lt $deadline) {
            $left = @(Get-CimInstance Win32_Process -Filter "Name='ChatGPT.exe'" -ErrorAction SilentlyContinue |
                Where-Object { $_.ExecutablePath -like '*OpenAI.Codex*' })
            if ($left.Count -eq 0) { break }
            foreach ($p in $left) {
                try { Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue } catch {}
            }
            Start-Sleep -Milliseconds 300
        }
        $stillLeft = @(Get-CimInstance Win32_Process -Filter "Name='ChatGPT.exe'" -ErrorAction SilentlyContinue |
            Where-Object { $_.ExecutablePath -like '*OpenAI.Codex*' })
        if ($stillLeft.Count -gt 0) {
            [void](Show-AstraDialog -Message '未能完全关闭旧版 Codex 进程，请右键系统托盘手动退出后再试。' -Icon Warning)
            exit 1
        }
    }

    # Launch loader.cjs hidden (loader.cjs automatically spawns via AppExecutionAlias to preserve Package Identity)
    $argStr = 'loader.cjs "' + $exe + '"'
    $child = Start-Process -FilePath $node -WorkingDirectory $scriptDir -ArgumentList $argStr -WindowStyle Hidden -PassThru
    if ($child.WaitForExit(1800)) {
        [void](Show-AstraDialog -Message "暮星启动器异常退出（退出码：$($child.ExitCode)）。`n请查看目录中的「状态.log」排查原因。" -Icon Error)
        exit 1
    }
    exit 0
} catch {
    if ($DryRun) {
        Write-Output "DRYRUN_ERR | $($_.Exception.Message)"
        exit 1
    }
    [void](Show-AstraDialog -Message "启动失败：$($_.Exception.Message)" -Icon Error)
    exit 1
} finally {
    if ($mutex) {
        try { $mutex.ReleaseMutex() } catch {}
        $mutex.Dispose()
    }
}
