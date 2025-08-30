import type { App } from 'vue'
import { vCopy, vCopyAdvanced } from './copy'
import { vPermission, vPermissionAdvanced, permissionStore } from './permission'

// 所有自定义指令
const directives = {
  copy: vCopy,
  copyAdvanced: vCopyAdvanced,
  permission: vPermission,
  permissionAdvanced: vPermissionAdvanced
}

// 安装所有指令的函数
export function setupDirectives(app: App) {
  // 注册所有指令
  Object.keys(directives).forEach(key => {
    app.directive(key, directives[key as keyof typeof directives])
  })
  
  // 将权限存储挂载到全局属性
  app.config.globalProperties.$permission = permissionStore
  
  console.log('✅ 自定义指令注册完成:', Object.keys(directives))
}

// 导出指令和工具
export { 
  vCopy, 
  vCopyAdvanced, 
  vPermission, 
  vPermissionAdvanced, 
  permissionStore 
}

export { usePermission } from './permission'

// 指令使用说明
export const directiveUsageGuide = {
  copy: {
    basic: 'v-copy="text"',
    advanced: 'v-copy-advanced="{ text: \'content\', successMessage: \'已复制\' }"',
    description: '一键复制指令，支持现代和传统浏览器'
  },
  permission: {
    basic: 'v-permission="[\'admin\', \'editor\']"',
    advanced: 'v-permission-advanced.disable="{ permissions: [\'admin\'], requireAll: true }"',
    description: '权限控制指令，支持隐藏、禁用、移除等策略'
  }
}
