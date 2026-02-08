import axios from '../utils/axios'

// 获取商品分类列表API
export const getGoodsCategoryList = (params: any): Promise<any> => {
  return axios.post('/goodsCategoryEndPoint/findGoodsCategoryByPage', params)
}

// 保存商品分类API
export const saveGoodsCategory = (params: any): Promise<any> => {
  return axios.post('/goodsCategoryEndPoint/saveOrUpdateGoodsCategory', params)
}
