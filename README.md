<div align="center">

# 互动皮影《借伞》 · Shadow Puppetry Web Demo (V2)

[![Play Live](https://img.shields.io/badge/▶%20Play%20Live-GitHub%20Pages-e11d48?style=for-the-badge)](https://yuanquanlink.github.io/shadow-puppet-borrow-umbrella/)
[![Stars](https://img.shields.io/github/stars/yuanquanlink/shadow-puppet-borrow-umbrella?style=for-the-badge&color=f59e0b)](https://github.com/yuanquanlink/shadow-puppet-borrow-umbrella/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge)](LICENSE)

| 纸伞特写 Close-up | 递伞分支 Umbrella | 指路分支 Lantern Guide | 移动端 Mobile |
| :---: | :---: | :---: | :---: |
| ![纸伞特写](docs/history-assets/2026-12-26-v2-closeup-hold.png) | ![递伞分支](docs/history-assets/2026-12-26-v2-demo-hold-umbrella.png) | ![指路分支](docs/history-assets/2026-12-26-v2-demo-walk-guide.png) | ![移动端](docs/history-assets/2026-12-26-v2-mobile.png) |

</div>

> 受衡山影子戏「搭桥戏」启发的桌面互动作品：用一根贴有单色色标的纸杆，在真实桌面上推入「递伞区」或「指路区」，决定戏里的影偶是**接伞撑伞走入雨幕**，还是**拱手提灯循你所指赴桥**。全程纯本地运行，零外部依赖、零上传。

## 在线体验（GitHub Pages）

- 按钮小样（默认入口，含 2 秒超时离场）：[`index.html`](https://yuanquanlink.github.io/shadow-puppet-borrow-umbrella/)
- 滑杆模拟版（双分支 + 停留金线进度条）：[`demo.html`](https://yuanquanlink.github.io/shadow-puppet-borrow-umbrella/demo.html)
- 真机摄像头双分支主入口（HTTPS 支持本地摄像头取景、4 步校准向导、验收导出）：[`tabletop.html`](https://yuanquanlink.github.io/shadow-puppet-borrow-umbrella/tabletop.html)
- A4 横向可打印桌面指引（双分支 / 单区经典版）：[`guide.html`](https://yuanquanlink.github.io/shadow-puppet-borrow-umbrella/guide.html)

所有互动页面均支持顶部切换 **「舞台全景 / 纸伞特写」**（内置本地离线 `assets/*.webp` 宋韵泼墨山水画卷与油纸伞特写，可向右拖动伞柄递伞）。

## V2 核心亮点

- **双分支剧情**：在单线「借伞」基础上新增「指路」分支，含石灯、远桥、路标、拱手致谢、提灯赴桥动画与双分支落幕尾声卡片（一键换试另一分支）。
- **古墨宣纸画卷 UI**：离线宋韵泼墨山水 WebP、5 阶段实时状态机色带、底边停留进度金线与百分比读数、朱印/青印、暗房校准台与全屏展览模式。
- **纯本地 Web Audio 音效**（`audio.js`）：柔和雨声底噪、古筝五声音阶、洞箫清音、撑伞风声、木鱼拱手与渐远脚步声，支持开关持久化。
- **桌面视觉识别与去噪**（`tracker.js` / `calibration.js`）：3×3 形态学开运算去噪、EMA 质心防抖平滑、单色标双分区迟滞、归位锁、`v1 → v2` 参数自动迁移、结构化现场验收记录与 **CSV / JSON** 导出。

## 快捷键

- `V`：切换舞台全景 / 纸伞特写
- `M`：开关本地 Web Audio 雨声与皮影音效
- `F` / `Esc`：进入 / 退出全屏展览模式
- `Space`：重来当前轮次

## 本地预览

1. Windows 安装 Python 3 后双击 [`启动借伞.cmd`](启动借伞.cmd)，或手动启动本地静态服务：

```bash
python -m http.server 8000
```

2. 打开 `http://127.0.0.1:8000/tabletop.html`（摄像头需通过 `localhost` / `127.0.0.1` 或 HTTPS 打开）、`demo.html` 或 `index.html`。

## 自动化测试

依赖 Python Playwright 和 Chromium 或 Microsoft Edge：

```bash
python -B test_demo.py
```

测试自动启动临时回环服务并生成带噪点的合成摄像头视频流，覆盖双分支滑杆与触控、按钮超时、3×3 去噪、防误触、归位锁、V1→V2 参数迁移、校准向导、验收记录导出、纸伞特写拖拽、落幕尾声、快捷键、展览模式、移动端布局和打印指引。

## 文档与历史版本

- V2 文档：[产品实现说明（V2）](docs/产品实现说明.md) · [现场使用说明](使用说明.md)
- 早期基线文档：[PRD.md](PRD.md) · [PRODUCT-DESIGN.md](PRODUCT-DESIGN.md) · [DEVELOPMENT.md](DEVELOPMENT.md) · [交付说明.md](交付说明.md)

## 开发历程

《借伞》是合作项目，这里记录的是接戏程序和识别程序的开发过程：

- 2026-12-07：V0 按钮小样，完成影偶接伞、撑伞离场的状态机和交接接口。
- 2026-12-14：MVP 设计评审稿、滑杆演示，以及桌面摄像头识别版（色标识别、机位校准、合成视频回归测试）。
- 2026-12-26：升级并发布 V2（`v2.0.0`），引入双分支「指路」、古墨泼墨山水画风与离线 WebP 资源、纸伞特写拖拽、Web Audio 音效、3×3 开运算去噪、展览模式、验收记录导出及全套合成摄像头回归测试。

- [开发历程](docs/development-history.md)

**设计文档**

- [产品设计整理](docs/design/product-design.md)
- [识别与状态机设计](docs/design/recognition-and-state-machine.md)

**验证记录**

- [验收与测试记录摘要](docs/verification/verification-summary.md)

**有意思的小部分**

- [提前收杆的处理](docs/parts/early-withdraw.md)
- [三种输入方式与现场降级](docs/parts/fallback-modes.md)
- [三区迟滞与「看不见不等于收杆」](docs/parts/three-zone-hysteresis.md)
