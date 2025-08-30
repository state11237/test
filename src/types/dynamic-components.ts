// 动态表单和表格的类型定义
export interface FormFieldConfig {
  key: string                    // 字段唯一标识
  label: string                  // 显示标签
  type: 'input' | 'select' | 'date' | 'number' | 'textarea' | 'switch' | 'radio' | 'checkbox' | 'upload'
  placeholder?: string           // 占位符
  required?: boolean            // 是否必填
  disabled?: boolean            // 是否禁用
  defaultValue?: any            // 默认值
  rules?: any[]                 // 验证规则
  options?: OptionItem[]        // 选项数据（select、radio、checkbox使用）
  props?: {                     // 组件特定属性
    multiple?: boolean          // 多选
    clearable?: boolean         // 可清空
    showPassword?: boolean      // 显示密码
    rows?: number              // 文本域行数
    min?: number               // 最小值
    max?: number               // 最大值
    step?: number              // 步进值
    format?: string            // 日期格式
    valueFormat?: string       // 值格式
    getDynamicOptions?: (formData: any) => OptionItem[]  // 动态选项函数
    [key: string]: any
  }
  col?: {                       // 栅格布局
    span?: number
    offset?: number
    push?: number
    pull?: number
  }
  show?: boolean | ((form: any) => boolean)  // 条件显示
  style?: any                   // 自定义样式
}

export interface OptionItem {
  label: string
  value: any
  disabled?: boolean
  children?: OptionItem[]       // 级联选择
}

export interface TableColumnConfig {
  key: string                   // 数据字段
  label: string                 // 表头显示
  type?: 'text' | 'tag' | 'link' | 'image' | 'date' | 'number' | 'operation'
  width?: string | number       // 列宽
  minWidth?: string | number    // 最小列宽
  fixed?: boolean | 'left' | 'right'  // 固定列
  sortable?: boolean            // 可排序
  filterable?: boolean          // 可筛选
  resizable?: boolean           // 可调整大小
  align?: 'left' | 'center' | 'right'  // 对齐方式
  formatter?: (row: any, column: any, cellValue: any) => string  // 格式化函数
  render?: (row: any, column: any, cellValue: any) => any  // 自定义渲染
  tagColors?: { [key: string]: string }  // 标签颜色映射
  operations?: OperationButton[]  // 操作按钮
  show?: boolean | ((data: any[]) => boolean)  // 条件显示
}

export interface OperationButton {
  label: string
  type?: 'primary' | 'success' | 'warning' | 'danger' | 'info'
  icon?: string
  show?: boolean | ((row: any) => boolean)
  disabled?: boolean | ((row: any) => boolean)
  onClick: (row: any, index: number) => void
}

export interface DynamicFormConfig {
  title?: string                // 表单标题
  fields: FormFieldConfig[]     // 表单字段配置
  layout?: {
    labelWidth?: string         // 标签宽度
    labelPosition?: 'left' | 'right' | 'top'  // 标签位置
    inline?: boolean            // 行内表单
    size?: 'large' | 'default' | 'small'  // 尺寸
  }
  actions?: {
    submit?: {
      label?: string
      loading?: boolean
      type?: string
    }
    reset?: {
      label?: string
      type?: string
    }
    custom?: Array<{
      label: string
      type?: string
      onClick: (form: any) => void
    }>
  }
}

export interface DynamicTableConfig {
  title?: string                // 表格标题
  columns: TableColumnConfig[]  // 列配置
  data: any[]                  // 表格数据
  pagination?: {
    enabled?: boolean
    pageSize?: number
    pageSizes?: number[]
    layout?: string
    total?: number
    currentPage?: number
  }
  selection?: {
    enabled?: boolean
    type?: 'checkbox' | 'radio'
  }
  search?: {
    enabled?: boolean
    placeholder?: string
    fields?: string[]           // 搜索字段
  }
  toolbar?: {
    add?: {
      label?: string
      onClick: () => void
    }
    delete?: {
      label?: string
      onClick: (selected: any[]) => void
    }
    export?: {
      label?: string
      onClick: (data: any[]) => void
    }
    custom?: Array<{
      label: string
      type?: string
      onClick: (data: any[], selected: any[]) => void
    }>
  }
  loading?: boolean
  size?: 'large' | 'default' | 'small'
  border?: boolean
  stripe?: boolean
  highlightCurrentRow?: boolean
}
