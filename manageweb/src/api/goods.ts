import axios from '../utils/axios'

// 获取商品列表API
export const getGoodsList = (params: any): Promise<any> => {
  return axios.post('/goodsOperateEndPoint/findGoodsByPage', params)
}

// 保存商品API
export const saveGoods = (params: any): Promise<any> => {
  return axios.post('/goodsOperateEndPoint/saveOrUpdateGoods', params)
}
