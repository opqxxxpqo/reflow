# Reflow v0.1.0 · Android 内部测试版

在研究手记中使用真实功能，整理组件布局，导出草稿并回写源码。

## 安装与第一次试用

下载本页附件 `Reflow-0.1.0-arm64.apk` 并传到 ARM64 Android 7.0 及以上手机安装。该包包含运行所需的 JavaScript，使用内部测试签名。

1. 打开 App，新建会话、发送测试问题并收藏回应。
2. 进入「设置 → 整理布局 → 开始整理」。
3. 把新建会话移至会话工具区，点完成，从新位置创建会话。
4. 重开 App 核对草稿，在整理模式点导出，通过系统分享传回 JSON。

## 验证范围

本地构建、APK v2 签名、类型检查、lint、11 项核心测试和 2 项组件测试通过。触屏拖动、系统分享和设备适配等待手机实测。示例使用本地模拟回应。

APK 大小为 20,691,450 字节，SHA-256 为 `51f08e0606ca6339a989261fc5967a114edea2c4b12a57eaaf051f20480e3d4e`。

[使用与开发说明](https://github.com/opqxxxpqo/reflow#readme) · [UX 流程与服务蓝图](https://github.com/opqxxxpqo/reflow/blob/main/docs/UX_DESIGN.md) · [测试报告](https://github.com/opqxxxpqo/reflow/blob/main/docs/TEST_RESULTS.md)
