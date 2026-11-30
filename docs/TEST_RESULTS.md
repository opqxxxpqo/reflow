# 测试记录 · 2026-11-29

## GitHub 发布前复核 · 2026-11-30

本轮新增 README 配图、UX 设计说明和图片生成器。`npm run typecheck`、`npm run lint`、`npm test` 通过。组件测试与其他检查并行时，有一项超过 Jest 默认 5 秒限制；单独重跑 `npm run test:ui` 后 2 项均通过，耗时约 8 秒。未调整测试断言或超时阈值。三张 PNG 已逐张视觉检查，APK SHA-256 与原构建一致。本轮未执行 Android 设备测试。

Windows、Node 24.14.0、Expo SDK 54。测试夹具仅使用合成问题。组件测试采用 jest-expo 的 Android preset、React renderer 与内存 AsyncStorage。

| 验收项 | 输入和复现 | 实际结果 |
|---|---|---|
| 类型、lint、SDK 兼容性 | npm run typecheck、npm run lint、npx expo install --check | PASS |
| 布局引擎与回写 | npm test；变更区域、尺寸、显示与顺序，传入伪造、损坏、过期和过大 JSON | PASS，11 项测试，含文件级回写与重复申请拒绝 |
| A01/A02/A04/A12/A13 | npm run test:ui；进入编辑、按钮跨区、创建会话、发送、收藏，卸载组件后重新挂载 | PASS（组件层），数据与草稿在 mock 存储恢复 |
| A17/A18 | 同一命令，核对已回写顺序、关闭测试标志后打开设置 | PASS（组件层），正式配置未读取草稿 |
| 补丁与冲突 | git apply --reverse --check artifacts/applied.patch；对现行基准再预览 v1 回传文件 | 反向补丁适用。旧基准由校验器拒绝 |
| 文件传输与回写 | artifacts/reflow-layout-home-v1.json 经实际 pack 函数生成，npm run apply 加 --write | PASS，两个快捷入口的 order 更新，布局文件 revision 更新。系统分享 UI 未实测 |
| 构建 | docs/BUILD.md 的 prebuild 与本地 assembleRelease | PASS，ARM64、minSdk 24、内嵌 JS |
| APK | SDK 36 apksigner verify --verbose 和 aapt dump badging | PASS，v2 签名，包名 dev.reflow.research，20,691,450 字节 |
| Skill | YAML 解析、名称和描述校验 | PASS（本地解析）；官方 Python 校验器缺少 PyYAML。尚未在第二个项目实际调用 |
| Android 真机、模拟器、离线与系统分享、读屏、不同字体大小、拖拽边缘、键盘、A20 二次接入 | 以下手机步骤与第二宿主接入 | NOT RUN，按用户选择交付 APK 自测 |

APK SHA-256 为 `51f08e0606ca6339a989261fc5967a114edea2c4b12a57eaaf051f20480e3d4e`。

## 手机验收步骤

1. 安装 APK。新建会话，输入测试问题并发送、收藏。切换模型、置顶并回到原会话。
2. 设置中进入整理。拖动新建会话到合法区域，试拖到输入区，检查前者生效、后者提示原因。将额度改为紧凑，隐藏并恢复语音。检查固定输入与设置入口。
3. 连续更改两次，撤销、重做、重置再撤销。先取消核对初始位置，再编辑并完成。用移动后的入口新建会话。切后台并重开核对草稿与收藏。
4. 开启飞行模式，重复调整。导出 JSON 至手机文件或分享目标；取消后重试，草稿应保留。检查包内没有测试问题、会话名或附件。
5. 在窄屏、大字体和键盘弹出状态检查发送与完成按钮。系统返回应退出编辑。记录机型、Android 版本和复现步骤。

滚动中误触、手势命中准确性、设备性能与分享成功率均缺少实机数据。
