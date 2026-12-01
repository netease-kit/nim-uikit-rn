import type { V2NIMMessage } from '@/utils/nim-types'
import { V2NIMConst } from '@yxim/nim-rn-sdk-ng'
import RootStore from '@xkit-yx/im-store-v2'
import NIM from '@yxim/nim-rn-sdk-ng'
import type { LocalOptions } from '@xkit-yx/im-store-v2/dist/types/types'

export const defaultLocalOptions: LocalOptions = {
  // 添加好友是否需要验证
  addFriendNeedVerify: false,
  // 是否需要显示 p2p 消息、p2p会话列表消息已读未读，默认 false
  p2pMsgReceiptVisible: true,
  // 是否需要显示群组消息已读未读，默认 false
  teamMsgReceiptVisible: true,
  // 群组被邀请模式，默认需要验证
  teamAgreeMode: V2NIMConst.V2NIMTeamAgreeMode.V2NIM_TEAM_AGREE_MODE_NO_AUTH
}

export const init = () => {
  // 是否开启云端会话，实际根据您的业务调整
  const enableV2CloudConversation = localStorage.getItem('enableV2CloudConversation') === 'on'
  const nim = NIM.getInstance(
    {
      appkey: '',
      needReconnect: true,
      debugLevel: 'debug',
      apiVersion: 'v2',
      enableV2CloudConversation: enableV2CloudConversation
    },
    {
      V2NIMLoginServiceConfig: {
        lbsUrls: ['https://lbs.netease.im/lbs/webconf.jsp'],
        linkUrl: 'weblink.netease.im'
      }
    }
  )

  const store = new RootStore(
    // @ts-ignore
    nim,
    {
      ...defaultLocalOptions,
      // 发送消息前回调, 可对消息体进行修改，添加自定义参数
      sendMsgBefore: async (options: {
        msg: V2NIMMessage
        conversationId: string
        serverExtension?: Record<string, unknown>
      }) => {
        return { ...options }
      }
    },
    'H5'
  )
  return {
    nim,
    store
  }
}
