// 从菜单列表中提取权限路由的公共方法

export interface MenuItem {
  miId: string | number
  miName: string
  miFatherId: number | null | string
  miRouterIcon?: string
  miRouterPath?: string
  miState: number
  miSort: number
  status: number
  children?: MenuItem[]
}

/**
 * 从菜单列表中提取所有有效的路由路径作为权限
 * @param menus 菜单列表
 * @returns 权限列表（路由路径数组）
 */
export const extractPermissions = (menus: MenuItem[]): string[] => {
  let permissions: string[] = []
  menus.forEach(menu => {
    if (menu.miRouterPath && menu.miState === 1) {
      permissions.push(menu.miRouterPath)
    }
    if (menu.children && menu.children.length > 0) {
      permissions = permissions.concat(extractPermissions(menu.children))
    }
  })
  return permissions
}

/**
 * 检查用户是否有权限访问指定路径
 * @param path 要检查的路径
 * @param permissions 用户权限列表
 * @returns 是否有权限
 */
export const hasPermission = (path: string, permissions: string[]): boolean => {
  // 首页默认允许访问
  if (path === '/') return true
  // 检查是否在权限列表中
  return permissions.includes(path)
}

/**
 * 获取第一个可访问的路由路径
 * @param permissions 用户权限列表
 * @returns 第一个可访问的路径
 */
export const getFirstAccessiblePath = (permissions: string[]): string => {
  return permissions.length > 0 ? permissions[0] : '/'
}