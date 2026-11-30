# 研究与工程资料 · 2026-11-29

| 核查来源 | 对 Reflow 的启发或差异 |
|---|---|
| [CrowdUI，作者论文](https://simohosio.com/files/crowdui2020.pdf) | 让参与者直接重排页面表达设计意图。本例把调整留在同一移动 App，供后续使用。 |
| [Zeidler 等，2013](https://www.cs.auckland.ac.nz/~clemens/page/publications/Zeidler-2013-AdvancedUICustomization.pdf) | 区分界面定制和功能定制，支持把可变布局与业务行为分开。 |
| [Böhmer 与 Krüger](https://moxd.io/files/2020/06/BoehmerKrueger-CHI2013-IconArrangement.pdf)、[Findlater 与 McGrenere](https://doi.org/10.1145/985692.985704) | 本次未取得指定原文，未据此推断偏好与效率。 |
| [Layout Live](https://layout.design/docs/live) | 文档描述在运行中的 React 页面直接编辑样式并同步源码。Reflow 将多次调整留到确认后一并回写。 |
| [Basalt](https://marketplace.visualstudio.com/items?itemName=Basalt.basalt-preview) | 插件支持 Expo Web 预览、定位源码和文本编辑；本项目的手势发生于原生 App 内。 |
| [Onlook](https://www.onlook.com/) | 本地优先的可视代码编辑产品。其桌面编辑器与手机内草稿的使用场景不同。 |
| [Rork](https://rork.com/) | 面向移动产品的 AI 构建平台。本次仅核查产品定位。 |
| [Instabug Android](https://github.com/Instabug/Instabug-Android) | 应用内反馈与错误报告 SDK，启发使用过程中的主动入口。 |
| [Builder visual-edit](https://github.com/BuilderIO/agent-native/tree/main/skills/visual-edit)、[Shake](https://help.shakebugs.com/en/articles/2741778-how-does-shake-work) | 细节未核实。 |

候选拖放库为 [Drax](https://github.com/nuclearpasta/react-native-drax)、[Sortables](https://github.com/MatiPl01/react-native-sortables)。本轮复用 React Native responder 与测量接口，跨区域可行性由注册约束判断。文件操作、分享接口经本地 SDK 类型检查与 Android 编译验证。[React Native 手势文档](https://reactnative.dev/docs/panresponder) · [Expo FileSystem](https://docs.expo.dev/versions/latest/sdk/filesystem/) · [Expo Sharing](https://docs.expo.dev/versions/latest/sdk/sharing/)

以上是资料核查与工程取舍，用户任务用时、空间偏好与主观负担尚待实际研究。
