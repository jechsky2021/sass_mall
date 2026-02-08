import axios from '../utils/axios'

// 获取订单列表API
export const getOrderList = (params: any): Promise<any> => {
  return axios.post('/orderOperateEndPoint/queryOrderInfoPage', params)
}

// 获取发货列表API
export const getDeliveryList = (params: any): Promise<any> => {
  return axios.post('/orderOperateEndPoint/getDeliveryList', params)
}

// 发货商品API
export const sendOutGoods = (params: any): Promise<any> => {
  return axios.post('/orderOperateEndPoint/sendOutGoods', params)
}
