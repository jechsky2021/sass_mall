import axios from '../utils/axios'

// 获取角色信息API
export const getRoleList = (params: any): Promise<any> => {
  return axios.post('/roleUserEndPoint/findRoleInfoByPage', params)
}

// 添加角色信息API
export const addRoleInfo = (params: any): Promise<any> => {
  return axios.post('/roleUserEndPoint/saveOrUpdateRoleInfo', params)
}

// 删除角色信息API
export const deleteRoleInfo = (params: any): Promise<any> => {
  return axios.post('/roleUserEndPoint/deleteRoleInfo', params)
}

// 添加角色菜单信息API
export const addRoleMenuInfo = (params: any): Promise<any> => {
  return axios.post('/menuOperateEndPoint/addRoleMenuInfo', params)
}

// 添加角色菜单信息API
export const selectRoleMenu = (params: any): Promise<any> => {
  return axios.post('/roleUserEndPoint/selectRoleMenu', params)
}
