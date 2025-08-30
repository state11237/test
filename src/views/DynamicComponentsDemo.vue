<template>
  <div class="dynamic-components-demo">
    <el-row :gutter="20">
      <!-- 左侧：动态表单 -->
      <el-col :span="10">
        <el-card header="动态表单配置">
          <DynamicForm 
            :config="formConfig" 
            @submit="handleFormSubmit"
            @change="handleFormChange"
          />
        </el-card>
      </el-col>
      
      <!-- 右侧：动态表格 -->
      <el-col :span="14">
        <DynamicTable 
          :config="tableConfig"
          :show-data-preview="showDataPreview"
          @selection-change="handleSelectionChange"
          @sort-change="handleSortChange"
          @page-change="handlePageChange"
        />
      </el-col>
    </el-row>
    
    <!-- 底部：配置展示 -->
    <el-row style="margin-top: 20px;">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>配置代码展示</span>
              <el-space>
                <el-switch
                  v-model="showDataPreview"
                  active-text="显示数据预览"
                />
                <el-button 
                  size="small" 
                  type="primary" 
                  @click="showConfigCode = !showConfigCode"
                >
                  {{ showConfigCode ? '隐藏' : '显示' }}配置代码
                </el-button>
              </el-space>
            </div>
          </template>
          
          <div v-if="showConfigCode" class="config-code">
            <el-tabs v-model="activeTab">
              <el-tab-pane label="表单配置" name="form">
                <el-input
                  v-model="formConfigCode"
                  type="textarea"
                  :rows="15"
                  readonly
                  style="font-family: 'Courier New', monospace; font-size: 12px;"
                />
              </el-tab-pane>
              
              <el-tab-pane label="表格配置" name="table">
                <el-input
                  v-model="tableConfigCode"
                  type="textarea"
                  :rows="15"
                  readonly
                  style="font-family: 'Courier New', monospace; font-size: 12px;"
                />
              </el-tab-pane>
              
              <el-tab-pane label="使用示例" name="usage">
                <div class="usage-example">
                  <h4>1. 基础使用</h4>
                  <pre><code>&lt;template&gt;
  &lt;DynamicForm 
    :config="formConfig" 
    @submit="handleSubmit"
    @change="handleChange"
  /&gt;
  
  &lt;DynamicTable 
    :config="tableConfig"
    @selection-change="handleSelectionChange"
  /&gt;
&lt;/template&gt;</code></pre>

                  <h4>2. 核心原理</h4>
                  <ul>
                    <li><strong>JSON驱动</strong>：通过配置对象描述表单和表格结构</li>
                    <li><strong>类型安全</strong>：使用TypeScript接口确保配置正确性</li>
                    <li><strong>动态渲染</strong>：基于配置动态生成组件</li>
                    <li><strong>事件通信</strong>：通过emit向父组件传递事件</li>
                    <li><strong>插槽扩展</strong>：支持自定义渲染和操作</li>
                  </ul>

                  <h4>3. 学习要点</h4>
                  <ul>
                    <li><strong>组件设计</strong>：如何设计通用的配置式组件</li>
                    <li><strong>配置管理</strong>：复杂配置对象的设计和管理</li>
                    <li><strong>动态组件</strong>：Vue的动态组件渲染机制</li>
                    <li><strong>表单验证</strong>：动态表单的验证策略</li>
                    <li><strong>状态管理</strong>：组件内部状态的管理</li>
                  </ul>
                </div>
              </el-tab-pane>
            </el-tabs>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import DynamicForm from '../components/DynamicForm.vue'
import DynamicTable from '../components/DynamicTable.vue'
import type { DynamicFormConfig, DynamicTableConfig } from '../types/dynamic-components'

// 响应式数据
const showConfigCode = ref(false)
const showDataPreview = ref(false)
const activeTab = ref('form')

// 用户数据
const users = ref([
  {
    id: 1,
    name: '张三',
    email: 'zhangsan@example.com',
    role: 'admin',
    status: 'active',
    age: 28,
    department: 'IT部门',
    createTime: '2023-01-15',
    avatar: 'https://via.placeholder.com/50'
  },
  {
    id: 2,
    name: '李四',
    email: 'lisi@example.com',
    role: 'user',
    status: 'inactive',
    age: 32,
    department: '财务部门',
    createTime: '2023-02-20',
    avatar: 'https://via.placeholder.com/50'
  },
  {
    id: 3,
    name: '王五',
    email: 'wangwu@example.com',
    role: 'editor',
    status: 'active',
    age: 25,
    department: '市场部门',
    createTime: '2023-03-10',
    avatar: 'https://via.placeholder.com/50'
  },
  {
    id: 4,
    name: '赵六',
    email: 'zhaoliu@example.com',
    role: 'user',
    status: 'active',
    age: 30,
    department: '人事部门',
    createTime: '2023-04-05',
    avatar: 'https://via.placeholder.com/50'
  },
  {
    id: 5,
    name: '钱七',
    email: 'qianqi@example.com',
    role: 'admin',
    status: 'inactive',
    age: 35,
    department: 'IT部门',
    createTime: '2023-05-12',
    avatar: 'https://via.placeholder.com/50'
  }
])

// 表单配置
const formConfig: DynamicFormConfig = reactive({
  title: '用户信息表单',
  labelWidth: '100px',
  size: 'default',
  fields: [
    {
      key: 'name',
      label: '姓名',
      type: 'input',
      placeholder: '请输入姓名',
      required: true,
      rules: [
        { required: true, message: '请输入姓名', trigger: 'blur' },
        { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
      ]
    },
    {
      key: 'email',
      label: '邮箱',
      type: 'input',
      placeholder: '请输入邮箱地址',
      required: true,
      rules: [
        { required: true, message: '请输入邮箱地址', trigger: 'blur' },
        { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
      ]
    },
    {
      key: 'age',
      label: '年龄',
      type: 'number',
      placeholder: '请输入年龄',
      min: 18,
      max: 65,
      required: true
    },
    {
      key: 'department',
      label: '部门',
      type: 'select',
      placeholder: '请选择部门',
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
    },
    {
      key: 'status',
      label: '状态',
      type: 'switch',
      activeValue: 'active',
      inactiveValue: 'inactive',
      activeText: '激活',
      inactiveText: '禁用'
    },
    {
      key: 'permissions',
      label: '权限',
      type: 'checkbox',
      options: [
        { label: '查看', value: 'view' },
        { label: '编辑', value: 'edit' },
        { label: '删除', value: 'delete' },
        { label: '管理', value: 'manage' }
      ]
    },
    {
      key: 'bio',
      label: '个人简介',
      type: 'textarea',
      placeholder: '请输入个人简介',
      rows: 3
    }
  ],
  buttons: {
    submit: {
      label: '提交',
      type: 'primary'
    },
    reset: {
      label: '重置',
      type: 'default'
    }
  }
})

// 表格配置
const tableConfig: DynamicTableConfig = reactive({
  title: '用户管理表格',
  data: users.value,
  loading: false,
  border: true,
  stripe: true,
  size: 'default',
  selection: {
    enabled: true,
    type: 'checkbox'
  },
  search: {
    enabled: true,
    placeholder: '搜索用户姓名、邮箱...',
    fields: ['name', 'email', 'department']
  },
  toolbar: {
    add: {
      label: '新增用户',
      onClick: () => {
        ElMessage.success('点击了新增用户按钮')
      }
    },
    delete: {
      label: '批量删除',
      onClick: (selectedRows: any[]) => {
        ElMessage.success(`删除了 ${selectedRows.length} 个用户`)
      }
    },
    export: {
      label: '导出数据',
      onClick: (data: any[]) => {
        ElMessage.success(`导出了 ${data.length} 条数据`)
      }
    },
    custom: [
      {
        label: '刷新数据',
        type: 'info',
        onClick: () => {
          ElMessage.success('数据已刷新')
        }
      }
    ]
  },
  columns: [
    {
      key: 'id',
      label: 'ID',
      width: 80,
      sortable: true
    },
    {
      key: 'avatar',
      label: '头像',
      type: 'image',
      width: 80,
      align: 'center'
    },
    {
      key: 'name',
      label: '姓名',
      width: 120,
      sortable: true
    },
    {
      key: 'email',
      label: '邮箱',
      type: 'link',
      minWidth: 200
    },
    {
      key: 'age',
      label: '年龄',
      type: 'number',
      width: 80,
      sortable: true,
      align: 'center'
    },
    {
      key: 'department',
      label: '部门',
      width: 120
    },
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
      formatter: (row) => row.status === 'active' ? '激活' : '禁用'
    },
    {
      key: 'createTime',
      label: '创建时间',
      type: 'date',
      width: 120,
      sortable: true
    },
    {
      key: 'operation',
      label: '操作',
      type: 'operation',
      width: 200,
      fixed: 'right',
      operations: [
        {
          label: '查看',
          type: 'primary',
          icon: 'View',
          onClick: (row) => {
            ElMessage.info(`查看用户：${row.name}`)
          }
        },
        {
          label: '编辑',
          type: 'warning',
          icon: 'Edit',
          onClick: (row) => {
            ElMessage.info(`编辑用户：${row.name}`)
          }
        },
        {
          label: '删除',
          type: 'danger',
          icon: 'Delete',
          onClick: (row) => {
            ElMessage.error(`删除用户：${row.name}`)
          },
          show: (row) => row.role !== 'admin' // 管理员不显示删除按钮
        }
      ]
    }
  ],
  pagination: {
    enabled: true,
    pageSize: 3,
    pageSizes: [3, 5, 10, 20],
    layout: 'total, sizes, prev, pager, next, jumper'
  }
})

// 计算属性：格式化配置代码
const formConfigCode = computed(() => {
  return JSON.stringify(formConfig, null, 2)
})

const tableConfigCode = computed(() => {
  const config = { ...tableConfig }
  // 移除函数，因为JSON.stringify无法序列化函数
  return JSON.stringify(config, (key, value) => {
    if (typeof value === 'function') {
      return '[Function]'
    }
    return value
  }, 2)
})

// 事件处理
const handleFormSubmit = (formData: any) => {
  console.log('表单提交数据：', formData)
  
  // 添加到表格数据
  const newUser = {
    id: users.value.length + 1,
    ...formData,
    createTime: new Date().toISOString().split('T')[0],
    avatar: 'https://via.placeholder.com/50'
  }
  
  users.value.push(newUser)
  tableConfig.data = users.value
  
  ElMessage.success('用户添加成功！')
}

const handleFormChange = (field: string, value: any) => {
  console.log('表单字段变化：', field, value)
}

const handleSelectionChange = (selection: any[]) => {
  console.log('表格选择变化：', selection)
}

const handleSortChange = (sort: { prop: string; order: string }) => {
  console.log('表格排序变化：', sort)
}

const handlePageChange = (page: number, pageSize: number) => {
  console.log('分页变化：', page, pageSize)
}
</script>

<style scoped>
.dynamic-components-demo {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.config-code {
  margin-top: 16px;
}

.usage-example {
  padding: 16px;
}

.usage-example h4 {
  color: #303133;
  margin: 16px 0 8px 0;
}

.usage-example pre {
  background: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1.5;
  overflow-x: auto;
}

.usage-example ul {
  padding-left: 20px;
}

.usage-example li {
  margin: 8px 0;
  line-height: 1.6;
}

.usage-example strong {
  color: #409eff;
}
</style>
