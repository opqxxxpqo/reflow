# Reflow

**用 AI 构建产品，在真实使用中优化产品。**

面向 AI 独立开发者的运行时 UX 迭代工具。支持源码可控的 Expo / React Native 项目，仓库内附「研究手记」功能示例。

[下载 Android 内测版](https://github.com/opqxxxpqo/reflow/releases/tag/v0.1.0) · [UX 设计说明](docs/UX_DESIGN.md) · [接入 Skill](skills/reflow/SKILL.md) · [测试记录](docs/TEST_RESULTS.md)

![Reflow 用户流程，从使用中发现问题、整理布局、继续体验，到导出和源码回写](docs/images/user-flow.png)

## 从一次真实使用开始

在手机上用自己的 App 时，如果觉得入口摆得不顺手，可以当场移动它，接着试用，再把满意的排列带回代码。这个示例是一款本地研究手记，可创建和置顶会话、发送问题、收藏模拟回应。研究模式、额度、附件和语音均可离线体验。

**手机试用**　将内部测试 APK 传到 ARM64 Android 手机上安装。打开「设置 → 整理布局 → 开始整理」，也可长按设置。按住手柄拖到另一组件或区域标题，或点名称后用上移、下移和移至区域。隐藏的组件在底部恢复。点「完成」保存，点「取消」放弃本轮修改。撤销、重做和恢复源码默认顺序都在整理界面。

**带回自己的项目**　目前提供 Expo SDK 54 / React Native 0.81 的源码模块。把本仓库和目标 Expo 源码交给 Codex，并指定 `skills/reflow/SKILL.md`，告诉它「给首页接入 Reflow 自测」。在手机整理界面点「导出」，把系统分享出的 JSON 交给它并说明「把这个布局应用到源码」。正式构建默认关闭编辑功能，使用已确认的源码布局。旧版测试草稿保存在各自的命名空间。

## 交互如何支持试错

完成会保存本轮草稿，取消或 Android 系统返回会恢复进入前的布局。支持用按钮替代拖动，隐藏的组件可从仓库恢复。编辑模式用于布局预览和调整，完成后恢复业务操作。

![正常使用、整理布局和完成后的体验，以及完成、取消、撤销和恢复的规则](docs/images/interaction-guide.png)

## 从 UX 设计看服务分工

用户负责判断体验和确认意图，App 提供有约束、可回退的调整，Agent 在受信源码中审阅并应用布局。蓝图展示六个阶段的用户行动、前台触点、后台处理、支持流程和可见证据。

![Reflow 服务蓝图，包含交互线、可见性线和内部协作线](docs/images/service-blueprint.png)

这些配图依据 v0.1 实现整理。已完成本地 Android 构建、核心及组件测试；触屏拖动、系统分享和不同设备表现等待手机实测。研究假设、失败处理与可编辑 Mermaid 图见 [UX 设计说明](docs/UX_DESIGN.md)。

## 开发者快速开始（PowerShell）

1. 安装 Node 24，执行 `npm ci`。Android 本地编译需要 JDK 17、SDK 36、NDK 27.1.12297006 和 CMake 3.22.1。
2. 使用兼容的 Expo Go 时，执行 `$env:EXPO_PUBLIC_REFLOW='1'` 再执行 `npm start`。连接 Android 开发设备也可运行 `npm run android`。独立 APK 的生成方式见 [构建说明](docs/BUILD.md)。
3. 在手机创建会话、调整布局、点完成后再试用，重开后可继续。进入整理界面导出 JSON。
4. 运行 `npm run apply -- <文件路径>` 预览净变化，末尾加 `--write` 落地。查看默认布局的 Git diff，重新构建。想回退时仅反向应用经审阅的布局 diff。
5. 运行 `npm run lint`、`npm run typecheck`、`npm test`、`npm run test:ui`。从环境中移除 EXPO_PUBLIC_REFLOW 后重新构建正式配置。

## 源码与证据

| 内容 | 位置 |
|---|---|
| 示例入口与业务组件 | App.tsx、src/Notebook.tsx |
| 布局引擎、手机编辑器与草稿存储 | packages/core、packages/react-native |
| 可复制到项目 .agents/skills/reflow 的 Codex Skill | [Skill](skills/reflow/SKILL.md) |
| 已实施的回传包、旧基准、可回退补丁 | [回传 JSON](artifacts/reflow-layout-home-v1.json)、[diff](artifacts/applied.patch) |
| 验证与手机试用步骤 | [测试报告](docs/TEST_RESULTS.md) |
| 选型、范围与后续工作 | [决策](docs/DECISIONS.md)、[开发记录](docs/PROGRESS.md) |
| 演示脚本与研究依据 | [作品集证据](docs/PORTFOLIO_EVIDENCE.md)、[研究笔记](docs/RESEARCH_NOTES.md) |

示例回传包来自 v1 基准，已应用于仓库，重复回写会报告基准过期。当前仓库重现原始顺序可先做 `git apply --reverse --check artifacts/applied.patch`，确认范围后反向应用补丁。业务数据独立存储。

原创代码采用 MIT 许可证。依赖版本与声明见 [第三方清单](docs/DEPENDENCIES.md)。
