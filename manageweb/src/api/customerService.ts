import axios from '../utils/axios'

export const getCustomerServiceList = (params: any): Promise<any> => {
  return axios.post('/customerServiceOperateEndPoint/findCustomerServiceByPage', params)
}

export const saveCustomerService = (params: any): Promise<any> => {
  return axios.post('/customerServiceOperateEndPoint/saveOrUpdateCustomerService', params)
}

export const deleteCustomer = (params: any): Promise<any> => {
  return axios.post('/customerServiceOperateEndPoint/deleteCustomerService', params)
}
