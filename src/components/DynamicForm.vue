<template>
  <div class="dynamic-form">
    <!-- 表单标题 -->
    <div v-if="config.title" class="form-title">
      <h3>{{ config.title }}</h3>
      <el-divider />
    </div>

    <!-- 动态表单 -->
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      :label-width="config.layout?.labelWidth || '120px'"
      :label-position="config.layout?.labelPosition || 'right'"
      :inline="config.layout?.inline || false"
      :size="config.layout?.size || 'default'"
    >
      <el-row :gutter="20">
        <template v-for="field in visibleFields" :key="field.key">
          <el-col 
            :span="field.col?.span || (config.layout?.inline ? undefined : 24)"
            :offset="field.col?.offset"
            :push="field.col?.push"
            :pull="field.col?.pull"
          >
            <el-form-item 
              :label="field.label" 
              :prop="field.key"
              :style="field.style"
            >
              <!-- 文本输入框 -->
              <el-input
                v-if="field.type === 'input'"
                v-model="formData[field.key]"
                :placeholder="field.placeholder"
                :disabled="field.disabled"
                :clearable="field.props?.clearable !== false"
                :show-password="field.props?.showPassword"
                :maxlength="field.props?.maxlength"
                :minlength="field.props?.minlength"
              />

              <!-- 数字输入框 -->
              <el-input-number
                v-else-if="field.type === 'number'"
                v-model="formData[field.key]"
                :disabled="field.disabled"
                :min="field.props?.min"
                :max="field.props?.max"
                :step="field.props?.step || 1"
                :precision="field.props?.precision"
                style="width: 100%"
              />

              <!-- 文本域 -->
              <el-input
                v-else-if="field.type === 'textarea'"
                v-model="formData[field.key]"
                type="textarea"
                :placeholder="field.placeholder"
                :disabled="field.disabled"
                :rows="field.props?.rows || 3"
                :maxlength="field.props?.maxlength"
                :show-word-limit="field.props?.showWordLimit"
              />

              <!-- 选择器 -->
              <el-select
                v-else-if="field.type === 'select'"
                v-model="formData[field.key]"
                :placeholder="field.placeholder"
                :disabled="field.disabled"
                :multiple="field.props?.multiple"
                :clearable="field.props?.clearable !== false"
                :filterable="field.props?.filterable"
                style="width: 100%"
                @change="handleSelectChange(field.key, $event)"
              >
                <el-option
                  v-for="option in getDynamicOptions(field)"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                  :disabled="option.disabled"
                />
              </el-select>

              <!-- 日期选择器 -->
              <el-date-picker
                v-else-if="field.type === 'date'"
                v-model="formData[field.key]"
                :type="field.props?.type || 'date'"
                :placeholder="field.placeholder"
                :disabled="field.disabled"
                :clearable="field.props?.clearable !== false"
                :format="field.props?.format"
                :value-format="field.props?.valueFormat"
                style="width: 100%"
              />

              <!-- 开关 -->
              <el-switch
                v-else-if="field.type === 'switch'"
                v-model="formData[field.key]"
                :disabled="field.disabled"
                :active-text="field.props?.activeText"
                :inactive-text="field.props?.inactiveText"
                :active-value="field.props?.activeValue !== undefined ? field.props.activeValue : true"
                :inactive-value="field.props?.inactiveValue !== undefined ? field.props.inactiveValue : false"
              />

              <!-- 单选框组 -->
              <el-radio-group
                v-else-if="field.type === 'radio'"
                v-model="formData[field.key]"
                :disabled="field.disabled"
                @change="handleSelectChange(field.key, $event)"
              >
                <el-radio
                  v-for="option in getDynamicOptions(field)"
                  :key="option.value"
                  :label="option.value"
                  :disabled="option.disabled"
                >
                  {{ option.label }}
                </el-radio>
              </el-radio-group>

              <!-- 多选框组 -->
              <el-checkbox-group
                v-else-if="field.type === 'checkbox'"
                v-model="formData[field.key]"
                :disabled="field.disabled"
              >
                <el-checkbox
                  v-for="option in field.options"
                  :key="option.value"
                  :label="option.value"
                  :disabled="option.disabled"
                >
                  {{ option.label }}
                </el-checkbox>
              </el-checkbox-group>

              <!-- 文件上传 -->
              <el-upload
                v-else-if="field.type === 'upload'"
                :action="field.props?.action || '#'"
                :auto-upload="field.props?.autoUpload !== false"
                :multiple="field.props?.multiple"
                :limit="field.props?.limit"
                :accept="field.props?.accept"
                :disabled="field.disabled"
                :file-list="formData[field.key] || []"
                @change="handleUploadChange($event, field.key)"
              >
                <el-button type="primary">
                  <el-icon><Upload /></el-icon>
                  {{ field.props?.buttonText || '选择文件' }}
                </el-button>
                <template #tip>
                  <div v-if="field.props?.tip" class="el-upload__tip">
                    {{ field.props.tip }}
                  </div>
                </template>
              </el-upload>
            </el-form-item>
          </el-col>
        </template>
      </el-row>

      <!-- 表单操作按钮 -->
      <el-form-item v-if="config.actions" class="form-actions">
        <el-space>
          <!-- 提交按钮 -->
          <el-button
            v-if="config.actions.submit"
            :type="config.actions.submit.type || 'primary'"
            :loading="config.actions.submit.loading"
            @click="handleSubmit"
          >
            {{ config.actions.submit.label || '提交' }}
          </el-button>

          <!-- 重置按钮 -->
          <el-button
            v-if="config.actions.reset"
            :type="config.actions.reset.type || 'default'"
            @click="handleReset"
          >
            {{ config.actions.reset.label || '重置' }}
          </el-button>

          <!-- 自定义按钮 -->
          <el-button
            v-for="(action, index) in config.actions.custom"
            :key="index"
            :type="action.type || 'default'"
            @click="action.onClick(formData)"
          >
            {{ action.label }}
          </el-button>
        </el-space>
      </el-form-item>
    </el-form>

    <!-- 表单数据预览 -->
    <el-card v-if="showPreview" class="form-preview" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>表单数据预览</span>
          <el-button size="small" @click="showPreview = false">隐藏</el-button>
        </div>
      </template>
      <pre>{{ JSON.stringify(formData, null, 2) }}</pre>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Upload } from '@element-plus/icons-vue'
import type { FormInstance } from 'element-plus'
import type { DynamicFormConfig, FormFieldConfig } from '../types/dynamic-components'

interface Props {
  config: DynamicFormConfig
  modelValue?: any
  showPreview?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: any): void
  (e: 'submit', value: any, valid: boolean): void
  (e: 'reset', value: any): void
  (e: 'fieldChange', field: string, value: any, formData: any): void
}

const props = withDefaults(defineProps<Props>(), {
  showPreview: false
})

const emit = defineEmits<Emits>()

const formRef = ref<FormInstance>()
const formData = ref<any>({})
const showPreview = ref(props.showPreview)

// 计算表单验证规则
const formRules = computed(() => {
  const rules: any = {}
  
  props.config.fields.forEach(field => {
    if (field.rules) {
      rules[field.key] = field.rules
    } else if (field.required) {
      rules[field.key] = [
        { 
          required: true, 
          message: `请${getRequiredMessage(field)}`, 
          trigger: getValidationTrigger(field.type) 
        }
      ]
    }
  })
  
  return rules
})

// 计算可见字段
const visibleFields = computed(() => {
  return props.config.fields.filter(field => {
    if (typeof field.show === 'function') {
      return field.show(formData.value)
    }
    return field.show !== false
  })
})

// 获取必填验证消息
const getRequiredMessage = (field: FormFieldConfig): string => {
  switch (field.type) {
    case 'select':
    case 'date':
      return `选择${field.label}`
    case 'upload':
      return `上传${field.label}`
    default:
      return `输入${field.label}`
  }
}

// 获取验证触发方式
const getValidationTrigger = (type: string): string => {
  switch (type) {
    case 'select':
    case 'date':
    case 'switch':
    case 'radio':
    case 'checkbox':
      return 'change'
    default:
      return 'blur'
  }
}

// 初始化表单数据
const initFormData = () => {
  const data: any = {}
  
  props.config.fields.forEach(field => {
    if (field.defaultValue !== undefined) {
      data[field.key] = field.defaultValue
    } else {
      // 根据字段类型设置默认值
      switch (field.type) {
        case 'number':
          data[field.key] = null
          break
        case 'switch':
          data[field.key] = field.props?.inactiveValue !== undefined ? field.props.inactiveValue : false
          break
        case 'checkbox':
          data[field.key] = []
          break
        case 'upload':
          data[field.key] = []
          break
        default:
          data[field.key] = ''
      }
    }
  })
  
  // 如果有外部传入的初始值，合并数据
  if (props.modelValue) {
    Object.assign(data, props.modelValue)
  }
  
  formData.value = data
}

// 处理文件上传变化
const handleUploadChange = (fileList: any[], fieldKey: string) => {
  formData.value[fieldKey] = fileList
  emit('fieldChange', fieldKey, fileList, formData.value)
}

// 获取动态选项（支持联动）
const getDynamicOptions = (field: FormFieldConfig) => {
  // 如果字段有动态选项函数，则调用它
  if (field.props?.getDynamicOptions) {
    return field.props.getDynamicOptions(formData.value)
  }
  
  // 否则返回静态选项
  return field.options || []
}

// 处理选择器变化（用于联动逻辑）
const handleSelectChange = (fieldKey: string, value: any) => {
  formData.value[fieldKey] = value
  
  // 处理联动逻辑：当部门变化时，清空角色字段
  if (fieldKey === 'department') {
    formData.value.role = ''
  }
  
  emit('fieldChange', fieldKey, value, formData.value)
}

// 处理表单提交
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    const valid = await formRef.value.validate()
    emit('submit', formData.value, valid)
    
    if (valid) {
      ElMessage.success('表单验证通过')
    }
  } catch (error) {
    console.error('表单验证失败:', error)
    ElMessage.error('表单验证失败，请检查输入')
    emit('submit', formData.value, false)
  }
}

// 处理表单重置
const handleReset = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
  initFormData()
  emit('reset', formData.value)
  ElMessage.info('表单已重置')
}

// 监听表单数据变化
watch(formData, (newData) => {
  emit('update:modelValue', newData)
}, { deep: true })

// 监听字段变化
props.config.fields.forEach(field => {
  watch(() => formData.value[field.key], (newValue) => {
    emit('fieldChange', field.key, newValue, formData.value)
  })
})

// 监听外部数据变化
watch(() => props.modelValue, (newValue) => {
  if (newValue && JSON.stringify(newValue) !== JSON.stringify(formData.value)) {
    formData.value = { ...newValue }
  }
}, { deep: true })

// 暴露表单方法
defineExpose({
  validate: () => formRef.value?.validate(),
  resetFields: () => formRef.value?.resetFields(),
  clearValidate: () => formRef.value?.clearValidate(),
  getFormData: () => formData.value,
  setFormData: (data: any) => {
    formData.value = { ...formData.value, ...data }
  }
})

onMounted(() => {
  initFormData()
})
</script>

<style scoped>
.dynamic-form {
  padding: 20px;
}

.form-title h3 {
  margin: 0;
  color: #303133;
}

.form-actions {
  margin-top: 20px;
  text-align: center;
}

.form-preview {
  margin-top: 20px;
}

.form-preview pre {
  background: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1.5;
  overflow-x: auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 表单项间距调整 */
:deep(.el-form-item) {
  margin-bottom: 22px;
}

/* 行内表单样式 */
:deep(.el-form--inline .el-form-item) {
  margin-right: 16px;
  margin-bottom: 16px;
}
</style>
