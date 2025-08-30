<template>
  <div class="dynamic-table">
    <!-- 表格标题和工具栏 -->
    <el-card>
      <template #header>
        <div class="table-header">
          <div class="table-title">
            <h3 v-if="config.title">{{ config.title }}</h3>
          </div>
          
          <!-- 搜索区域 -->
          <div v-if="config.search?.enabled" class="search-area">
            <el-input
              v-model="searchValue"
              :placeholder="config.search.placeholder || '请输入搜索内容'"
              clearable
              style="width: 300px"
              @input="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </div>
          
          <!-- 工具栏 -->
          <div v-if="config.toolbar" class="toolbar">
            <el-space>
              <!-- 新增按钮 -->
              <el-button
                v-if="config.toolbar.add"
                type="primary"
                @click="config.toolbar.add.onClick"
              >
                <el-icon><Plus /></el-icon>
                {{ config.toolbar.add.label || '新增' }}
              </el-button>
              
              <!-- 删除按钮 -->
              <el-button
                v-if="config.toolbar.delete"
                type="danger"
                :disabled="selectedRows.length === 0"
                @click="handleBatchDelete"
              >
                <el-icon><Delete /></el-icon>
                {{ config.toolbar.delete.label || '删除' }}
              </el-button>
              
              <!-- 导出按钮 -->
              <el-button
                v-if="config.toolbar.export"
                type="success"
                @click="handleExport"
              >
                <el-icon><Download /></el-icon>
                {{ config.toolbar.export.label || '导出' }}
              </el-button>
              
              <!-- 自定义按钮 -->
              <el-button
                v-for="(action, index) in config.toolbar.custom"
                :key="index"
                :type="action.type || 'default'"
                @click="action.onClick(filteredData, selectedRows)"
              >
                {{ action.label }}
              </el-button>
            </el-space>
          </div>
        </div>
      </template>
      
      <!-- 表格主体 -->
      <el-table
        ref="tableRef"
        :data="paginatedData"
        :loading="config.loading"
        :size="config.size || 'default'"
        :border="config.border"
        :stripe="config.stripe"
        :highlight-current-row="config.highlightCurrentRow"
        @selection-change="handleSelectionChange"
        @sort-change="handleSortChange"
        @current-change="handleCurrentChange"
      >
        <!-- 选择列 -->
        <el-table-column
          v-if="config.selection?.enabled"
          :type="config.selection.type || 'checkbox'"
          width="55"
          align="center"
        />
        
        <!-- 序号列 -->
        <el-table-column
          type="index"
          label="序号"
          width="60"
          align="center"
          :index="getTableIndex"
        />
        
        <!-- 动态列 -->
        <template v-for="column in visibleColumns" :key="column.key">
          <el-table-column
            :prop="column.key"
            :label="column.label"
            :width="column.width"
            :min-width="column.minWidth"
            :fixed="column.fixed"
            :sortable="column.sortable"
            :resizable="column.resizable !== false"
            :align="column.align || 'left'"
            :show-overflow-tooltip="true"
          >
            <template #default="{ row, column: col, $index }">
              <!-- 文本类型 -->
              <span v-if="!column.type || column.type === 'text'">
                {{ getColumnValue(row, column, col) }}
              </span>
              
              <!-- 标签类型 -->
              <el-tag
                v-else-if="column.type === 'tag'"
                :type="getTagType(row, column)"
                size="small"
              >
                {{ getColumnValue(row, column, col) }}
              </el-tag>
              
              <!-- 链接类型 -->
              <el-link
                v-else-if="column.type === 'link'"
                type="primary"
                :href="getColumnValue(row, column, col)"
                target="_blank"
              >
                {{ getColumnValue(row, column, col) }}
              </el-link>
              
              <!-- 图片类型 -->
              <el-image
                v-else-if="column.type === 'image'"
                :src="getColumnValue(row, column, col)"
                :style="{ width: '50px', height: '50px' }"
                fit="cover"
                :preview-src-list="[getColumnValue(row, column, col)]"
              />
              
              <!-- 日期类型 -->
              <span v-else-if="column.type === 'date'">
                {{ formatDate(getColumnValue(row, column, col)) }}
              </span>
              
              <!-- 数字类型 -->
              <span v-else-if="column.type === 'number'">
                {{ formatNumber(getColumnValue(row, column, col)) }}
              </span>
              
              <!-- 操作列 -->
              <el-space v-else-if="column.type === 'operation'">
                <template v-for="(operation, opIndex) in getVisibleOperations(column, row)" :key="opIndex">
                  <el-button
                    :type="operation.type || 'primary'"
                    :size="config.size || 'default'"
                    :disabled="getOperationDisabled(operation, row)"
                    @click="operation.onClick(row, $index)"
                  >
                    <el-icon v-if="operation.icon">
                      <component :is="operation.icon" />
                    </el-icon>
                    {{ operation.label }}
                  </el-button>
                </template>
              </el-space>
              
              <!-- 自定义渲染 -->
              <component
                v-else-if="column.render"
                :is="column.render(row, col, getColumnValue(row, column, col))"
              />
            </template>
          </el-table-column>
        </template>
      </el-table>
      
      <!-- 分页器 -->
      <div v-if="config.pagination?.enabled" class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="config.pagination.pageSizes || [10, 20, 50, 100]"
          :layout="config.pagination.layout || 'total, sizes, prev, pager, next, jumper'"
          :total="config.pagination.total || filteredData.length"
          @size-change="handleSizeChange"
          @current-change="handleCurrentPageChange"
        />
      </div>
    </el-card>
    
    <!-- 数据预览 -->
    <el-card v-if="showDataPreview" class="data-preview" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>数据预览</span>
          <el-button size="small" @click="showDataPreview = false">隐藏</el-button>
        </div>
      </template>
      <div class="preview-content">
        <h4>原始数据 ({{ config.data.length }} 条)</h4>
        <pre>{{ JSON.stringify(config.data.slice(0, 3), null, 2) }}</pre>
        
        <h4>过滤后数据 ({{ filteredData.length }} 条)</h4>
        <pre>{{ JSON.stringify(filteredData.slice(0, 3), null, 2) }}</pre>
        
        <h4>当前选中 ({{ selectedRows.length }} 条)</h4>
        <pre>{{ JSON.stringify(selectedRows, null, 2) }}</pre>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, Delete, Download } from '@element-plus/icons-vue'
import type { DynamicTableConfig, TableColumnConfig, OperationButton } from '../types/dynamic-components'

interface Props {
  config: DynamicTableConfig
  showDataPreview?: boolean
}

interface Emits {
  (e: 'selectionChange', selection: any[]): void
  (e: 'sortChange', sort: { prop: string; order: string }): void
  (e: 'currentChange', current: any): void
  (e: 'pageChange', page: number, pageSize: number): void
}

const props = withDefaults(defineProps<Props>(), {
  showDataPreview: false
})

const emit = defineEmits<Emits>()

const tableRef = ref()
const searchValue = ref('')
const selectedRows = ref<any[]>([])
const currentPage = ref(1)
const pageSize = ref(props.config.pagination?.pageSize || 10)
const sortConfig = ref<{ prop: string; order: string } | null>(null)
const showDataPreview = ref(props.showDataPreview)

// 计算可见列
const visibleColumns = computed(() => {
  return props.config.columns.filter(column => {
    if (typeof column.show === 'function') {
      return column.show(props.config.data)
    }
    return column.show !== false
  })
})

// 计算过滤后的数据
const filteredData = computed(() => {
  let data = [...props.config.data]
  
  // 搜索过滤
  if (searchValue.value && props.config.search?.enabled) {
    const searchFields = props.config.search.fields || 
      props.config.columns.map(col => col.key)
    
    data = data.filter(row => 
      searchFields.some(field => 
        String(row[field] || '').toLowerCase().includes(searchValue.value.toLowerCase())
      )
    )
  }
  
  // 排序
  if (sortConfig.value) {
    data.sort((a, b) => {
      const aVal = a[sortConfig.value!.prop]
      const bVal = b[sortConfig.value!.prop]
      
      if (sortConfig.value!.order === 'ascending') {
        return aVal > bVal ? 1 : -1
      } else {
        return aVal < bVal ? 1 : -1
      }
    })
  }
  
  return data
})

// 计算分页数据
const paginatedData = computed(() => {
  if (!props.config.pagination?.enabled) {
    return filteredData.value
  }
  
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredData.value.slice(start, end)
})

// 获取表格序号
const getTableIndex = (index: number) => {
  if (props.config.pagination?.enabled) {
    return (currentPage.value - 1) * pageSize.value + index + 1
  }
  return index + 1
}

// 获取列值
const getColumnValue = (row: any, column: TableColumnConfig, col: any) => {
  const value = row[column.key]
  
  if (column.formatter) {
    return column.formatter(row, col, value)
  }
  
  return value
}

// 获取标签类型
const getTagType = (row: any, column: TableColumnConfig) => {
  if (column.tagColors) {
    const value = row[column.key]
    return column.tagColors[value] || 'info'
  }
  return 'info'
}

// 获取可见操作按钮
const getVisibleOperations = (column: TableColumnConfig, row: any) => {
  if (!column.operations) return []
  
  return column.operations.filter(operation => {
    if (typeof operation.show === 'function') {
      return operation.show(row)
    }
    return operation.show !== false
  })
}

// 获取操作按钮禁用状态
const getOperationDisabled = (operation: OperationButton, row: any) => {
  if (typeof operation.disabled === 'function') {
    return operation.disabled(row)
  }
  return operation.disabled || false
}

// 格式化日期
const formatDate = (date: any) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleDateString('zh-CN')
}

// 格式化数字
const formatNumber = (num: any) => {
  if (num === null || num === undefined) return ''
  return Number(num).toLocaleString()
}

// 处理搜索
const handleSearch = () => {
  currentPage.value = 1
}

// 处理选择变化
const handleSelectionChange = (selection: any[]) => {
  selectedRows.value = selection
  emit('selectionChange', selection)
}

// 处理排序变化
const handleSortChange = ({ prop, order }: { prop: string; order: string }) => {
  sortConfig.value = { prop, order }
  emit('sortChange', { prop, order })
}

// 处理当前行变化
const handleCurrentChange = (current: any) => {
  emit('currentChange', current)
}

// 处理页面大小变化
const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  emit('pageChange', currentPage.value, pageSize.value)
}

// 处理当前页变化
const handleCurrentPageChange = (page: number) => {
  currentPage.value = page
  emit('pageChange', currentPage.value, pageSize.value)
}

// 处理批量删除
const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请选择要删除的数据')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedRows.value.length} 条数据吗？`,
      '批量删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    if (props.config.toolbar?.delete?.onClick) {
      props.config.toolbar.delete.onClick(selectedRows.value)
    }
  } catch {
    ElMessage.info('已取消删除')
  }
}

// 处理导出
const handleExport = () => {
  if (props.config.toolbar?.export?.onClick) {
    props.config.toolbar.export.onClick(filteredData.value)
  }
}

// 监听数据变化重置分页
watch(() => props.config.data.length, () => {
  currentPage.value = 1
})

// 暴露表格方法
defineExpose({
  getSelectedRows: () => selectedRows.value,
  clearSelection: () => tableRef.value?.clearSelection(),
  toggleRowSelection: (row: any, selected?: boolean) => 
    tableRef.value?.toggleRowSelection(row, selected),
  setCurrentRow: (row: any) => tableRef.value?.setCurrentRow(row),
  getFilteredData: () => filteredData.value,
  getPaginatedData: () => paginatedData.value,
  refreshData: () => {
    // 刷新数据的方法
    searchValue.value = ''
    currentPage.value = 1
    selectedRows.value = []
  }
})
</script>

<style scoped>
.dynamic-table {
  padding: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.table-title h3 {
  margin: 0;
  color: #303133;
}

.search-area {
  flex: 1;
  display: flex;
  justify-content: center;
}

.toolbar {
  display: flex;
  gap: 12px;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.data-preview {
  margin-top: 20px;
}

.preview-content h4 {
  margin: 16px 0 8px 0;
  color: #303133;
}

.preview-content pre {
  background: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1.5;
  overflow-x: auto;
  max-height: 200px;
  overflow-y: auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 响应式布局 */
@media (max-width: 768px) {
  .table-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-area {
    justify-content: stretch;
  }
  
  .toolbar {
    justify-content: center;
    flex-wrap: wrap;
  }
}
</style>
