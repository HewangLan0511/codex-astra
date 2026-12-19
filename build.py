from pathlib import Path
import subprocess
import xml.etree.ElementTree as ET
import zipfile

root = Path(__file__).resolve().parent
scripts = ['loader.cjs', 'reset.cjs', 'scene.js', 'energy.js']
assets = ['静态保底.svg','静夜.svg','月坠.svg','提灯.svg','执笔.svg','细边.svg']
for name in scripts:
    subprocess.run(['node', '--check', name], cwd=root, check=True)
for name in assets:
    ET.parse(root / name)
target = root / 'Codex-Astra-Windows.zip'
with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as out:
    for name in scripts + assets + [
        '暮星.css',
        'Start.cmd',
        'Launch-Astra.ps1',
        'Launch-Astra.vbs',
        'Install-Shortcut.ps1',
        'Create-Shortcut.cmd',
        'codex-astra.ico',
        'README.md',
        'LICENSE',
    ]:
        out.write(root / name, name)
with zipfile.ZipFile(target) as archive:
    assert archive.testzip() is None
print(target.stat().st_size)
