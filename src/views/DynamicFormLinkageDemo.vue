<template>
  <div class="linkage-demo">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>动态表单联动示例</span>
          <el-tag type="info">部门-角色联动</el-tag>
        </div>
      </template>

      <!-- 动态表单 -->
      <DynamicForm 
        :config="formConfig" 
        v-model="formData"
        :show-preview="true"
        @submit="handleSubmit"
        @fieldChange="handleFieldChange"
      />
    </el-card>

    <!-- 联动规则说明 -->
    <el-card style="margin-top: 20px;">
      <template #header>
        <span>联动规则说明</span>
      </template>
      
      <el-descriptions :column="1" border>
        <el-descriptions-item label="IT部门">
          <el-tag type="primary">管理者</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="财务部门">
          <el-tag type="primary">管理者</el-tag>
          <el-tag type="success" style="margin-left: 8px;">编辑者</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="市场部门">
          <el-tag type="primary">管理者</el-tag>
          <el-tag type="success" style="margin-left: 8px;">编辑者</el-tag>
          <el-tag type="info" style="margin-left: 8px;">普通用户</el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import DynamicForm from '../components/DynamicForm.vue'
import type { DynamicFormConfig, OptionItem } from '../types/dynamic-components'

// 表单数据
const formData = ref({})

// 部门选项
const departmentOptions: OptionItem[] = [
  { label: 'IT部门', value: 'it' },
  { label: '财务部门', value: 'finance' },
  { label: '市场部门', value: 'marketing' }
]

// 根据部门动态获取角色选项
const getRoleOptions = (formData: any): OptionItem[] => {
  const department = formData.department
  
  switch (department) {
    case 'it':
      return [
        { label: '管理者', value: 'manager' }
      ]
    case 'finance':
      return [
        { label: '管理者', value: 'manager' },
        { label: '编辑者', value: 'editor' }
      ]
    case 'marketing':
      return [
        { label: '管理者', value: 'manager' },
        { label: '编辑者', value: 'editor' },
        { label: '普通用户', value: 'user' }
      ]
    default:
      return []
  }
}

// 表单配置
const formConfig: DynamicFormConfig = {
  title: "员工信息表单（联动示例）",
  fields: [
    {
      key: "name",
      label: "员工姓名",
      type: "input",
      required: true,
      placeholder: "请输入员工姓名",
      col: { span: 12 }
    },
    {
      key: "employeeId",
      label: "员工编号",
      type: "input",
      required: true,
      placeholder: "请输入员工编号",
      col: { span: 12 }
    },
    {
      key: "department",
      label: "所属部门",
      type: "select",
      required: true,
      placeholder: "请选择部门",
      options: departmentOptions,
      col: { span: 12 }
    },
    {
      key: "role",
      label: "角色权限",
      type: "radio",
      required: true,
      col: { span: 12 },
      props: {
        getDynamicOptions: getRoleOptions  // 使用动态选项函数
      },
      show: (form) => !!form.department  // 只有选择了部门才显示角色
    },
    {
      key: "email",
      label: "邮箱地址",
      type: "input",
      required: true,
      placeholder: "请输入邮箱地址",
      col: { span: 12 }
    },
    {
      key: "phone",
      label: "联系电话",
      type: "input",
      placeholder: "请输入联系电话",
      col: { span: 12 }
    },
    {
      key: "startDate",
      label: "入职日期",
      type: "date",
      required: true,
      placeholder: "请选择入职日期",
      col: { span: 12 },
      props: {
        type: "date",
        format: "YYYY-MM-DD",
        valueFormat: "YYYY-MM-DD"
      }
    },
    {
      key: "isActive",
      label: "账户状态",
      type: "switch",
      defaultValue: true,
      col: { span: 12 },
      props: {
        activeText: "启用",
        inactiveText: "禁用"
      }
    },
    {
      key: "description",
      label: "个人描述",
      type: "textarea",
      placeholder: "请输入个人描述",
      props: {
        rows: 3,
        maxlength: 200,
        showWordLimit: true
      }
    }
  ],
  layout: {
    labelWidth: "100px",
    labelPosition: "right",
    size: "default"
  },
  actions: {
    submit: {
      label: "保存员工信息",
      type: "primary"
    },
    reset: {
      label: "重置表单"
    }
  }
}

// 处理表单提交
const handleSubmit = (data: any, valid: boolean) => {
  console.log('表单提交:', { data, valid })
  
  if (valid) {
    ElMessage.success('员工信息保存成功！')
    console.log('提交的数据:', data)
  } else {
    ElMessage.error('表单验证失败，请检查输入！')
  }
}

// 处理字段变化
const handleFieldChange = (field: string, value: any, formData: any) => {
  console.log(`字段 ${field} 变化:`, value)
  
  if (field === 'department') {
    ElMessage.info(`已选择 ${getDepartmentLabel(value)}，角色选项已更新`)
  }
}

// 获取部门标签
const getDepartmentLabel = (value: string): string => {
  const department = departmentOptions.find(d => d.value === value)
  return department ? department.label : value
}
</script>

<style scoped>
.linkage-demo {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

:deep(.el-descriptions-item__label) {
  font-weight: 600;
}
</style>
