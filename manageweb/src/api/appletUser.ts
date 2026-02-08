import axios from '../utils/axios'

// 小程序用户
export const getAppletUserList = (params: any): Promise<any> => {
  return axios.post('/appletUserOperateEndPoint/findAppletUserByPage', params)
}

// 查询小程序用户信用额度
export const getBookkeepingInfoByOpenId = (params: any): Promise<any> => {
  return axios.post('/appletUserOperateEndPoint/queryBookkeepingInfoByOpenId', params)
}

// 设置或更新小程序用户信用额度
export const saveOrUpdateBookkeepingInfo = (params: any): Promise<any> => {
  return axios.post('/appletUserOperateEndPoint/saveOrUpdateBookkeepingInfo', params)
}

// 查询小程序用户信用额度变更历史
export const findBookkeepingInfoByPage = (params: any): Promise<any> => {
  return axios.post('/appletUserOperateEndPoint/findBookkeepingInfoByPage', params)
}
