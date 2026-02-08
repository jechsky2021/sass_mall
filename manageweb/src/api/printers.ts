import axios from '../utils/axios'

// 获取打印机列表API
export const getPrinterList = (params: any): Promise<any> => {
  return axios.post('/printerOperateEndPoint/findPrinterByPage', params)
}

// 保存或更新打印机API
export const saveOrUpdatePrinter = (params: any): Promise<any> => {
  return axios.post('/printerOperateEndPoint/saveOrUpdatePrinterByPage', params)
}

// 删除打印机API
export const deletePrinter = (params: any): Promise<any> => {
  return axios.post('/printerOperateEndPoint/deletePrinter', params)
}

// 测试打印机测试API
export const pagePrinterTest = (params: any): Promise<any> => {
  return axios.post('/printerOperateEndPoint/pagePrinterTest', params)
}

// 获取打印任务列表API
export const printerTaskByPage = (params: any): Promise<any> => {
  return axios.post('/printerOperateEndPoint/findPrinterTaskByPage', params)
}

// 重新打印API
export const rePrintTask = (params: any): Promise<any> => {
  return axios.post('/printerOperateEndPoint/printerTaskByPage', params)
}
