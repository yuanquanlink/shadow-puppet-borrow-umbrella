# 《借伞》开发与交接

原生 HTML、CSS、JavaScript。`index.html` 是舞台和操作区，`refined.css` 是当前视觉表现，`stage.js` 管理接戏，`main.js` 绑定按钮，`stage.mjs` 提供模块接口。其他成员后续可交付摄像头模块、测试记录及素材。

## 接口

从 `stage.mjs` 导入 `handleAction({ type, at })` 与 `resetScene()`。`type` 为 `OFFER` 或 `WITHDRAW`，`at` 使用当前页面 `performance.now()`，识别确认后立即发送。按钮使用相同接口。重置时，联调方同时重置识别状态，先重新看见框外才允许下一轮。

状态为 WAIT → TAKE → HOLD → WALK → END。WAIT 以外的 OFFER 忽略。TAKE 收到 WITHDRAW 时先记录，动作完成后离场。HOLD 收杆立即离场，未收杆约两秒后超时离场。日志记 `withdraw` 或 `timeout`。重置取消计时并用轮次隔离旧回调，早于本轮重置时刻的事件被忽略。

## 测试顺序

先用按钮连续五轮，覆盖正常、提前收杆、连续递伞、超时和重置。分别在 TAKE、HOLD、WALK 重置，再立刻开始新轮并等待旧轮原定结束时间。确认状态不串场。

摄像头端另测入框连续约 500 毫秒触发一次 OFFER，可见出框约 200 毫秒触发一次 WITHDRAW，遮挡和缓冲带打断计时。真实桌面正常推杆 10 次目标至少 9 次正确且每次仅一条 OFFER，快速掠过、遮挡、边缘晃动各 5 次目标零误接，换光再试 5 次并记录。按钮、接口、真机结果分别汇报。

## 启动

双击 `index.html` 可打开按钮版。在本目录现有 PowerShell 中执行 `py -m http.server 8000 --bind 127.0.0.1` 后，也可在浏览器打开 `http://localhost:8000/?debug=1`。结束时在同一窗口按 Ctrl+C。摄像头版本尚未接入和实测。


## 本轮打磨与验证

当前使用原创分层 SVG 剪影，包含头部、身体、手臂、双腿和伞。等候轻微换重心，接伞约 600 毫秒，提前收杆时增加 150 毫秒接稳停顿。离场先用约 650 毫秒开伞，再迈步走开，总计约 3850 毫秒。减少动态效果模式缩短离场移动。

`preview-wait.png`、`preview-hold.png`、`preview-walk.png` 和 `preview-mobile.png` 是浏览器实测画面。当前文件可以双击打开。按钮按当前阶段启用，重复事件仍由剧情接口防护。人物和环境是本轮制作的示意素材，后续可替换为素材负责人交付的资产。真人上手和摄像头验收待进行。


离场细化为同一 WALK 状态内的 open、turn、leave 三拍。开伞约 700 毫秒，转身约 400 毫秒，再行走约 3 秒。减少动态效果时行走约 800 毫秒。resetScene 同时清理表演拍点。
