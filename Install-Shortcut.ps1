param(
    [switch]$Remove,
    [switch]$NoStartMenu,
    [switch]$Silent,
    [string]$OutDir
)

$ErrorActionPreference = 'Stop'
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$shortcutName = 'Codex · 暮星.lnk'

function Show-Notice {
    param(
        [string]$Message,
        [string]$Icon = 'Information'
    )
    if ($Silent) {
        Write-Output $Message
        return
    }
    Add-Type -AssemblyName System.Windows.Forms
    $mbIcon = [System.Windows.Forms.MessageBoxIcon]::$Icon
    [void][System.Windows.Forms.MessageBox]::Show(
        $Message,
        'Codex · 暮星 快捷方式',
        [System.Windows.Forms.MessageBoxButtons]::OK,
        $mbIcon
    )
}

function Get-TargetDirs {
    if ($OutDir) {
        if (-not (Test-Path -LiteralPath $OutDir)) {
            New-Item -ItemType Directory -Path $OutDir -Force | Out-Null
        }
        return @((Resolve-Path -LiteralPath $OutDir).Path)
    }
    $dirs = @([Environment]::GetFolderPath('Desktop'))
    if (-not $NoStartMenu) {
        $startPrograms = Join-Path ([Environment]::GetFolderPath('StartMenu')) 'Programs'
        if (Test-Path -LiteralPath $startPrograms) {
            $dirs += $startPrograms
        }
    }
    return $dirs
}

try {
    $targetDirs = Get-TargetDirs

    if ($Remove) {
        $removed = @()
        foreach ($dir in $targetDirs) {
            $lnk = Join-Path $dir $shortcutName
            if (Test-Path -LiteralPath $lnk) {
                Remove-Item -LiteralPath $lnk -Force
                $removed += $lnk
            }
        }
        if ($removed.Count -gt 0) {
            Show-Notice ("已移除快捷方式：`n" + ($removed -join "`n"))
        } else {
            Show-Notice '未找到已创建的「Codex · 暮星」快捷方式，无需清理。'
        }
        exit 0
    }

    $vbsPath = Join-Path $scriptDir 'Launch-Astra.vbs'
    $icoPath = Join-Path $scriptDir 'codex-astra.ico'
    if (-not (Test-Path -LiteralPath $vbsPath)) {
        throw "未找到静默启动脚本：$vbsPath"
    }
    if (-not (Test-Path -LiteralPath $icoPath)) {
        throw "未找到快捷方式图标：$icoPath"
    }

    $wscript = Join-Path $env:SystemRoot 'System32\wscript.exe'
    $shell = New-Object -ComObject WScript.Shell
    $created = @()

    foreach ($dir in $targetDirs) {
        $lnk = Join-Path $dir $shortcutName
        $sc = $shell.CreateShortcut($lnk)
        $sc.TargetPath = $wscript
        $sc.Arguments = '//B //NoLogo "' + $vbsPath + '"'
        $sc.WorkingDirectory = $scriptDir
        $sc.IconLocation = $icoPath + ',0'
        $sc.Description = '启动带暮星皮肤的 Codex（无黑框静默智能入口）'
        $sc.Save()
        $created += $lnk
    }

    Show-Notice ("已创建一键启动快捷方式：`n" + ($created -join "`n") + "`n`n以后直接双击桌面或开始菜单中的「Codex · 暮星」即可无黑框启动并注入皮肤；如需卸载，运行 Create-Shortcut.cmd --remove。")
    exit 0
} catch {
    Show-Notice ("快捷方式操作失败：$($_.Exception.Message)") -Icon 'Error'
    exit 1
}
