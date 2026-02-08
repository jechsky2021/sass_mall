import axios from '../utils/axios'

// 菜单数据结构接口
export interface MenuItem {
  miId: string | number
  miName: string
  miFatherId: number | null |string
  miRouterIcon?: string
  miRouterPath?: string
  miState: number
  miSort: number
  status: number
  children?: MenuItem[]
}

// 获取菜单列表API
export const getMenuList = (): Promise<MenuItem[]> => {
  return axios.post('/menuOperateEndPoint/findMenuInfoByPage').then(response => {
    if (Array.isArray(response)) {
      return response
    } else  {
      // 如果响应是对象且包含data字段，检查data是否为数组
      if (response && typeof response === 'object' && 'data' in response) {
        return Array.isArray(response.data) ? response.data : []
      }
      return []
    }
    return []
  })
}

// 将扁平菜单数据转换为树形结构
export const convertToTree = (menuList: MenuItem[]): MenuItem[] => {
  // 确保输入是数组
  if (!Array.isArray(menuList)) {
    return []
  }
  
  const tree: MenuItem[] = []
  const map: Map<string, MenuItem> = new Map() // 只接受字符串类型的键

  // 构建ID到菜单的映射
  menuList.forEach(menu => {
    const miId = String(menu.miId) // 确保键是字符串类型
    // 确保每个节点都有children数组
    map.set(miId, { ...menu, miId, children: menu.children || [] })
  })

  // 构建树形结构
  menuList.forEach(menu => {
    const miId = String(menu.miId) // 确保键是字符串类型
    // 统一处理父ID，转换为字符串进行比较
    const fatherId = menu.miFatherId === null ? null : String(menu.miFatherId)
    
    if (fatherId === null || fatherId === "0" || fatherId === "null") {
      // 根节点
      tree.push(map.get(miId)!)
    } else {
      // 子节点
      const parent = map.get(fatherId)
      const currentMenu = map.get(miId)
      
      if (parent && currentMenu) {
        // 确保父节点有children数组
        if (!parent.children) {
          parent.children = []
        }
        // 检查是否已存在相同ID的子节点，避免重复添加
        const alreadyExists = parent.children.some(child => String(child.miId) === miId)
        if (!alreadyExists) {
          parent.children.push(currentMenu)
        }
      } else if (!parent) {
        // 父节点不存在时添加调试日志
        console.log(`Parent not found for menu ${miId} with fatherId ${fatherId}`)
      }
    }
  })

  return tree
}


// 获取菜单管理列表信息API
export const getAllMenus = (params: any): Promise<any> => {
  return axios.post('/menuOperateEndPoint/findMenuInfoByPageLimit', params)
}

// 保存菜单信息API
export const saveMenuInfo = (params: any): Promise<any> => {
  return axios.post('/menuOperateEndPoint/saveOrUpdateMenuInfo', params)
}

// 删除菜单信息API
export const deleteMenuInfo = (params: any): Promise<any> => {
  return axios.post('/menuOperateEndPoint/deleteMenuInfo', params)
}

// 角色授权菜单
export const addRoleMenuInfo = (params: any): Promise<any> => {
  return axios.post('/menuOperateEndPoint/addRoleMenuInfo', params)
}
