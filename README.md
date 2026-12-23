<div align="center">

# 互动皮影《借伞》 · Shadow Puppetry Web Demo

[![Play Live](https://img.shields.io/badge/▶%20Play%20Live-GitHub%20Pages-e11d48?style=for-the-badge)](https://yuanquanlink.github.io/shadow-puppet-borrow-umbrella/)
[![Stars](https://img.shields.io/github/stars/yuanquanlink/shadow-puppet-borrow-umbrella?style=for-the-badge&color=f59e0b)](https://github.com/yuanquanlink/shadow-puppet-borrow-umbrella/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge)](LICENSE)

| 撑伞 Hold | 等待 Wait | 行走 Walk | 移动端 Mobile |
| :---: | :---: | :---: | :---: |
| ![hold](preview-hold.png) | ![wait](preview-wait.png) | ![walk](preview-walk.png) | ![mobile](preview-mobile.png) |

</div>

> A browser-playable traditional Chinese shadow puppetry interactive experience (*Borrowing an Umbrella*) — exploring cultural heritage through lightweight web storytelling.

## Local Preview

```bash
python -m http.server 8080
```

Open `http://localhost:8080/demo.html` or `http://localhost:8080/`.

## Docs & Tests

- [PRD.md](PRD.md) · [PRODUCT-DESIGN.md](PRODUCT-DESIGN.md) · [DEVELOPMENT.md](DEVELOPMENT.md) · [交付说明.md](交付说明.md)
- `test_demo.py` — Automated demo test script

## 开发历程

《借伞》是合作项目，这里记录的是接戏程序和识别程序的开发过程：

- 2026-12-07：V0 按钮小样，完成影偶接伞、撑伞离场的状态机和交接接口。
- 2026-12-14：MVP 设计评审稿、滑杆演示，以及桌面摄像头识别版（色标识别、机位校准、合成视频回归测试）。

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
