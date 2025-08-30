import { ElMessage } from 'element-plus'
import type { Directive, DirectiveBinding } from 'vue'

// 复制指令接口
interface CopyElement extends HTMLElement {
  _copyHandler?: () => void
}

// 一键复制指令
export const vCopy: Directive = {
  // 元素挂载时调用
  mounted(el: CopyElement, binding: DirectiveBinding) {
    // 创建复制处理函数
    const copyHandler = async () => {
      const text = binding.value
      
      if (!text) {
        ElMessage.warning('没有可复制的内容')
        return
      }

      try {
        // 优先使用现代 Clipboard API
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text)
        } else {
          // 降级到传统方法
          await fallbackCopy(text)
        }
        
        ElMessage.success('复制成功！')
        
        // 调用全局计数器（如果存在）
        if ((window as any).incrementCopyCount) {
          (window as any).incrementCopyCount()
        }
        
        // 触发自定义事件
        el.dispatchEvent(new CustomEvent('copy-success', { 
          detail: { text, timestamp: Date.now() } 
        }))
        
      } catch (error) {
        console.error('复制失败:', error)
        ElMessage.error('复制失败，请手动复制')
      }
    }
    
    // 保存处理函数引用，用于清理
    el._copyHandler = copyHandler
    
    // 绑定点击事件
    el.addEventListener('click', copyHandler)
    
    // 添加视觉提示样式
    el.style.cursor = 'pointer'
    el.title = '点击复制'
    
    // 添加复制图标提示（如果元素没有子元素或者是特定类型）
    if (el.tagName === 'DIV' && el.classList.contains('code-block', 'json-block')) {
      el.style.position = 'relative'
    }
  },
  
  // 指令参数更新时调用
  updated(el: CopyElement, binding: DirectiveBinding) {
    // 更新 title 提示
    if (binding.value) {
      el.title = `点击复制: ${String(binding.value).substring(0, 50)}${String(binding.value).length > 50 ? '...' : ''}`
    }
  },
  
  // 元素卸载时调用
  unmounted(el: CopyElement) {
    // 清理事件监听器
    if (el._copyHandler) {
      el.removeEventListener('click', el._copyHandler)
      delete el._copyHandler
    }
  }
}

// 传统复制方法 (兼容旧浏览器)
function fallbackCopy(text: string): Promise<void> {
  return new Promise((resolve, reject) => {
    // 创建临时文本区域
    const textArea = document.createElement('textarea')
    textArea.value = text
    textArea.style.position = 'fixed'
    textArea.style.left = '-999999px'
    textArea.style.top = '-999999px'
    document.body.appendChild(textArea)
    
    try {
      // 选中文本
      textArea.focus()
      textArea.select()
      
      // 执行复制命令
      const successful = document.execCommand('copy')
      
      if (successful) {
        resolve()
      } else {
        reject(new Error('execCommand 复制失败'))
      }
    } catch (err) {
      reject(err)
    } finally {
      // 清理临时元素
      document.body.removeChild(textArea)
    }
  })
}

// 复制指令的配置选项
export interface CopyOptions {
  successMessage?: string
  errorMessage?: string
  showToast?: boolean
  callback?: (success: boolean, text: string) => void
}

// 高级复制指令 (支持配置选项)
export const vCopyAdvanced: Directive = {
  mounted(el: CopyElement, binding: DirectiveBinding) {
    const { value, arg, modifiers } = binding
    const options: CopyOptions = typeof value === 'object' ? value : { text: value }
    
    const copyHandler = async () => {
      const text = options.text || value
      
      if (!text) {
        if (options.showToast !== false) {
          ElMessage.warning(options.errorMessage || '没有可复制的内容')
        }
        return
      }

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text)
        } else {
          await fallbackCopy(text)
        }
        
        if (options.showToast !== false) {
          ElMessage.success(options.successMessage || '复制成功！')
        }
        
        // 执行回调
        options.callback?.(true, text)
        
        // 修饰符处理
        if (modifiers.once) {
          el.removeEventListener('click', copyHandler)
        }
        
      } catch (error) {
        console.error('复制失败:', error)
        
        if (options.showToast !== false) {
          ElMessage.error(options.errorMessage || '复制失败')
        }
        
        options.callback?.(false, text)
      }
    }
    
    el._copyHandler = copyHandler
    el.addEventListener('click', copyHandler)
    el.style.cursor = 'pointer'
  },
  
  unmounted(el: CopyElement) {
    if (el._copyHandler) {
      el.removeEventListener('click', el._copyHandler)
      delete el._copyHandler
    }
  }
}
