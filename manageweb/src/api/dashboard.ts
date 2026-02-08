import axios from '../utils/axios'

// 获取统计数据API
export const getDashboard = (params: any): Promise<any> => {
  return axios.post('/dashboardEndPoint/queryOrderDetails', params)
}

// 用户消费统计数据API
export const getUserDashboard = (params: any): Promise<any> => {
  return axios.post('/dashboardEndPoint/queryUserLimit', params)
}


