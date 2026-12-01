## 1. 依赖与运行时入口

- [x] 1.1 `package.json` 用 `@yxim/nim-rn-sdk-ng@^10.11.10`（npm 已发布版本）替换 `nim-web-sdk-ng`，并重新安装。
- [x] 1.2 `utils/nim-sdk.ts` 固定 `require('@yxim/nim-rn-sdk-ng')`，删除浏览器分支，新增 `sdkVersion` 导出。

## 2. 类型与导入路径

- [x] 2.1 新增 `utils/nim-types.ts`：从 `V2NIM` 实例的 service 方法签名推导 33 个数据/事件类型，18 个枚举直接从 `V2NIMConst` 取别名。
- [x] 2.2 33 个文件的旧包深层路径导入改为 `@/utils/nim-types`（同文件的多个导入合并为一条）。
- [x] 2.3 `dist/esm/nim` 的 `NIM` / `V2NIMConst` 引用改为新包根入口。
- [x] 2.4 4 处 `nim-web-sdk-ng/package.json` 版本引用改为 `NIM.sdkVersionFormat` / `sdkVersion`。
- [x] 2.5 `stores/MessageStore.ts` 埋点里的 `sdk_version` 字符串改为新包名。
- [x] 2.6 源码中不再出现 `@yxim/nim-rn-sdk-ng/dist/...` 或 `nim-web-sdk-ng`（`grep` 复核为空）。

## 3. 能力接线

- [x] 3.1 `stores/NIMStore.ts` 在 `getInstance` 前注入 `NetInfo` 插件。
- [x] 3.2 `utils/offline-push.ts` 改为只从 `globalThis.V2NIMOfflinePushPlugin` 取插件。
- [x] 3.3 `stores/ImStoreV2Bridge.ts` 为已移除的 `nim.event` 分支补类型（该分支不可达，不改逻辑）。

## 4. 验证

- [x] 4.1 `npx tsc --noEmit` → 0 错误（对 npm 已发布的 `10.11.10`）。
- [x] 4.2 推导类型自检：33 个推导类型均不为 `any` / `never`，附件子类型可缩窄回联合；校验文件用完即删。
- [x] 4.3 `npx eslint <改动文件>` → 无新增 error（`utils/offline-push.ts`、`stores/ImStoreV2Bridge.ts` 的既有 prettier 报错在 HEAD 上就存在）。
- [x] 4.4 Android 真机（HONOR YAL-AL10 / Android 10）启动成功，进入 `注册/登录` 页，日志出现 `[nimStore] createNIMInstance`，无 netinfo 未注入告警、无 JS 异常。
- [x] 4.5 Metro 打包复核：`index.bundle` 返回 200，产物里没有对 `nim-web-sdk-ng` 的 require。
- [ ] 4.6 登录 / 会话列表 / 收发消息真机验证（阻塞：登录走短信验证码，需要人工接收验证码）。
- [ ] 4.7 `OPENSPEC_TELEMETRY=0 openspec validate replace-nim-sdk-with-yxim-rn-sdk --type change --no-interactive`（本机未安装 openspec CLI，待补）。
