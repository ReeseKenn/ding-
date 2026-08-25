# ding-timer 极简桌面计时器

一个 140×60 的极简桌面计时器小工具：半透明白色小窗口、无边框、始终置顶，从零开始计时，到达设定时长后闪烁提醒，双击即可重新计时。

## 功能

- 140×60 无边框、半透明、置顶小窗口
- 从 `00:00` 开始正向计时，显示 分:秒
- 到达设定时长后红色闪烁两次提醒，随后恢复样式继续计时
- **双击**窗口任意位置归零重新计时
- **按住拖动**可把窗口移到屏幕任意位置
- 时长可通过配置文件自定义

## 环境要求

- [Node.js](https://nodejs.org/)（>= 18，推荐使用 LTS）

## 安装与运行

```bash
# 安装依赖
npm install

# 启动应用
npm start
```

> 国内网络下载 Electron 二进制失败时，可先设置镜像再重试：
>
> ```powershell
> $env:ELECTRON_MIRROR='https://npmmirror.com/mirrors/electron/'
> node node_modules/electron/install.js
> ```

## 使用说明

| 操作 | 效果 |
| ---- | ---- |
| 双击窗口 | 归零并重新计时 |
| 按住拖动 | 移动窗口位置 |

## 配置时长

编辑 `config.json`，修改 `seconds` 字段即可（单位：秒），保存后重启应用生效：

```json
{
  "seconds": 1800
}
```

默认 1800 秒（30 分钟）。文件缺失或数值非法时自动回退为 30 分钟。

> 安装版/便携版运行时，配置文件会自动生成在 `%APPDATA%\DingTimer\config.json`。

## 打包为桌面应用

```bash
npm run build
```

产物在 `dist/` 目录：

- `DingTimer Setup 1.0.0.exe` — 安装程序
- `DingTimer 1.0.0.exe` — 免安装便携版

> 国内网络下载打包工具失败时，先设置镜像再构建：
>
> ```powershell
> $env:ELECTRON_BUILDER_CACHE='<项目路径>\.cache'
> $env:ELECTRON_MIRROR='https://npmmirror.com/mirrors/electron/'
> $env:ELECTRON_BUILDER_BINARIES_MIRROR='https://npmmirror.com/mirrors/electron-builder-binaries/'
> npm run build
> ```

## 项目结构

```
ding-timer/
├── main.js          # Electron 主进程：创建窗口、IPC、读取配置
├── preload.js       # 预加载脚本：向渲染进程暴露最小 API
├── index.html       # 界面与计时逻辑
├── config.json      # 时长配置（开发模式）
└── package.json
```

## 技术栈

- [Electron](https://www.electronjs.org/)
- 原生 HTML / CSS / JavaScript
