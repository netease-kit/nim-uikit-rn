import NIMClass, { V2NIMConst } from '@yxim/nim-rn-sdk-ng'

/**
 * NIM 业务类型的统一出口。
 *
 * `@yxim/nim-rn-sdk-ng` 的 package.json 只通过 `exports` 暴露包根与 `./chatroom`，
 * 不允许 `dist/rn/NIM_RN_SDK/xxx` 这类深层路径导入（TypeScript 与 Metro 都会报错），
 * 而包根只导出 `V2NIM` 类、`V2NIMConst` 和默认导出。
 *
 * 因此本模块从 SDK 根入口能拿到的类型面反推业务需要的类型：
 * - 枚举：`V2NIMConst` 已经把全部运行时枚举再导出，直接别名即可；
 * - 数据对象：从 `V2NIM` 实例上各 service 的方法签名推导；
 * - 事件载荷：SDK 没有为它们留可推导的入口，按 SDK 声明结构在本文件内镜像。
 *
 * 业务代码统一从本模块引入类型，SDK 升级时只需回归本文件的推导是否仍然成立。
 */

type NIMInstance = NIMClass

type MessageService = NIMInstance['V2NIMMessageService']
type TeamService = NIMInstance['V2NIMTeamService']
type UserService = NIMInstance['V2NIMUserService']
type FriendService = NIMInstance['V2NIMFriendService']
type LoginService = NIMInstance['V2NIMLoginService']
type LocalConversationService = NIMInstance['V2NIMLocalConversationService']
type AIService = NIMInstance['V2NIMAIService']
type MessageAttachmentCreator = NIMInstance['V2NIMMessageAttachmentCreator']

/** NIM 实例类型（= SDK 默认导出的 V2NIM 类实例） */
export type V2NIM = NIMInstance

/** 从 Promise 返回值里取元素 */
type ListItem<T> = Awaited<T> extends (infer Item)[] ? Item : never

// ---------------------------------------------------------------------------
// 枚举：全部来自 SDK 根入口的 V2NIMConst
// ---------------------------------------------------------------------------

export type V2NIMAIModelRoleType = V2NIMConst.V2NIMAIModelRoleType
export type V2NIMClientAntispamOperateType = V2NIMConst.V2NIMClientAntispamOperateType
export type V2NIMConversationType = V2NIMConst.V2NIMConversationType
export type V2NIMFriendAddApplicationStatus = V2NIMConst.V2NIMFriendAddApplicationStatus
export type V2NIMFriendAddMode = V2NIMConst.V2NIMFriendAddMode
export type V2NIMMessagePinState = V2NIMConst.V2NIMMessagePinState
export type V2NIMMessageSendingState = V2NIMConst.V2NIMMessageSendingState
export type V2NIMMessageType = V2NIMConst.V2NIMMessageType
export type V2NIMP2PMessageMuteMode = V2NIMConst.V2NIMP2PMessageMuteMode
export type V2NIMTeamAgreeMode = V2NIMConst.V2NIMTeamAgreeMode
export type V2NIMTeamChatBannedMode = V2NIMConst.V2NIMTeamChatBannedMode
export type V2NIMTeamInviteMode = V2NIMConst.V2NIMTeamInviteMode
export type V2NIMTeamJoinMode = V2NIMConst.V2NIMTeamJoinMode
export type V2NIMTeamMemberRole = V2NIMConst.V2NIMTeamMemberRole
export type V2NIMTeamMessageMuteMode = V2NIMConst.V2NIMTeamMessageMuteMode
export type V2NIMTeamType = V2NIMConst.V2NIMTeamType
export type V2NIMTeamUpdateExtensionMode = V2NIMConst.V2NIMTeamUpdateExtensionMode
export type V2NIMTeamUpdateInfoMode = V2NIMConst.V2NIMTeamUpdateInfoMode

// ---------------------------------------------------------------------------
// 消息
// ---------------------------------------------------------------------------

/** 消息对象：发消息接口的第一个入参 */
export type V2NIMMessage = Parameters<MessageService['sendMessage']>[0]

/** 发消息参数 */
export type V2NIMSendMessageParams = NonNullable<Parameters<MessageService['sendMessage']>[2]>

/** 消息附带的 AI 配置 */
export type V2NIMMessageAIConfigParams = NonNullable<V2NIMSendMessageParams['aiConfig']>

/** 消息附件联合类型 */
export type V2NIMMessageAttachment = NonNullable<V2NIMMessage['attachment']>

/** 消息引用（撤回、pin、快捷评论的入参） */
export type V2NIMMessageRefer = Parameters<MessageService['unpinMessage']>[0]

/** pin 消息实体 */
export type V2NIMMessagePin = ListItem<ReturnType<MessageService['getPinnedMessageList']>>

/** 收藏消息实体 */
export type V2NIMCollection = Awaited<ReturnType<MessageService['addCollection']>>

/** 单聊已读回执 */
export type V2NIMP2PMessageReadReceipt = Awaited<ReturnType<MessageService['getP2PMessageReceipt']>>

/** 群聊已读回执 */
export type V2NIMTeamMessageReadReceipt = ListItem<
  ReturnType<MessageService['getTeamMessageReceipts']>
>

/** 群聊已读回执详情 */
export type V2NIMTeamMessageReadReceiptDetail = Awaited<
  ReturnType<MessageService['getTeamMessageReceiptDetail']>
>

/**
 * 附件子类型。
 *
 * SDK 只把它们定义成 `V2NIMMessageAttachment` 联合的成员，没有可推导的独立入口，
 * 这里从联合类型切片：先取文件类附件（都有 `size`），再按各自的必需字段补回。
 */
type FileLikeAttachment = Extract<V2NIMMessageAttachment, { size: number }>

/** 文件消息附件 */
export type V2NIMMessageFileAttachment = Omit<FileLikeAttachment, 'width' | 'height' | 'duration'>

/** 图片消息附件 */
export type V2NIMMessageImageAttachment = V2NIMMessageFileAttachment & {
  width: number
  height: number
}

/** 视频消息附件 */
export type V2NIMMessageVideoAttachment = V2NIMMessageFileAttachment & {
  duration: number
  width: number
  height: number
}

/** 语音消息附件 */
export type V2NIMMessageAudioAttachment = V2NIMMessageFileAttachment & { duration: number }

/** 位置消息附件 */
export type V2NIMMessageLocationAttachment = ReturnType<
  MessageAttachmentCreator['createLocationMessageAttachment']
>

/** 自定义消息附件 */
export type V2NIMMessageCustomAttachment = Extract<V2NIMMessageAttachment, { raw: string }>

/** 话单消息附件 */
export type V2NIMMessageCallAttachment = Extract<V2NIMMessageAttachment, { channelId: string }>

/** 通知消息附件 */
export type V2NIMMessageNotificationAttachment = Extract<
  V2NIMMessageAttachment,
  { type: V2NIMConst.V2NIMMessageNotificationType }
>

/**
 * pin 事件载荷。
 *
 * SDK 只把它声明在 `V2NIMMessageListener` 里，该 interface 没有出现在任何可推导的
 * 方法签名上，因此这里按 SDK 声明结构镜像。
 */
export type V2NIMMessagePinNotification = {
  pinState: V2NIMMessagePinState
  pin: {
    messageRefer: V2NIMMessageRefer
    operatorId: string
    serverExtension: string
    createTime?: number
    updateTime: number
  }
}

/** 撤回事件载荷（同上，按 SDK 声明结构镜像） */
export type V2NIMMessageRevokeNotification = {
  messageRefer: V2NIMMessageRefer
  serverExtension?: string
  revokeAccountId: string
  postscript?: string
  revokeType: V2NIMConst.V2NIMMessageRevokeType
  callbackExtension?: string
}

// ---------------------------------------------------------------------------
// 会话
// ---------------------------------------------------------------------------

/** 本地会话对象 */
export type V2NIMLocalConversation = Awaited<
  ReturnType<LocalConversationService['getConversation']>
>

/** 会话最后一条消息摘要 */
export type V2NIMLastMessage = NonNullable<V2NIMLocalConversation['lastMessage']>

// ---------------------------------------------------------------------------
// 群组
// ---------------------------------------------------------------------------

/** 群组信息 */
export type V2NIMTeam = Awaited<ReturnType<TeamService['getTeamInfo']>>

/** 群成员信息 */
export type V2NIMTeamMember = ListItem<ReturnType<TeamService['getJoinedTeamMembers']>>

/** 创建群组的结果 */
export type V2NIMCreateTeamResult = Awaited<ReturnType<TeamService['createTeam']>>

/** 更新群组资料的入参 */
export type V2NIMUpdateTeamInfoParams = Parameters<TeamService['updateTeamInfo']>[2]

// ---------------------------------------------------------------------------
// 用户与好友
// ---------------------------------------------------------------------------

/** 用户资料 */
export type V2NIMUser = ListItem<ReturnType<UserService['getUserList']>>

/** 更新自己资料的入参 */
export type V2NIMUserUpdateParams = Parameters<UserService['updateSelfUserProfile']>[0]

/** 好友资料 */
export type V2NIMFriend = ListItem<ReturnType<FriendService['getFriendList']>>

/** 好友申请 */
export type V2NIMFriendAddApplication = Parameters<FriendService['acceptAddApplication']>[0]

// ---------------------------------------------------------------------------
// 登录与 AI
// ---------------------------------------------------------------------------

/** 被踢下线详情 */
export type V2NIMKickedOfflineDetail = NonNullable<
  ReturnType<LoginService['getKickedOfflineDetail']>
>

/** AI 数字人用户资料 */
export type V2NIMAIUser = ListItem<ReturnType<AIService['getAIUserList']>>
