## ADDED Requirements

### Requirement: RN 端 NIM 运行时来源

RN 端 MUST 只从 `@yxim/nim-rn-sdk-ng` 加载 NIM 运行时，不得引用 `nim-web-sdk-ng` 的任何产物。

#### Scenario: 冷启动创建实例

- **WHEN** 应用在 Android / iOS 上启动并创建 NIM 实例
- **THEN** 运行时来自 `@yxim/nim-rn-sdk-ng`，不再出现对 `nim-web-sdk-ng/dist/v2/NIM_BROWSER_SDK` 的 require

#### Scenario: 展示 SDK 版本号

- **WHEN** 页面展示 SDK 版本
- **THEN** 版本号取自 `V2NIM.sdkVersionFormat`，不读取 SDK 包的 `package.json`

### Requirement: 业务类型来源

业务类型 MUST 由宿主侧从 SDK 根入口的 `V2NIM` 类型面推导，集中在 `utils/nim-types.ts`；不得引用 `@yxim/nim-rn-sdk-ng` 的包内文件路径，也不得依赖 SDK 侧开放深层子路径。

#### Scenario: 引入业务类型

- **WHEN** 代码需要 `V2NIMMessage`、`V2NIMTeam` 等类型
- **THEN** 从 `@/utils/nim-types` 引入，`npx tsc --noEmit` 通过，源码里不出现 `@yxim/nim-rn-sdk-ng/dist/...`

#### Scenario: SDK 升级

- **WHEN** 升级 `@yxim/nim-rn-sdk-ng` 版本
- **THEN** 只需回归 `utils/nim-types.ts` 的推导是否仍然成立（枚举仍在 `V2NIMConst`、各 service 方法签名未变）

### Requirement: 枚举与实例类型来源

枚举值 MUST 从包根入口 `V2NIMConst` 或其门面 `@/utils/nim-sdk` 取；NIM 实例类型 MUST 从 `@/utils/nim-types` 的 `V2NIM` 取。

#### Scenario: 使用枚举与实例类型

- **WHEN** 代码需要 `V2NIMConst.V2NIMTeamType` 这类枚举，或声明 `let nim: V2NIM`
- **THEN** 枚举走根入口/门面，实例类型走 `@/utils/nim-types`，无需任何深层路径

### Requirement: 网络状态插件注入

创建 NIM 实例前 MUST 调用 `registerPlugin(NetInfo, 'netinfo')`。

#### Scenario: 网络切换

- **WHEN** 设备网络状态变化
- **THEN** SDK 能感知并重连，不出现 netinfo 未注入的告警

### Requirement: 离线推送插件来源

离线推送插件 MUST 由 `globalThis.V2NIMOfflinePushPlugin` 提供，配置通过 `V2NIMSettingService.setOfflinePushConfig` 提交。

#### Scenario: 未注入插件

- **WHEN** 宿主未注入离线推送插件
- **THEN** 仅跳过离线推送配置，不中断 NIM 初始化
