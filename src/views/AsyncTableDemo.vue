<template>
  <div class="async-table-demo">
    <el-card>
      <template #header>
        <div class="demo-header">
          <h2>🚀 动态表格异步数据处理演示</h2>
          <el-space>
            <el-tag type="info">演示JSON回调函数中的服务请求</el-tag>
            <el-tag type="success">数据更新后自动重新渲染</el-tag>
          </el-space>
        </div>
      </template>
      
      <!-- 动态表格 -->
      <DynamicTable 
        :config="tableConfig"
        @pageChange="handlePageChange"
        @search="handleSearch"
      />
      
      <!-- 新增用户对话框 -->
      <el-dialog
        v-model="showAddDialog"
        title="新增用户"
        width="500px"
        :before-close="handleDialogClose"
      >
        <DynamicForm
          :config="userFormConfig"
          @submit="handleAddUser"
          @reset="handleFormReset"
        />
      </el-dialog>
      
      <!-- 编辑用户对话框 -->
      <el-dialog
        v-model="showEditDialog"
        title="编辑用户"
        width="500px"
        :before-close="handleDialogClose"
      >
        <DynamicForm
          :config="editFormConfig"
          @submit="handleEditUser"
          @reset="handleFormReset"
        />
      </el-dialog>
      
    </el-card>
    
    <!-- 操作日志 -->
    <el-card style="margin-top: 20px;">
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h3>📝 操作日志 (展示数据更新流程)</h3>
          <el-button size="small" @click="operationLogs = []">清空日志</el-button>
        </div>
      </template>
      
      <div class="logs-container">
        <div
          v-for="(log, index) in operationLogs"
          :key="index"
          class="log-item"
          :class="`log-${log.type}`"
        >
          <el-icon class="log-icon">
            <component :is="getLogIcon(log.type)" />
          </el-icon>
          <span class="log-time">{{ log.time }}</span>
          <span class="log-message">{{ log.message }}</span>
        </div>
        
        <div v-if="operationLogs.length === 0" class="empty-logs">
          <el-empty description="暂无操作日志" />
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  InfoFilled, SuccessFilled, WarningFilled, CircleCloseFilled 
} from '@element-plus/icons-vue'
import DynamicTable from '../components/DynamicTable.vue'
import DynamicForm from '../components/DynamicForm.vue'
import type { DynamicTableConfig, DynamicFormConfig } from '../types/dynamic-components'
import { UserService, type User, type UserCreateRequest, type UserUpdateRequest } from '../api/user'

// 🏗️ 状态管理
const users = ref<User[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const searchValue = ref('')
const showAddDialog = ref(false)
const showEditDialog = ref(false)
const currentEditUser = ref<User | null>(null)
const operationLogs = ref<Array<{
  type: 'info' | 'success' | 'warning' | 'error'
  time: string
  message: string
}>>([])

// 📝 添加操作日志
const addLog = (type: 'info' | 'success' | 'warning' | 'error', message: string) => {
  operationLogs.value.unshift({
    type,
    time: new Date().toLocaleTimeString(),
    message
  })
  
  // 保持日志数量在合理范围内
  if (operationLogs.value.length > 20) {
    operationLogs.value = operationLogs.value.slice(0, 20)
  }
}

const getLogIcon = (type: string) => {
  const iconMap = {
    info: InfoFilled,
    success: SuccessFilled,
    warning: WarningFilled,
    error: CircleCloseFilled
  }
  return iconMap[type as keyof typeof iconMap] || InfoFilled
}

// 🔄 数据加载函数 - 核心数据更新机制
const loadUsers = async (showLoading = true) => {
  try {
    if (showLoading) {
      loading.value = true
      addLog('info', '开始加载用户数据...')
    }
    
    // 🚀 调用API服务
    const response = await UserService.getUsers({
      page: currentPage.value,
      pageSize: pageSize.value,
      search: searchValue.value
    })
    
    // ✅ 更新响应式数据 - 这里是关键！
    users.value = response.data
    total.value = response.total
    
    // 📊 更新表格配置中的数据 - 触发重新渲染
    tableConfig.data = response.data
    tableConfig.loading = false
    
    addLog('success', `成功加载 ${response.data.length} 条用户数据，总计 ${response.total} 条`)
    
  } catch (error) {
    addLog('error', `加载用户数据失败: ${error}`)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 🎯 JSON回调函数 - 在这里处理服务请求！
const tableConfig: DynamicTableConfig = reactive({
  title: '用户管理系统 - 异步数据处理演示',
  data: users.value, // 初始数据
  loading: false,
  border: true,
  stripe: true,
  selection: { enabled: true, type: 'checkbox' },
  search: {
    enabled: true,
    placeholder: '搜索用户姓名、邮箱、部门...',
    fields: ['name', 'email', 'department']
  },
  
  // 🛠️ 工具栏回调函数 - 在这里处理服务请求
  toolbar: {
    // ➕ 新增用户
    add: {
      label: '新增用户',
      onClick: async () => {
        addLog('info', '点击新增用户按钮')
        showAddDialog.value = true
      }
    },
    
    // 🗑️ 批量删除
    delete: {
      label: '批量删除',
      onClick: async (selectedRows: User[]) => {
        try {
          addLog('info', `准备批量删除 ${selectedRows.length} 个用户`)
          
          // 🚀 调用批量删除API
          const ids = selectedRows.map(row => row.id)
          await UserService.batchDeleteUsers(ids)
          
          addLog('success', `成功删除 ${selectedRows.length} 个用户`)
          ElMessage.success(`成功删除 ${selectedRows.length} 个用户`)
          
          // 🔄 重新加载数据 - 触发表格重新渲染
          await loadUsers(false)
          
        } catch (error) {
          addLog('error', `批量删除失败: ${error}`)
          ElMessage.error('删除失败')
        }
      }
    },
    
    // 🔄 刷新数据
    custom: [
      {
        label: '刷新数据',
        type: 'info',
        onClick: async () => {
          addLog('info', '手动刷新数据')
          await loadUsers()
        }
      }
    ]
  },
  
  columns: [
    { key: 'id', label: 'ID', width: 80, sortable: true },
    {
      key: 'avatar',
      label: '头像',
      type: 'image',
      width: 80,
      align: 'center'
    },
    { key: 'name', label: '姓名', width: 120, sortable: true },
    { key: 'email', label: '邮箱', type: 'link', minWidth: 200 },
    { key: 'age', label: '年龄', width: 80, align: 'center' },
    { key: 'department', label: '部门', width: 120 },
    {
      key: 'role',
      label: '角色',
      type: 'tag',
      width: 100,
      align: 'center',
      tagColors: {
        admin: 'danger',
        editor: 'warning',
        user: 'success'
      }
    },
    {
      key: 'status',
      label: '状态',
      type: 'tag',
      width: 80,
      align: 'center',
      tagColors: {
        active: 'success',
        inactive: 'info'
      },
      formatter: (row: User) => row.status === 'active' ? '激活' : '禁用'
    },
    {
      key: 'createTime',
      label: '创建时间',
      type: 'date',
      width: 140,
      sortable: true
    },
    {
      key: 'operation',
      label: '操作',
      type: 'operation',
      width: 220,
      fixed: 'right',
      operations: [
        // 👀 查看用户
        {
          label: '查看',
          type: 'primary',
          icon: 'View',
          onClick: async (row: User) => {
            addLog('info', `查看用户: ${row.name}`)
            ElMessage.info(`查看用户：${row.name}`)
          }
        },
        
        // ✏️ 编辑用户  
        {
          label: '编辑',
          type: 'warning',
          icon: 'Edit',
          onClick: async (row: User) => {
            addLog('info', `准备编辑用户: ${row.name}`)
            currentEditUser.value = { ...row }
            showEditDialog.value = true
          }
        },
        
        // 🔄 切换状态
        {
          label: '状态',
          type: 'info',
          icon: 'Switch',
          onClick: async (row: User) => {
            try {
              const newStatus = row.status === 'active' ? 'inactive' : 'active'
              addLog('info', `切换用户 ${row.name} 状态: ${row.status} → ${newStatus}`)
              
              // 🚀 调用API切换状态
              await UserService.toggleUserStatus(row.id, newStatus)
              
              addLog('success', `成功切换用户 ${row.name} 状态`)
              ElMessage.success(`已${newStatus === 'active' ? '激活' : '禁用'}用户`)
              
              // 🔄 重新加载数据
              await loadUsers(false)
              
            } catch (error) {
              addLog('error', `切换用户状态失败: ${error}`)
              ElMessage.error('操作失败')
            }
          }
        },
        
        // 🗑️ 删除用户
        {
          label: '删除',
          type: 'danger',
          icon: 'Delete',
          onClick: async (row: User) => {
            try {
              await ElMessageBox.confirm(
                `确定要删除用户 "${row.name}" 吗？`,
                '删除确认',
                { type: 'warning' }
              )
              
              addLog('info', `准备删除用户: ${row.name}`)
              
              // 🚀 调用删除API
              await UserService.deleteUser(row.id)
              
              addLog('success', `成功删除用户: ${row.name}`)
              ElMessage.success(`成功删除用户：${row.name}`)
              
              // 🔄 重新加载数据
              await loadUsers(false)
              
            } catch (error) {
              if (error !== 'cancel') {
                addLog('error', `删除用户失败: ${error}`)
                ElMessage.error('删除失败')
              }
            }
          },
          show: (row: User) => row.role !== 'admin' // 管理员不能删除
        }
      ]
    }
  ],
  
  pagination: {
    enabled: true,
    pageSize: pageSize.value,
    total: total.value,
    currentPage: currentPage.value
  }
})

// 📋 新增用户表单配置
const userFormConfig: DynamicFormConfig = reactive({
  title: '用户信息',
  fields: [
    {
      key: 'name',
      label: '姓名',
      type: 'input',
      required: true,
      placeholder: '请输入用户姓名'
    },
    {
      key: 'email', 
      label: '邮箱',
      type: 'input',
      required: true,
      placeholder: '请输入邮箱地址',
      rules: [
        { type: 'email', message: '请输入正确的邮箱地址' }
      ]
    },
    {
      key: 'age',
      label: '年龄',
      type: 'number',
      required: true,
      placeholder: '请输入年龄'
    },
    {
      key: 'department',
      label: '部门',
      type: 'select',
      required: true,
      options: [
        { label: 'IT部门', value: 'IT部门' },
        { label: '财务部门', value: '财务部门' },
        { label: '市场部门', value: '市场部门' },
        { label: '人事部门', value: '人事部门' }
      ]
    },
    {
      key: 'role',
      label: '角色',
      type: 'radio',
      required: true,
      options: [
        { label: '管理员', value: 'admin' },
        { label: '编辑者', value: 'editor' },
        { label: '普通用户', value: 'user' }
      ]
    }
  ]
})

// 📝 编辑用户表单配置
const editFormConfig = computed(() => ({
  ...userFormConfig,
  title: '编辑用户信息'
}))

// 🎯 事件处理函数
const handlePageChange = async (page: number, size: number) => {
  currentPage.value = page
  pageSize.value = size
  addLog('info', `切换到第 ${page} 页，每页 ${size} 条`)
  await loadUsers()
}

const handleSearch = async (searchTerm: string) => {
  searchValue.value = searchTerm
  currentPage.value = 1
  addLog('info', `搜索用户: "${searchTerm}"`)
  await loadUsers()
}

const handleAddUser = async (formData: UserCreateRequest, isValid: boolean) => {
  if (!isValid) {
    addLog('warning', '表单验证失败，无法创建用户')
    return
  }
  
  try {
    addLog('info', `准备创建用户: ${formData.name}`)
    
    // 🚀 调用创建API
    const newUser = await UserService.createUser(formData)
    
    addLog('success', `成功创建用户: ${newUser.name}`)
    ElMessage.success(`成功创建用户：${newUser.name}`)
    
    showAddDialog.value = false
    
    // 🔄 重新加载数据
    await loadUsers(false)
    
  } catch (error) {
    addLog('error', `创建用户失败: ${error}`)
    ElMessage.error('创建用户失败')
  }
}

const handleEditUser = async (formData: UserUpdateRequest, isValid: boolean) => {
  if (!isValid || !currentEditUser.value) {
    addLog('warning', '表单验证失败或用户信息缺失')
    return
  }
  
  try {
    const updateData = { ...formData, id: currentEditUser.value.id }
    addLog('info', `准备更新用户: ${updateData.name}`)
    
    // 🚀 调用更新API
    const updatedUser = await UserService.updateUser(updateData)
    
    addLog('success', `成功更新用户: ${updatedUser.name}`)
    ElMessage.success(`成功更新用户：${updatedUser.name}`)
    
    showEditDialog.value = false
    
    // 🔄 重新加载数据
    await loadUsers(false)
    
  } catch (error) {
    addLog('error', `更新用户失败: ${error}`)
    ElMessage.error('更新用户失败')
  }
}

const handleDialogClose = () => {
  showAddDialog.value = false
  showEditDialog.value = false
  currentEditUser.value = null
}

const handleFormReset = () => {
  addLog('info', '重置表单数据')
}

// 🚀 初始化加载
onMounted(async () => {
  addLog('info', '组件初始化，开始加载数据')
  await loadUsers()
})
</script>

<style scoped>
.async-table-demo {
  padding: 20px;
}

.demo-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.demo-header h2 {
  margin: 0;
  color: #2c3e50;
}

.logs-container {
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  background: #fafafa;
}

.log-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.2s;
}

.log-item:hover {
  background-color: #f5f7fa;
}

.log-item:last-child {
  border-bottom: none;
}

.log-icon {
  margin-right: 8px;
  font-size: 16px;
}

.log-time {
  font-size: 12px;
  color: #909399;
  margin-right: 12px;
  min-width: 80px;
}

.log-message {
  flex: 1;
  font-size: 13px;
}

.log-info {
  color: #409eff;
}

.log-success {
  color: #67c23a;
}

.log-warning {
  color: #e6a23c;
}

.log-error {
  color: #f56c6c;
}

.empty-logs {
  padding: 40px;
  text-align: center;
}
</style>
