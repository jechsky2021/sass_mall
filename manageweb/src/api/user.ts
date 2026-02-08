import axios from '../utils/axios'

// 注册API
export const register = (params: any): Promise<any> => {
  return axios.post('/userRegisterEndPoint/userRegister', params)
}

// 登录API
export const login = (params: any): Promise<any> => {
  return axios.post('/userRegisterEndPoint/moniLogin', params)
}

// 审核用户状态API
export const audit = (params: any): Promise<any> => {
  return axios.post('/userRegisterEndPoint/auditUserState', params)
}

// 获取用户信息API
export const getUserInfo = (params: any): Promise<any> => {
  return axios.post('/userRegisterEndPoint/findUserInfoByPage', params)
}

// 添加用户信息API
export const addUserInfo = (params: any): Promise<any> => {
  return axios.post('/userRegisterEndPoint/addUserInfo', params)
}

// 选择用户角色API
export const selectUserRole = (params: any): Promise<any> => {
  return axios.post('/userRegisterEndPoint/selectUserRole', params)
}

// 添加用户角色API
export const addUserRole = (params: any): Promise<any> => {
  return axios.post('/userRegisterEndPoint/addUserRole', params)
}

// 滑块验证码API
export const slideCaptcha = (params: any): Promise<any> => {
  return axios.post('/userLoginEndPoint/slideCaptcha', params)
}

// 登录API
export const moniLogin = (params: any): Promise<any> => {
  return axios.post('/userLoginEndPoint/moniLogin', params)
}
