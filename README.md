# 群星 · 暮星 | Codex Astra

Windows 版 Codex 的非官方深色主题。白龙执笔，星光缓慢闪烁，标题栏和对话区共用一片星空。

**[下载 Windows x64 便携包](https://github.com/qq13113013831-web/codex-astra/releases/latest/download/Codex-Astra-Windows.zip)** · [版本记录](https://github.com/qq13113013831-web/codex-astra/releases)

![暮星壁纸预览](preview.png)

## 第一次使用

1. 安装 Microsoft Store 版 Codex，登录并切到深色模式。从系统托盘完全退出 Codex。
2. 下载上方 ZIP，右键「全部解压」到可写文件夹，保留所有文件。
3. 双击 **Start.cmd**。以后也从这里启动，可以右键给它创建桌面快捷方式。

鼠标停在左下角官方额度图标上，可查看 5 小时和每周剩余额度、重置时间。显示取决于客户端语言、账号及接口可用性。移开即隐藏。

**恢复原版**　从托盘退出，再用官方图标打开。删除解压目录即可移除主题。不会自动修改快捷方式或开机启动项。

## 兼容性与排查

以 Windows x64 商店版 OpenAI.Codex 26.1212.4238.0 为适配基准。优先使用客户端或 CodexPrimaryRuntime 自带的 Node，无需 npm。两者都没有时请安装 [Node.js LTS](https://nodejs.org/)。仅支持当前目录结构下的 ChatGPT.exe。

没有背景时先检查深色模式和托盘进程，再查看同目录的「状态.log」。在解压目录运行 Start.cmd --check 可检查运行环境和资源加载。客户端更新可能导致动效退回静态背景或主题失效。请勿为此关闭系统安全保护。

## 工作原理与隐私

启动器通过本地私有调试管道向 Codex 的 app://-/ 页面加载 CSS、SVG 和 JavaScript，不改应用安装文件，不开放调试端口。脚本有访问页面内容的能力，请只运行可信来源的版本。悬停时通过客户端自带的 codex.exe app-server 查询 account/rateLimits/read，可能访问官方服务，查询间隔至少 30 秒。主题不向作者发送数据。日志仅用于本地诊断，分享前请检查隐私。

## 修改与打包

scene.js 控制星光与图层，暮星.css 控制布局和动画，energy.js 和 reset.cjs 负责额度卡片。安装 Python 3.10+ 与 Node.js 后运行 python build.py，输出 Codex-Astra-Windows.zip。仓库预览图不进入便携包。

采用 MIT 许可证。第三方标志和商标归各自权利人所有，许可不授予商标权。本项目与 OpenAI 无隶属关系。
