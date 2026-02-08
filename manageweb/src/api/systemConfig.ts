import axios from '../utils/axios'

// 保存系统配置API
export const saveSystemConfig = (params: any): Promise<any> => {
  return axios.post('/systemConfigEndPoint/saveSystemConfig', params)
}

// 查询系统配置API
export const querySystemConfig = (params: any): Promise<any> => {
  return axios.post('/systemConfigEndPoint/querySystemConfig', params)
}
