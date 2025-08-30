import type { Directive, DirectiveBinding } from 'vue'

// 权限元素接口
interface PermissionElement extends HTMLElement {
  _originalDisplay?: string
  _originalDisabled?: boolean
  _permissionValue?: string[]
}

// 模拟权限存储 (实际项目中应该从 Pinia/Vuex 获取)
class PermissionStore {
  private currentUserRole: string = 'viewer'
  private permissions: Record<string, string[]> = {
    admin: ['admin', 'editor', 'viewer'],
    editor: ['editor', 'viewer'], 
    viewer: ['viewer']
  }

  // 设置当前用户角色
  setUserRole(role: string) {
    this.currentUserRole = role
    // 触发权限更新事件
    document.dispatchEvent(new CustomEvent('permission-change', { 
      detail: { role, permissions: this.getUserPermissions() } 
    }))
  }

  // 获取当前用户角色
  getUserRole(): string {
    return this.currentUserRole
  }

  // 获取用户权限列表
  getUserPermissions(): string[] {
    return this.permissions[this.currentUserRole] || []
  }

  // 检查是否有权限
  hasPermission(permission: string | string[]): boolean {
    const userPermissions = this.getUserPermissions()
    
    if (Array.isArray(permission)) {
      // 检查是否有任一权限
      return permission.some(p => userPermissions.includes(p))
    } else {
      // 检查单个权限
      return userPermissions.includes(permission)
    }
  }

  // 检查是否有所有权限
  hasAllPermissions(permissions: string[]): boolean {
    const userPermissions = this.getUserPermissions()
    return permissions.every(p => userPermissions.includes(p))
  }
}

// 创建全局权限实例
export const permissionStore = new PermissionStore()

// 权限控制策略枚举
export enum PermissionStrategy {
  HIDE = 'hide',        // 隐藏元素
  DISABLE = 'disable',  // 禁用元素  
  REMOVE = 'remove',    // 移除元素
  CLASS = 'class'       // 添加样式类
}

// 权限指令配置
export interface PermissionOptions {
  strategy?: PermissionStrategy
  requireAll?: boolean  // 是否需要所有权限
  className?: string    // 自定义样式类名
  callback?: (hasPermission: boolean, element: HTMLElement) => void
}

// 基础权限指令
export const vPermission: Directive = {
  mounted(el: PermissionElement, binding: DirectiveBinding) {
    // 保存原始状态
    el._originalDisplay = el.style.display
    el._originalDisabled = (el as any).disabled
    el._permissionValue = Array.isArray(binding.value) ? binding.value : [binding.value]
    
    // 初始权限检查
    checkPermission(el, binding)
    
    // 监听权限变化
    const permissionChangeHandler = () => {
      checkPermission(el, binding)
    }
    
    document.addEventListener('permission-change', permissionChangeHandler)
    
    // 保存处理函数引用用于清理
    ;(el as any)._permissionChangeHandler = permissionChangeHandler
  },
  
  updated(el: PermissionElement, binding: DirectiveBinding) {
    // 更新权限值
    el._permissionValue = Array.isArray(binding.value) ? binding.value : [binding.value]
    checkPermission(el, binding)
  },
  
  unmounted(el: PermissionElement) {
    // 清理事件监听
    const handler = (el as any)._permissionChangeHandler
    if (handler) {
      document.removeEventListener('permission-change', handler)
      delete (el as any)._permissionChangeHandler
    }
  }
}

// 权限检查函数
function checkPermission(el: PermissionElement, binding: DirectiveBinding) {
  const permissions = Array.isArray(binding.value) ? binding.value : [binding.value]
  const options: PermissionOptions = binding.arg ? JSON.parse(binding.arg) : {}
  const strategy = options.strategy || PermissionStrategy.HIDE
  
  // 检查权限
  const hasPermission = options.requireAll 
    ? permissionStore.hasAllPermissions(permissions)
    : permissionStore.hasPermission(permissions)
  
  // 根据策略处理元素
  switch (strategy) {
    case PermissionStrategy.HIDE:
      handleHideStrategy(el, hasPermission)
      break
    case PermissionStrategy.DISABLE:
      handleDisableStrategy(el, hasPermission)
      break
    case PermissionStrategy.REMOVE:
      handleRemoveStrategy(el, hasPermission)
      break
    case PermissionStrategy.CLASS:
      handleClassStrategy(el, hasPermission, options.className)
      break
  }
  
  // 执行回调
  options.callback?.(hasPermission, el)
  
  // 触发自定义事件
  el.dispatchEvent(new CustomEvent('permission-checked', {
    detail: { hasPermission, permissions, strategy }
  }))
}

// 隐藏策略
function handleHideStrategy(el: PermissionElement, hasPermission: boolean) {
  if (hasPermission) {
    el.style.display = el._originalDisplay || ''
    el.style.visibility = 'visible'
  } else {
    el.style.display = 'none'
  }
}

// 禁用策略
function handleDisableStrategy(el: PermissionElement, hasPermission: boolean) {
  if (hasPermission) {
    (el as any).disabled = el._originalDisabled || false
    el.style.opacity = '1'
    el.style.cursor = 'pointer'
  } else {
    (el as any).disabled = true
    el.style.opacity = '0.5'
    el.style.cursor = 'not-allowed'
  }
}

// 移除策略
function handleRemoveStrategy(el: PermissionElement, hasPermission: boolean) {
  if (!hasPermission && el.parentNode) {
    // 创建占位符注释
    const comment = document.createComment('permission-removed-element')
    el.parentNode.insertBefore(comment, el)
    el.parentNode.removeChild(el)
    
    // 保存引用用于可能的恢复
    ;(comment as any)._removedElement = el
  }
}

// 样式类策略
function handleClassStrategy(el: PermissionElement, hasPermission: boolean, className?: string) {
  const targetClass = className || 'v-permission-denied'
  
  if (hasPermission) {
    el.classList.remove(targetClass)
  } else {
    el.classList.add(targetClass)
  }
}

// 高级权限指令 (支持更多配置)
export const vPermissionAdvanced: Directive = {
  mounted(el: PermissionElement, binding: DirectiveBinding) {
    const { value, modifiers } = binding
    
    // 解析配置
    const config = typeof value === 'object' && !Array.isArray(value) 
      ? value 
      : { permissions: value }
    
    const strategy = modifiers.disable ? PermissionStrategy.DISABLE :
                    modifiers.remove ? PermissionStrategy.REMOVE :
                    modifiers.class ? PermissionStrategy.CLASS :
                    PermissionStrategy.HIDE
    
    // 保存配置
    ;(el as any)._permissionConfig = { ...config, strategy }
    
    // 执行权限检查
    checkAdvancedPermission(el)
    
    // 监听权限变化
    const handler = () => checkAdvancedPermission(el)
    document.addEventListener('permission-change', handler)
    ;(el as any)._permissionChangeHandler = handler
  },
  
  updated(el: PermissionElement, binding: DirectiveBinding) {
    const { value, modifiers } = binding
    const config = typeof value === 'object' && !Array.isArray(value) 
      ? value 
      : { permissions: value }
    
    const strategy = modifiers.disable ? PermissionStrategy.DISABLE :
                    modifiers.remove ? PermissionStrategy.REMOVE :
                    modifiers.class ? PermissionStrategy.CLASS :
                    PermissionStrategy.HIDE
    
    ;(el as any)._permissionConfig = { ...config, strategy }
    checkAdvancedPermission(el)
  },
  
  unmounted(el: PermissionElement) {
    const handler = (el as any)._permissionChangeHandler
    if (handler) {
      document.removeEventListener('permission-change', handler)
      delete (el as any)._permissionChangeHandler
    }
  }
}

// 高级权限检查
function checkAdvancedPermission(el: PermissionElement) {
  const config = (el as any)._permissionConfig
  if (!config) return
  
  const { permissions, strategy, requireAll, callback } = config
  
  const hasPermission = requireAll
    ? permissionStore.hasAllPermissions(permissions)
    : permissionStore.hasPermission(permissions)
  
  // 应用策略
  switch (strategy) {
    case PermissionStrategy.HIDE:
      handleHideStrategy(el, hasPermission)
      break
    case PermissionStrategy.DISABLE:
      handleDisableStrategy(el, hasPermission)
      break
    case PermissionStrategy.REMOVE:
      handleRemoveStrategy(el, hasPermission)
      break
    case PermissionStrategy.CLASS:
      handleClassStrategy(el, hasPermission, config.className)
      break
  }
  
  callback?.(hasPermission, el)
}

// 导出工具函数供组件使用
export const usePermission = () => {
  return {
    hasPermission: permissionStore.hasPermission.bind(permissionStore),
    hasAllPermissions: permissionStore.hasAllPermissions.bind(permissionStore),
    getUserRole: permissionStore.getUserRole.bind(permissionStore),
    setUserRole: permissionStore.setUserRole.bind(permissionStore),
    getUserPermissions: permissionStore.getUserPermissions.bind(permissionStore)
  }
}
