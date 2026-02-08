// 统一响应格式接口
export interface ApiResponse<T = any> {
  code: string
  message: string
  data?: T
}