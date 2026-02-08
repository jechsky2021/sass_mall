import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../stores'

// API基础路径前缀
const API_BASE_PREFIX = '/v1.0/baseServer'  //'/baseServer' 

const service = axios.create({
  baseURL: `${(import.meta as any).env.VITE_API_BASE_URL || '/api'}${API_BASE_PREFIX}`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json;charset=utf-8'
  }
})

// 请求拦截器
service.interceptors.request.use(
  (config) => {
    const userStore = useUserStore()
      // console.log('token:', userStore.token)
    if (userStore.token) {
      config.headers["x-auth-token"] = userStore.token
      //config.headers.Authorization = `Bearer ${userStore.token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  (response) => { 

    // 处理Session-Status头
    const sessionStatus = response.headers['Session-Status']
    if (sessionStatus === 'timeout') {
      ElMessage({ message: '会话过期，请重新登录', type: 'warning' })
      const userStore = useUserStore()
      userStore.logout()
      window.location.href = '/login'
      return Promise.reject(new Error('会话过期'))
    }

    // console.log('response.data:', response.data)
    return response.data
  },
  (error) => {
    ElMessage({ message: error.message || '网络错误', type: 'error' })
    return Promise.reject(error)
  }
)

// 文件服务的API路径前缀
const FILES_BASE_PREFIX = '/v1.0/pictureServer' //'/pictureServer'

// 文件服务的axios实例
const fileService = axios.create({
  baseURL: `${(import.meta as any).env.VITE_API_BASE_URL || '/api'}${FILES_BASE_PREFIX}`,
  timeout: 50000,
  headers: {
    'Content-Type': 'application/json;charset=utf-8'
  }
})

// 文件服务的请求拦截器
fileService.interceptors.request.use(
  (config) => {
    const userStore = useUserStore()
    if (userStore.token) {
      config.headers["x-auth-token"] = userStore.token
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 文件服务的响应拦截器
fileService.interceptors.response.use(
  (response) => {

    // 处理Session-Status头
    const sessionStatus = response.headers['Session-Status']
    if (sessionStatus === 'timeout') {
      ElMessage({ message: '会话过期，请重新登录', type: 'warning' })
      const userStore = useUserStore()
      userStore.logout()
      window.location.href = '/login'
      return Promise.reject(new Error('会话过期'))
    }

    return response.data
  },
  (error) => {
    ElMessage({ message: error.message || '网络错误', type: 'error' })
    return Promise.reject(error)
  }
)

// 图片服务基础URL
const pictureServerBaseUrl = `${(import.meta as any).env.VITE_API_BASE_URL || 'http://tevv37568542.vicp.fun'}${FILES_BASE_PREFIX}`
//const baseImgFolder = JSON.parse(localStorage.getItem('userInfo') || '{}').wechatCode || ''
// console.log("baseImgFolder:", baseImgFolder);
// console.log('pictureServerBaseUrl:', pictureServerBaseUrl)

export default service
export { fileService, pictureServerBaseUrl }
