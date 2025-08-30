<template>
  <div class="directive-demo">
    <el-row :gutter="24">
      <!-- 一键复制指令演示 -->
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>一键复制指令 (v-copy)</span>
              <el-tag type="success">自定义指令</el-tag>
            </div>
          </template>
          
          <div class="copy-demo-section">
            <h4>基础用法</h4>
            <el-space direction="vertical" style="width: 100%;" size="large">
              <!-- 复制文本 -->
              <div class="demo-item">
                <el-input 
                  v-model="copyText" 
                  placeholder="输入要复制的文本"
                  style="margin-bottom: 12px;"
                />
                <el-button 
                  v-copy="copyText"
                  type="primary" 
                  :icon="DocumentCopy"
                  :disabled="!copyText"
                >
                  复制文本
                </el-button>
              </div>
              
              <!-- 复制代码块 -->
              <div class="demo-item">
                <h5>复制代码片段:</h5>
                <div class="code-block" v-copy="codeSnippet">
                  <pre><code>{{ codeSnippet }}</code></pre>
                  <el-button 
                    class="copy-btn"
                    size="small" 
                    type="info" 
                    :icon="DocumentCopy"
                    circle
                  />
                </div>
              </div>
              
              <!-- 复制JSON数据 -->
              <div class="demo-item">
                <h5>复制JSON数据:</h5>
                <div class="json-block" v-copy="JSON.stringify(jsonData, null, 2)">
                  <pre><code>{{ JSON.stringify(jsonData, null, 2) }}</code></pre>
                  <el-button 
                    class="copy-btn"
                    size="small" 
                    type="success" 
                    :icon="DocumentCopy"
                    circle
                  />
                </div>
              </div>
              
              <!-- 复制链接 -->
              <div class="demo-item">
                <h5>复制链接:</h5>
                <el-link 
                  v-copy="websiteUrl"
                  type="primary" 
                  :icon="Link"
                  style="cursor: pointer;"
                >
                  {{ websiteUrl }} (点击复制)
                </el-link>
              </div>
            </el-space>
          </div>
        </el-card>
      </el-col>
      
      <!-- 按钮权限指令演示 -->
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>按钮权限指令 (v-permission)</span>
              <el-tag type="warning">权限控制</el-tag>
            </div>
          </template>
          
          <div class="permission-demo-section">
            <h4>当前用户角色</h4>
            <el-radio-group v-model="currentUserRole" @change="handleRoleChange">
              <el-radio value="admin">管理员</el-radio>
              <el-radio value="editor">编辑者</el-radio>
              <el-radio value="viewer">访客</el-radio>
            </el-radio-group>
            
            <el-divider />
            
            <h4>权限控制演示</h4>
            <el-space direction="vertical" style="width: 100%;" size="large">
              <!-- 管理员权限 -->
              <div class="demo-item">
                <h5>管理员专属功能:</h5>
                <el-space wrap>
                  <el-button 
                    v-permission="['admin']"
                    type="danger" 
                    :icon="Delete"
                  >
                    删除用户
                  </el-button>
                  <el-button 
                    v-permission="['admin']"
                    type="warning" 
                    :icon="Setting"
                  >
                    系统设置
                  </el-button>
                  <el-button 
                    v-permission="['admin']"
                    type="info" 
                    :icon="View"
                  >
                    查看日志
                  </el-button>
                </el-space>
              </div>
              
              <!-- 编辑权限 -->
              <div class="demo-item">
                <h5>编辑者权限:</h5>
                <el-space wrap>
                  <el-button 
                    v-permission="['admin', 'editor']"
                    type="primary" 
                    :icon="Edit"
                  >
                    编辑内容
                  </el-button>
                  <el-button 
                    v-permission="['admin', 'editor']"
                    type="success" 
                    :icon="Plus"
                  >
                    创建文章
                  </el-button>
                </el-space>
              </div>
              
              <!-- 查看权限 -->
              <div class="demo-item">
                <h5>所有用户可见:</h5>
                <el-space wrap>
                  <el-button 
                    v-permission="['admin', 'editor', 'viewer']"
                    type="info" 
                    :icon="View"
                  >
                    查看内容
                  </el-button>
                  <el-button 
                    v-permission="['admin', 'editor', 'viewer']"
                    type="default" 
                    :icon="Download"
                  >
                    下载资料
                  </el-button>
                </el-space>
              </div>
              
              <!-- 复杂权限组合 -->
              <div class="demo-item">
                <h5>复杂权限控制:</h5>
                <el-descriptions :column="1" size="small" border>
                  <el-descriptions-item label="当前角色">
                    <el-tag :type="getRoleTagType(currentUserRole)">
                      {{ getRoleDisplayName(currentUserRole) }}
                    </el-tag>
                  </el-descriptions-item>
                  <el-descriptions-item label="权限等级">
                    {{ getPermissionLevel(currentUserRole) }}
                  </el-descriptions-item>
                  <el-descriptions-item label="可用功能">
                    {{ getAvailableFeatures(currentUserRole).join(', ') }}
                  </el-descriptions-item>
                </el-descriptions>
              </div>
            </el-space>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 指令原理说明 -->
    <el-card style="margin-top: 24px;">
      <template #header>
        <span>自定义指令原理详解</span>
      </template>
      
      <el-row :gutter="24">
        <el-col :span="12">
          <h4>v-copy 指令实现原理</h4>
          <el-steps direction="vertical" :active="4" size="small">
            <el-step title="指令注册" description="在 main.ts 中全局注册指令" />
            <el-step title="DOM 绑定" description="监听元素的点击事件" />
            <el-step title="复制逻辑" description="使用 Clipboard API 或 execCommand" />
            <el-step title="用户反馈" description="显示复制成功/失败提示" />
          </el-steps>
          
          <el-divider />
          
          <h5>核心 API:</h5>
          <ul style="margin: 0; padding-left: 20px;">
            <li><code>navigator.clipboard.writeText()</code> - 现代浏览器</li>
            <li><code>document.execCommand('copy')</code> - 兼容旧浏览器</li>
            <li><code>el.addEventListener('click')</code> - 事件监听</li>
            <li><code>ElMessage.success()</code> - 用户提示</li>
          </ul>
        </el-col>
        
        <el-col :span="12">
          <h4>v-permission 指令实现原理</h4>
          <el-steps direction="vertical" :active="4" size="small">
            <el-step title="权限获取" description="从 Pinia/Vuex 获取当前用户权限" />
            <el-step title="权限校验" description="对比指令参数与用户权限" />
            <el-step title="DOM 操作" description="显示/隐藏/禁用元素" />
            <el-step title="响应式更新" description="权限变化时自动更新 UI" />
          </el-steps>
          
          <el-divider />
          
          <h5>控制策略:</h5>
          <ul style="margin: 0; padding-left: 20px;">
            <li><strong>隐藏模式</strong>: <code>el.style.display = 'none'</code></li>
            <li><strong>禁用模式</strong>: <code>el.disabled = true</code></li>
            <li><strong>移除模式</strong>: <code>el.parentNode?.removeChild(el)</code></li>
            <li><strong>样式模式</strong>: 添加 disabled 类名</li>
          </ul>
        </el-col>
      </el-row>
    </el-card>
    
    <!-- 使用统计 -->
    <el-card style="margin-top: 24px;">
      <template #header>
        <span>使用统计</span>
      </template>
      
      <el-row :gutter="16">
        <el-col :span="6">
          <el-statistic
            title="复制次数"
            :value="copyCount"
            suffix="次"
          />
        </el-col>
        <el-col :span="6">
          <el-statistic
            title="权限检查次数"
            :value="permissionCheckCount"
            suffix="次"
          />
        </el-col>
        <el-col :span="6">
          <el-statistic
            title="当前可见按钮"
            :value="visibleButtonCount"
            suffix="个"
          />
        </el-col>
        <el-col :span="6">
          <el-statistic
            title="指令绑定元素"
            :value="directiveElementCount"
            suffix="个"
          />
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { 
  DocumentCopy, 
  Link, 
  Delete, 
  Setting, 
  View, 
  Edit, 
  Plus, 
  Download 
} from '@element-plus/icons-vue'
import { usePermission } from '../directives'

// 使用权限功能
const { setUserRole, getUserRole, getUserPermissions } = usePermission()

// 复制相关数据
const copyText = ref('Hello Vue3 自定义指令！')
const copyCount = ref(0)

const codeSnippet = `// Vue3 自定义指令示例
app.directive('copy', {
  mounted(el, binding) {
    el.addEventListener('click', () => {
      navigator.clipboard.writeText(binding.value)
    })
  }
})`

const jsonData = {
  name: 'Vue3 指令示例',
  version: '1.0.0',
  features: ['一键复制', '权限控制', '响应式更新'],
  author: 'Vue开发者'
}

const websiteUrl = 'https://cn.vuejs.org/guide/reusability/custom-directives.html'

// 权限相关数据
const currentUserRole = ref<'admin' | 'editor' | 'viewer'>(getUserRole() as any)
const permissionCheckCount = ref(0)

// 角色显示名称
const getRoleDisplayName = (role: string) => {
  const names = {
    admin: '系统管理员',
    editor: '内容编辑者', 
    viewer: '普通访客'
  }
  return names[role as keyof typeof names] || role
}

// 角色标签类型
const getRoleTagType = (role: string) => {
  const types = {
    admin: 'danger',
    editor: 'warning',
    viewer: 'info'
  }
  return types[role as keyof typeof types] || 'default'
}

// 权限等级
const getPermissionLevel = (role: string) => {
  const levels = {
    admin: '最高权限 (Level 3)',
    editor: '编辑权限 (Level 2)',
    viewer: '只读权限 (Level 1)'
  }
  return levels[role as keyof typeof levels] || '未知'
}

// 可用功能
const getAvailableFeatures = (role: string) => {
  const features = {
    admin: ['用户管理', '系统设置', '内容编辑', '数据查看'],
    editor: ['内容编辑', '文章创建', '数据查看'],
    viewer: ['内容查看', '资料下载']
  }
  return features[role as keyof typeof features] || []
}

// 可见按钮数量 (模拟计算)
const visibleButtonCount = computed(() => {
  const counts = {
    admin: 8,
    editor: 5,
    viewer: 2
  }
  return counts[currentUserRole.value]
})

// 指令绑定元素数量 (模拟)
const directiveElementCount = ref(12)

// 处理角色变化
const handleRoleChange = (role: string) => {
  permissionCheckCount.value++
  setUserRole(role)
  currentUserRole.value = role as any
  console.log('角色切换到:', role)
  console.log('当前权限:', getUserPermissions())
}

// 增加复制计数 (这个函数会被指令调用)
const incrementCopyCount = () => {
  copyCount.value++
}

// 权限变化监听
const handlePermissionChange = () => {
  permissionCheckCount.value++
}

// 暴露给全局，供指令使用
;(window as any).incrementCopyCount = incrementCopyCount

onMounted(() => {
  // 监听权限变化事件
  document.addEventListener('permission-change', handlePermissionChange)
})

onUnmounted(() => {
  // 清理事件监听
  document.removeEventListener('permission-change', handlePermissionChange)
})
</script>

<style scoped>
.directive-demo {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.copy-demo-section,
.permission-demo-section {
  padding: 0;
}

.demo-item {
  padding: 16px;
  background: #fafbfc;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  margin-bottom: 16px;
}

.demo-item h5 {
  margin: 0 0 12px 0;
  color: #303133;
  font-weight: 600;
}

.code-block,
.json-block {
  position: relative;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  padding: 16px;
  margin: 8px 0;
  cursor: pointer;
  transition: all 0.2s ease;
}

.code-block:hover,
.json-block:hover {
  background: #e9ecef;
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}

.code-block pre,
.json-block pre {
  margin: 0;
  font-family: 'Monaco', 'Menlo', 'Consolas', monospace;
  font-size: 13px;
  line-height: 1.5;
  color: #24292e;
}

.copy-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  opacity: 0.7;
  transition: opacity 0.2s ease;
}

.code-block:hover .copy-btn,
.json-block:hover .copy-btn {
  opacity: 1;
}

.el-descriptions {
  margin-top: 12px;
}

/* 权限按钮样式 */
.demo-item .el-button[disabled] {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 隐藏的按钮样式 */
.demo-item .el-button.v-permission-hidden {
  display: none;
}
</style>
