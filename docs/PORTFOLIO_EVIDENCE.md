# 演示与证据

[UX 设计说明](UX_DESIGN.md) 收录使用流程、服务蓝图与可逆交互说明。README 展示对应配图，图源由 `scripts/render_ux_diagrams.py` 维护。

研究假设是开发者在使用真实功能时更容易判断入口位置是否合适。手机桌面整理提供了可逆移动的交互参照。以源码登记替代 APK 改造后，操作可以对应到受约束的稳定组件。

```mermaid
flowchart LR
  A[登记真实组件] --> B[安装内部测试版]
  B --> C[正常使用与整理]
  C --> D[导出完整布局]
  D --> E[检查约束与基准]
  E --> F[更新源码默认布局]
```

**三分钟演示**　创建「阅读计划」会话，发送一条合成问题并收藏回应。把新建会话移到会话工具区，把额度从卡片改为紧凑，完成后再新建一条会话。重启核对原收藏和新布局。导出到本地，预览变更后写入。关闭测试标志并重新打包。

基准证据为 artifacts/baseline-v1.json，调整记录为 artifacts/reflow-layout-home-v1.json，正式布局为 src/default-layout.json，差异为 artifacts/applied.patch。自动化业务与布局流程见 tests/notebook.ui.test.js。手机截屏、实机分享和参与者反馈等待实际体验后补充。
