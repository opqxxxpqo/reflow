# Android 本地构建

在根目录的 PowerShell 运行。EXPO_PUBLIC_REFLOW 在打包时内联。先生成原生工程，再使用项目 wrapper。下面为 ARM64、Android 7.0（API 24）以上手机生成内嵌 JS 的内部测试 APK。

```powershell
npm ci
npx expo prebuild --platform android --no-install
$env:EXPO_PUBLIC_REFLOW='1'
$env:NODE_ENV='production'
.\android\gradlew.bat -p android :app:assembleRelease -PreactNativeArchitectures=arm64-v8a --max-workers=3 --console=plain
```

产物位于 `android/app/build/outputs/apk/release/app-release.apk`。使用 Expo 生成工程的测试签名，适合本地分发测试。相同包名但不同签名不能直接覆盖安装。商店签名和发布由项目维护者另行管理。连接已授权的测试手机后可执行 `adb install -r android/app/build/outputs/apk/release/app-release.apk`。

正式配置将环境变量设为 `'0'`，重新执行上述 Gradle 命令并加 `--rerun-tasks` 强制重新打包。另可用 `npx expo export --platform android --clear` 验证 JS bundle。正式配置不读取草稿。
