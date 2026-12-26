# 群星 · 暮星 | Codex Astra

Windows 版 Codex 的非官方深色主题。白龙执笔，星光缓慢闪烁，标题栏、对话区、停靠左栏与右侧分栏共用一片烟熏曜石黑 × 冷月银毛玻璃星空。

**[下载 Windows x64 便携包](https://github.com/qq13113013831-web/codex-astra/releases/latest/download/Codex-Astra-Windows.zip)** · [版本记录](https://github.com/qq13113013831-web/codex-astra/releases)

![暮星壁纸预览](preview.png)

## 主要特性（v9.7.1）

- **零篡改 CDP 注入 + 保留程序包身份**：优先通过 `chatgpt-desktop.exe` AppExecutionAlias 启动，保持 Microsoft Store 版 Codex 的 Windows Package Identity（兼容 Skydive 等需包身份的功能），不修改任何安装目录文件。
- **全场景星空与毛玻璃贯通**：覆盖对话页、新聊天分屏（含顶部工具条）、Dot 页面、停靠左栏、右侧分栏及顶部标签页栏（`+ 新标签页`）；统一修复新聊天 / Dot / ChatGPT / Codex 全场景输入框圆角与拼接态，切页零黑条闪烁与挂件跳动。
- **设置界面 30 子页 & 二级功能页纯星夜重塑**：插件、技能、资料空间、代码审查、更多以及设置面板 5 大分类全部 30 个子页自动挂载与左栏像素对齐的纯星夜天穹 + 轻盈居中暗曜石浮垫卡片与吸顶真毛玻璃顶栏，清爽不挡字且长页保持 120fps 丝滑滚动。
- **居中模态框、全局搜索面板 & 抗升级浮层全覆盖**：彻底修复打开权限确认框、Ultra 确认框或全局搜索命令面板（`Ctrl+K`）时背景星空闪黑消失的问题；全站居中模态框、模型选择器、`+` / `@` / `/` 弹出菜单与插件浮层统一采用 `::before` 承载的五层烟熏曜石真毛玻璃 + 5px 冷月银细滚动条，抗客户端 CSS Hash 升级漂移并内置三腿回退。
- **极速滚动与低能耗引擎**：8 张高精矢量素材由 Node 侧按需送达、烘焙为 HiDPI GPU WebP 位图后立即 GC 释放，注入样式表由 `12 MB` 压缩至约 `113 KB + 5 KB` 并关闭常驻 `DOM/CSS` Inspector；清零主聊天区 `:has()` 与通配符扫描，隔离长对话滚屏 DOM 噪音，并在滚动与窗口失焦时局部暂停装饰动效。
- **右上角 `✦ 暮星` 一键开关（真零残留）**：左键切换原版时直接移除皮肤样式表（仅留 `5 KB` 切换按钮）并断开全树监听，随时切回原版零性能包袱；右键或 `Shift+左键` 支持静夜模式。
- **额度悬浮卡片**：鼠标停在左下角官方额度图标上，可查看 5 小时和每周剩余额度与重置时间（移开即隐藏）。

## 第一次使用

1. 安装 Microsoft Store 版 Codex，登录并切到深色模式。
2. 下载便携包并右键「全部解压」到可写文件夹，保留所有文件。
3. **创建一键启动图标（推荐）**：双击 **Create-Shortcut.cmd**，自动在桌面和开始菜单生成带自定义图标（`codex-astra.ico`）的 **「Codex · 暮星」** 快捷方式；以后直接双击该图标即可无黑框静默启动并注入皮肤（自动检测已有进程并提示切换，也可右键固定到任务栏）。
4. 如不想创建快捷方式，可直接双击 **Launch-Astra.vbs**，或退出系统托盘中的 Codex 后双击 **Start.cmd**。

**恢复原版 / 卸载快捷方式**　点击右上角 `✦ 暮星` 开关可即时切回原版外观；或从托盘退出 Codex 后直接用官方图标打开。运行 `Create-Shortcut.cmd --remove` 可一键清理桌面与开始菜单快捷方式，删除解压目录即可完全移除主题。不会自动修改开机启动项。

## 兼容性与排查

以 Windows x64 商店版 `OpenAI.Codex 26.1215.4371.0`（兼容 `26.1212.*`）为适配基准。优先使用客户端或 `CodexPrimaryRuntime` 自带的 Node，无需 npm；两者都没有时请安装 [Node.js LTS](https://nodejs.org/)。仅支持当前目录结构下的 `ChatGPT.exe`。

没有背景时先检查深色模式和托盘进程，再查看同目录的「状态.log」。在解压目录运行 `Start.cmd --check`（或 `powershell -File Launch-Astra.ps1 -DryRun`）可检查运行环境、包身份与资源加载。客户端更新可能导致动效退回静态背景或主题失效，请勿为此关闭系统安全保护。

## 工作原理与隐私

启动器通过本地私有调试管道向 Codex 的 `app://-/` 页面加载 CSS、SVG 和 JavaScript，不改应用安装文件，不开放调试端口。脚本有访问页面内容的能力，请只运行可信来源的版本。悬停时通过客户端自带的 `codex.exe app-server` 查询 `account/rateLimits/read`，可能访问官方服务，查询间隔至少 30 秒。主题不向作者发送数据。日志仅用于本地诊断，分享前请检查隐私。

## 修改与打包

`scene.js` 控制星光、图层与分栏同步，`暮星.css` 控制布局、毛玻璃和动画，`loader.cjs` 负责包身份启动与无损矢量切分，`energy.js` 和 `reset.cjs` 负责额度卡片，`Launch-Astra.ps1` / `Launch-Astra.vbs` 提供静默启动封装，`Create-Shortcut.cmd` / `Install-Shortcut.ps1` 用于一键生成或移除带 `codex-astra.ico` 的桌面与开始菜单快捷方式。安装 Python 3.10+ 与 Node.js 后运行 `python build.py`，输出 `Codex-Astra-Windows.zip`。仓库预览图不进入便携包。

采用 MIT 许可证。第三方标志和商标归各自权利人所有，许可不授予商标权。本项目与 OpenAI 无隶属关系。
