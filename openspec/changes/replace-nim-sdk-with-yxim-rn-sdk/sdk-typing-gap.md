# SDK 类型面现状与宿主侧推导方案（@yxim/nim-rn-sdk-ng 10.11.10）

结论先说：**SDK 侧不做任何改动**（原需求单已删除、MR 已关闭）。宿主侧用 `utils/nim-types.ts` 从
`V2NIM` 实例类型面反推业务类型，绕开下面三处包自身的问题。

基线事实均以 `npm pack @yxim/nim-rn-sdk-ng@10.11.10` 解包核对为准。

## 现状 1：`exports` 白名单只有 `.` 与 `./chatroom`

于是：

- `@yxim/nim-rn-sdk-ng/dist/rn/NIM_RN_SDK/V2NIMMessageService` 在 TS 里是 `TS2307`，Metro 也解析不到；
- 根入口 `export type {` 命中 **0 次**，根类型面只有 `export declare class V2NIM`、`export * as V2NIMConst`、`export default V2NIM`。

**宿主侧对策**：不写任何深层路径。新增 `utils/nim-types.ts`：

1. 18 个枚举直接取 `V2NIMConst` 的别名（`V2NIMConst.d.ts` 215 行里 11 条 `export { ... }` 覆盖全部 56 个运行时枚举，从来不是缺口）；
2. 33 个数据/事件类型从 `V2NIM['V2NIMXxxService']` 的方法签名推导，例如

   ```ts
   type MessageService = V2NIM['V2NIMMessageService']
   export type V2NIMMessage = Parameters<MessageService['sendMessage']>[0]
   export type V2NIMTeam = Awaited<ReturnType<TeamService['getTeamInfo']>>
   export type V2NIMUser = ReturnType<UserService['getUserList']> extends Promise<(infer I)[]>
     ? I
     : never
   ```

3. 附件子类型（File / Image / Audio / Video / Call / Custom / Location）SDK 只定义成
   `V2NIMMessageAttachment` 联合的成员，没有独立入口，因此先从联合切片再按必需字段补回：

   ```ts
   type FileLikeAttachment = Extract<V2NIMMessageAttachment, { size: number }>
   export type V2NIMMessageFileAttachment = Omit<FileLikeAttachment, 'width' | 'height' | 'duration'>
   export type V2NIMMessageImageAttachment = V2NIMMessageFileAttachment & { width: number; height: number }
   ```

4. 两个事件载荷（`V2NIMMessagePinNotification`、`V2NIMMessageRevokeNotification`）只声明在
   `V2NIMMessageListener` 上，该 interface 不出现在任何可推导的方法签名里（`NIMEBaseServiceClass<I>`
   只有泛型 `on/once/off`，取不到 `I`），因此按 SDK 声明的结构在文件内镜像。

推导结果做了自检：33 个类型均不为 `any` / `never`，关键字段可访问，附件子类型可缩窄回联合，用后即删。

## 现状 2：`V2NIMConst.d.ts` 里的 `from '../../types'` 悬空

包内没有 `dist/types.d.ts`（实测 `False`），`V2NIMConst.d.ts`、`NIMInterface.d.ts` 各有一处
`export { NIMAppServiceRegion } from '../../types'`。

**宿主侧对策**：Expo 的 `tsconfig.base` 默认开启 `skipLibCheck: true`，声明文件里的悬空引用不会报错；
只要业务不引用 `NIMAppServiceRegion` 即可。本仓库确实没有引用。

## 现状 3：`dist` 里混入陈旧 d.ts

包内是 45 个 d.ts，其中包含 `EventServiceInterface.d.ts` 等 16 个源码里已不存在的类型。

**宿主侧对策**：不依赖包内文件路径，`utils/nim-types.ts` 的推导只走根入口，陈旧 d.ts 不参与编译。

## 曾经的方案（已放弃，仅作记录）

在 SDK 源码仓做过三件事：`hackPackageForRN.js` 的 `exports` 加通配、`build/rollup.base.js` 补拷
`dist/types.d.ts`、`clean` 改成 `rm -rf ./dist ./temp`，并据此打出 `10.11.15` 本地 tarball 验证。
需求单取消后这些改动全部撤回，两个 demo 仓改为对 npm 已发布的 `10.11.10` 直接验证。

## 本仓库如何验证

- 类型：`npx tsc --noEmit`（`10.11.10`，0 错误）。
- 路径自检：`grep -rn "@yxim/nim-rn-sdk-ng/dist/\|nim-web-sdk-ng" src app stores utils` 为空。
- 打包：`expo export --platform android` 成功，产物里没有对 `nim-web-sdk-ng` 的 require
  （只在 `@xkit-yx/im-store-v2` 自身元信息字符串里出现）。
- 真机：Android 10 上 Expo Go 冷启动进入 `注册/登录`，日志 `[nimStore] createNIMInstance`。
