import axios from '../utils/axios'

// 获取广告列表API
export const getAdvertList = (params: any): Promise<any> => {
  return axios.post('/advertOperateEndPoint/findAdvertByPage', params)
}

// 保存广告API
export const saveAdvert = (params: any): Promise<any> => {
  return axios.post('/advertOperateEndPoint/saveOrUpdateAdvert', params)
}

// 删除广告API
export const deleteAdvert = (params: any): Promise<any> => {
  return axios.post('/advertOperateEndPoint/deleteAdvert', params)
}
