# 群星 · 暮星 | Codex Astra

Windows 版 Codex 的非官方深色主题。白龙执笔，星光缓慢闪烁，标题栏和对话区共用一片星空。

**[下载 Windows x64 便携包](https://github.com/qq13113013831-web/codex-astra/releases/latest/download/Codex-Astra-Windows.zip)** · [版本记录](https://github.com/qq13113013831-web/codex-astra/releases)

![暮星壁纸预览](preview.png)

## 渲染与流畅度优化

- **静态/动态分层 + 视口锁定星空**：内存无损将矢量素材切分为固定星夜天穹（`@sky-pure.svg`）与独立可动挂件层，窗口缩放或开合分栏时背景星轨静止不位移，仅挂件随版面自然避让与渐隐，标题栏通过 `translate3d` 像素对齐。
- **HiDPI WebP GPU 位图缓存 + 零回流热路径**：异步将重矢量 SVG 烘焙为 HiDPI WebP 位图并随 DPR 自动更新，静星合并为单画布，拖拽与分栏动画期间采用严格读后写热路径并自动暂停装饰动画。
- **多页面覆盖与包身份兼容**：支持对话页、新聊天空态页（含分屏顶条）与 Dot 页面；优先经 `chatgpt-desktop.exe` AppExecutionAlias 启动以保留 Windows Package Identity（兼容 Skydive 等依赖程序包身份的功能）。

## 第一次使用

1. 安装 Microsoft Store 版 Codex，登录并切到深色模式。从系统托盘完全退出 Codex。
2. 下载上方 ZIP，右键「全部解压」到可写文件夹，保留所有文件。
3. 双击 **Start.cmd**。以后也从这里启动，可以右键给它创建桌面快捷方式。

鼠标停在左下角官方额度图标上，可查看 5 小时和每周剩余额度、重置时间。显示取决于客户端语言、账号及接口可用性。移开即隐藏。

**恢复原版**　从托盘退出，再用官方图标打开。删除解压目录即可移除主题。不会自动修改快捷方式或开机启动项。

## 兼容性与排查

以 Windows x64 商店版 `OpenAI.Codex 26.1215.4371.0`（兼容 `26.1212.*`）为适配基准。优先使用客户端或 `CodexPrimaryRuntime` 自带的 Node，无需 npm。两者都没有时请安装 [Node.js LTS](https://nodejs.org/)。仅支持当前目录结构下的 `ChatGPT.exe`。

没有背景时先检查深色模式和托盘进程，再查看同目录的「状态.log」。在解压目录运行 `Start.cmd --check` 可检查运行环境和资源加载。客户端更新可能导致动效退回静态背景或主题失效。请勿为此关闭系统安全保护。

## 工作原理与隐私

启动器通过本地私有调试管道向 Codex 的 `app://-/` 页面加载 CSS、SVG 和 JavaScript，不改应用安装文件，不开放调试端口。脚本有访问页面内容的能力，请只运行可信来源的版本。悬停时通过客户端自带的 `codex.exe app-server` 查询 `account/rateLimits/read`，可能访问官方服务，查询间隔至少 30 秒。主题不向作者发送数据。日志仅用于本地诊断，分享前请检查隐私。

## 修改与打包

`scene.js` 控制星光、位图缓存与分层布局同步，`暮星.css` 控制样式和动画，`loader.cjs` 负责包身份启动与无损矢量切分，`energy.js` 和 `reset.cjs` 负责额度卡片。安装 Python 3.10+ 与 Node.js 后运行 `python build.py`，输出 `Codex-Astra-Windows.zip`。仓库预览图不进入便携包。

采用 MIT 许可证。第三方标志和商标归各自权利人所有，许可不授予商标权。本项目与 OpenAI 无隶属关系。
