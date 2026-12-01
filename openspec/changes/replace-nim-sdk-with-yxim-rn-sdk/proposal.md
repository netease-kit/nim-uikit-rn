## Why

当前 RN 端从 `nim-web-sdk-ng` 取 NIM 运行时。该包同时面向浏览器与 RN，RN 端还要绕过浏览器分支、额外注入网络状态插件，且无法独立发版。团队已产出 RN 专用包 `@yxim/nim-rn-sdk-ng`（已发布到 npm，`10.11.10`），本项目切换到它，作为 RN 端唯一的 NIM 运行时来源。

## What Changes

- 依赖从 `nim-web-sdk-ng` 换成已发布的 `@yxim/nim-rn-sdk-ng@^10.11.10`。**SDK 侧不改动**（原计划在 SDK 里开放深层子路径、补 `dist/types.d.ts` 的需求单已取消，MR 已关闭）。
- 类型改由宿主侧推导：新包的 `exports` 只有 `.` 与 `./chatroom`，根类型面只有 `V2NIM` 类 + `V2NIMConst`，没有逐 Service 的类型入口，因此新增 `utils/nim-types.ts`，从 `V2NIM` 实例上各 service 的方法签名反推 49 个业务类型（枚举直接取 `V2NIMConst`），业务代码统一从该模块引入类型，源码中不再出现 `@yxim/nim-rn-sdk-ng/dist/...`。
- `utils/nim-sdk.ts` 继续做值/类型的门面（原有 `export const V2NIMXxx = V2NIMConst.Xxx` 与 `export type V2NIMXxx = ...` 结构保持不变，类型来源换成 `utils/nim-types.ts`），运行时固定为 `require('@yxim/nim-rn-sdk-ng')`，并新增 `sdkVersion`（取 `V2NIM.sdkVersionFormat`）。
- 4 处读 SDK `package.json` 拿版本号的写法改为 `NIM.sdkVersionFormat` / `sdkVersion`。
- 初始化前显式注入网络状态插件：`registerPlugin(NetInfo, 'netinfo')`。
- 离线推送插件改为只从 `globalThis.V2NIMOfflinePushPlugin` 取（新包不再内置该插件）。
- 订阅兼容层沿用运行时已移除的 `nim.event` 分支，仅补类型不改逻辑（新包 `V2NIMSubscriptionService` 自带同等能力，该 patch 不会生效）。
- Web 目标不再支持（新包无浏览器产物）。

## Capabilities

### New Capabilities

- `sdk-runtime-source`: 规定 RN 端 NIM 运行时的来源包、业务类型的推导方式、初始化注入项与版本号暴露方式。

### Modified Capabilities

## Impact

- 代码：`package.json`、`utils/nim-types.ts`（新增）、`utils/nim-sdk.ts`、`utils/offline-push.ts`、`stores/NIMStore.ts`、`stores/ImStoreV2Bridge.ts`、`stores/MessageStore.ts`、`app/user/aboutNetease.tsx`、`src/NEUIKit/common/utils/init.ts`，以及 `src/NEUIKit/**` 下 33 处导入路径。
- 依赖：移除 `nim-web-sdk-ng`。`@xkit-yx/im-store-v2` 只在 `peerDependencies` 里声明它（`^10.x`），运行时不 require，bundle 里也只在它自己的元信息字符串中出现。
- 已知遗留（SDK 侧不改，宿主侧规避）：`@yxim/nim-rn-sdk-ng@10.11.10` 的 `exports` 白名单过窄、`V2NIMConst.d.ts` 里 `from '../../types'` 悬空、`dist` 里混入陈旧 d.ts。三者分别通过「不写深层路径」「`skipLibCheck`（Expo 默认开启）+ 不引用 `NIMAppServiceRegion`」「不依赖包内文件路径」规避，详见 `sdk-typing-gap.md`。
